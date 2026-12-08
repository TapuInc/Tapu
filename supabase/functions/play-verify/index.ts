// TAPU · Google Play satın alma doğrulama
// Oyuncu satın alınca uygulama buraya purchaseToken gönderir.
// Bu fonksiyon Google'a sorar, ödeme gerçekse ödülü veritabanında verir, sonra satın almayı tüketir/onaylar.
import { createClient } from "jsr:@supabase/supabase-js@2";

const PKG = "com.tapuinc.tapu";
const PRODUCTS: Record<string, "consume" | "ack"> = {
  g1: "consume", g2: "consume", g3: "consume",
  n1: "consume", n2: "consume", n3: "consume",
  st: "ack", nad: "ack",
};
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

let cached: { tok: string; exp: number } | null = null;

function b64url(data: ArrayBuffer | string): string {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function googleToken(): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.tok;
  const sa = JSON.parse(Deno.env.get("GOOGLE_SA") ?? "{}");
  if (!sa.client_email || !sa.private_key) throw new Error("GOOGLE_SA eksik");
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + claim));
  const jwt = head + "." + claim + "." + b64url(sig);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + jwt,
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error("google token: " + JSON.stringify(j).slice(0, 200));
  cached = { tok: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.tok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "yontem" }, 405);
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const url = Deno.env.get("SUPABASE_URL")!;
    const userDb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: u, error: ue } = await userDb.auth.getUser();
    if (ue || !u?.user) return json({ error: "giris gerekli" }, 401);
    const uid = u.user.id;

    const { productId, purchaseToken } = await req.json();
    const mode = PRODUCTS[String(productId)];
    if (!mode || typeof purchaseToken !== "string" || purchaseToken.length < 10 || purchaseToken.length > 4096) {
      return json({ error: "gecersiz istek" }, 400);
    }
    const sku = "tapu_" + productId;
    const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}/purchases/products/${sku}/tokens/${encodeURIComponent(purchaseToken)}`;
    const gt = await googleToken();
    const pr = await fetch(base, { headers: { Authorization: "Bearer " + gt } });
    const p = await pr.json();
    if (!pr.ok) return json({ error: "google: " + (p?.error?.message ?? pr.status) }, 400);
    // purchaseState: 0 = satın alındı, 1 = iptal, 2 = bekliyor
    if (p.purchaseState !== 0) return json({ error: p.purchaseState === 2 ? "odeme bekliyor" : "odeme iptal" }, 402);
    if (p.obfuscatedExternalAccountId && p.obfuscatedExternalAccountId !== uid) return json({ error: "baska hesap" }, 403);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: g, error: ge } = await admin.rpc("_iap_grant", {
      p_uid: uid, p_product: productId, p_token: purchaseToken,
      p_order: p.orderId ?? null, p_test: p.purchaseType === 0,
    });
    if (ge) return json({ error: ge.message }, 400);

    // ödül verildi: tüketilebilirleri tüket (tekrar alınabilsin), kalıcıları onayla (3 günde iade olmasın)
    if (mode === "consume" && p.consumptionState !== 1) {
      await fetch(base + ":consume", { method: "POST", headers: { Authorization: "Bearer " + gt } });
    } else if (mode === "ack" && p.acknowledgementState !== 1) {
      await fetch(base + ":acknowledge", { method: "POST", headers: { Authorization: "Bearer " + gt, "Content-Type": "application/json" }, body: "{}" });
    }
    return json(g);
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e).slice(0, 300) }, 500);
  }
});
