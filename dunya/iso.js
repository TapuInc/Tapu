/* TAPU izometrik arsa motoru (TASLAK, oyuna eklenmedi).
   ISO.draw({id, reg, sea, night, own, bld}) → SVG metni. Aynı id = aynı arsa (tohumlu).
   reg: akdeniz|ege|karadeniz|ic|kapadokya|dogu|guneydogu|sehir|prestij
   sea: 0 ilkbahar 1 yaz 2 sonbahar 3 kış · night: bool
   own: {st:'bos'|'benim'|'rakip'|'satilik', c:'#renk', boss:bool}
   bld: null | {fc,rf,pi,nf,ph}  (cephe, çatı, palet, kat, aşama 0-3) */
(function(){
const VW=380,VH=300,X0=190,Y0=112,W=300,T=18;
let NIGHT=false,SEA=1,R=null,ANIM=true,PH=0,WR=null;
/* evre: 0 gündüz, 1 akşam (turuncu), 2 gece, 3 şafak (pembe) */
function ONW(p){if(NIGHT)return R()<p;if(PH==1)return WR()<p*.7;if(PH==3)return WR()<p*.18;return false}
const ONL=()=>NIGHT||PH==1;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hx=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const toH=a=>'#'+a.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
const sh=(h,f)=>toH(hx(h).map(x=>f>1?x+(255-x)*(f-1):x*f));
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return toH(A.map((x,i)=>x+(B[i]-x)*t))};
function C(h){if(h[0]=='!')return h.slice(1);if(!NIGHT)return h;const a=hx(h);return toH([a[0]*.4,a[1]*.47,a[2]*.66+16])}
const P=(u,v,z)=>[X0+(u-v)*W/2,Y0+(u+v)*W/4-(z||0)];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const poly=(a,f,o)=>'<polygon points="'+pts(a)+'" fill="'+C(f)+'"'+(o!=null?' fill-opacity="'+o+'"':'')+'/>';
const ln=(p,q,f,w,o)=>'<line x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'" stroke="'+C(f)+'" stroke-width="'+w+'"'+(o!=null?' stroke-opacity="'+o+'"':'')+' stroke-linecap="round"/>';
const el=(cx,cy,rx,ry,f,o)=>'<ellipse cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="'+C(f)+'"'+(o!=null?' fill-opacity="'+o+'"':'')+'/>';
const rc=(x,y,w,h,f,o)=>'<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+C(f)+'"'+(o!=null?' fill-opacity="'+o+'"':'')+'/>';
const flat=(u0,v0,u1,v1,f,o)=>poly([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],f,o);
function box(u,v,du,dv,h,cl,cr,ct,z0){z0=z0||0;const A=P(u,v,z0+h),B=P(u+du,v,z0+h),Cc=P(u+du,v+dv,z0+h),D=P(u,v+dv,z0+h);
 return poly([D,Cc,P(u+du,v+dv,z0),P(u,v+dv,z0)],cl)+poly([B,Cc,P(u+du,v+dv,z0),P(u+du,v,z0)],cr)+poly([A,B,Cc,D],ct)}
function shadow(u,v,rx){const[x,y]=P(u,v,0),lg=PH==1||PH==3,dx=PH==1?-rx*.8:PH==3?rx*.8:rx*.35;return el(x+dx,y+1,lg?rx*1.35:rx,rx*.38,'#000000',NIGHT?.18:lg?.26:.22)}

/* ---------- mevsim / renk ---------- */
const SNOW='#eef3f7';
function leaf(kind){ // yaprak dökmeyen: 'ev', döken: 'de'
 if(kind=='ev')return SEA==3?['#2f5d45','#3f7556']:SEA==0?['#3b8a4c','#56a85e']:['#2f7a42','#469650'];
 return[['#6fb85a','#95d06e'],['#3d8f44','#5aab52'],['#c8742c','#e5a13a'],null][SEA]}
function grassOf(g){return g[SEA]}

/* ---------- nesneler ---------- */
function trunk(x,y,s,h,c){return rc(x-1.4*s,y-h*s,2.8*s,h*s+1,c||'#5c3f27')}
function deciduous(u,v,s,flow){const[x,y]=P(u,v,0),L=leaf('de');let o=shadow(u,v,9*s)+trunk(x,y,s,10);
 if(!L){// kış: çıplak dallar
  o+=ln([x,y-9*s],[x-7*s,y-22*s],'#5c3f27',1.4*s)+ln([x,y-9*s],[x+6*s,y-24*s],'#5c3f27',1.4*s)+ln([x,y-12*s],[x+1*s,y-27*s],'#5c3f27',1.2*s)+ln([x-4*s,y-16*s],[x-10*s,y-19*s],'#5c3f27',.9*s)+ln([x+3*s,y-18*s],[x+10*s,y-20*s],'#5c3f27',.9*s);
  if(REG.snow)o+=el(x-6*s,y-21*s,3*s,1.2*s,SNOW)+el(x+5*s,y-23*s,3*s,1.2*s,SNOW);return o}
 o+=el(x,y-17*s,11*s,10*s,L[0])+el(x-4*s,y-19*s,6*s,5.5*s,sh(L[0],1.12))+el(x+3.5*s,y-21*s,6*s,5*s,L[1])+el(x+1*s,y-12*s,7*s,3.5*s,sh(L[0],.82));
 if(SEA==0&&flow)for(let i=0;i<6;i++)o+=el(x+(R()-.5)*16*s,y-12*s-R()*12*s,1.3*s,1.1*s,flow);
 return o}
function pine(u,v,s){const[x,y]=P(u,v,0),L=leaf('ev'),sn=SEA==3&&REG.snow;let o=shadow(u,v,8*s)+trunk(x,y,s,7);
 for(let i=0;i<3;i++){const w=(11-i*2.6)*s,yb=y-5*s-i*8.5*s,h=14*s;o+=poly([[x-w,yb],[x+w,yb],[x,yb-h]],L[0])+poly([[x,yb-h],[x+w,yb],[x,yb]],L[1]);if(sn)o+=poly([[x-w*.6,yb-h*.42],[x+w*.6,yb-h*.42],[x,yb-h]],SNOW)}
 return o}
function spruce(u,v,s){const[x,y]=P(u,v,0),L=leaf('ev'),sn=SEA==3&&REG.snow;let o=shadow(u,v,6*s)+trunk(x,y,s,5);
 for(let i=0;i<5;i++){const w=(8-i*1.4)*s,yb=y-4*s-i*7*s,h=11*s;o+=poly([[x-w,yb],[x+w,yb],[x,yb-h]],sh(L[0],.85))+poly([[x,yb-h],[x+w,yb],[x,yb]],L[0]);if(sn&&i%2)o+=poly([[x-w*.5,yb-h*.5],[x+w*.5,yb-h*.5],[x,yb-h]],SNOW)}
 return o}
function poplar(u,v,s){const[x,y]=P(u,v,0),L=leaf('de');let o=shadow(u,v,5*s)+trunk(x,y,s,6,'#6b5a45');
 if(!L)return o+ln([x,y-5*s],[x,y-34*s],'#6b5a45',1.6*s)+ln([x,y-14*s],[x-3*s,y-28*s],'#6b5a45',.9*s)+ln([x,y-16*s],[x+3*s,y-30*s],'#6b5a45',.9*s);
 return o+el(x,y-20*s,5*s,16*s,L[0])+el(x+1.6*s,y-22*s,2.6*s,12*s,L[1])}
function olive(u,v,s){const[x,y]=P(u,v,0);const a=SEA==3?'#6f8466':'#7f9a6a',b=SEA==3?'#8a9c80':'#a3b98a';
 let o=shadow(u,v,9*s)+'<path d="M'+(x-1.5*s)+' '+y+' q-2 '+(-6*s)+' '+1*s+' '+(-11*s)+' l'+2*s+' 0 q2 '+5*s+' '+1*s+' '+11*s+' z" fill="'+C('#6b5a48')+'"/>';
 o+=el(x-4*s,y-15*s,8*s,5.5*s,a)+el(x+4*s,y-16*s,8*s,5.5*s,a)+el(x,y-19*s,7*s,5*s,b)+el(x-1*s,y-13*s,6*s,3*s,sh(a,.85));
 if(SEA==2)for(let i=0;i<5;i++)o+=el(x+(R()-.5)*14*s,y-13*s-R()*8*s,1*s,1*s,'#3b2f3f');return o}
function citrus(u,v,s){const[x,y]=P(u,v,0),L=['#2f7a3c','#4a9a4a'];let o=shadow(u,v,8*s)+trunk(x,y,s,8)+el(x,y-15*s,9*s,8*s,L[0])+el(x+2.5*s,y-17*s,5*s,4.5*s,L[1]);
 const f=SEA==0?'#ffffff':'#f39a2b';[[-5,-13],[3,-10],[-1,-19],[5,-16],[-6,-18]].forEach(p=>o+=el(x+p[0]*s,y+p[1]*s,1.5*s,1.5*s,f));return o}
function palm(u,v,s){const[x,y]=P(u,v,0),l=(R()-.5)*9*s,tx=x+l,ty=y-30*s;
 let o=shadow(u,v,8*s)+'<path d="M'+x+' '+y+' Q'+(x+l*1.7)+' '+(y-15*s)+' '+tx+' '+ty+'" stroke="'+C('#7a5a3a')+'" stroke-width="'+2.8*s+'" fill="none" stroke-linecap="round"/>';
 for(let k=3;k<28;k+=4){const t=k/30;o+=ln([x+(tx-x)*t-1.4*s,y+(ty-y)*t],[x+(tx-x)*t+1.4*s,y+(ty-y)*t],'#5c4128',.6)}
 [[-17,-3],[-12,-11],[0,-14],[12,-11],[17,-3],[-10,5],[10,5]].forEach((d,i)=>{o+='<path d="M'+tx+' '+ty+' Q'+(tx+d[0]*.5*s)+' '+(ty+d[1]*.5*s-5*s)+' '+(tx+d[0]*s)+' '+(ty+d[1]*s+4*s)+'" stroke="'+C(i%2?'#2f8f4a':'#3aa257')+'" stroke-width="'+3.2*s+'" fill="none" stroke-linecap="round"/>'});
 return o+el(tx,ty+1,2.2*s,1.8*s,'#6b4a2f')}
function pistachio(u,v,s){const[x,y]=P(u,v,0),L=leaf('de');let o=shadow(u,v,7*s)+trunk(x,y,s,6,'#6b5a45');
 if(!L)return o+ln([x,y-5*s],[x-5*s,y-14*s],'#6b5a45',1.1*s)+ln([x,y-5*s],[x+5*s,y-15*s],'#6b5a45',1.1*s);
 o+=el(x,y-12*s,9*s,6.5*s,L[0])+el(x+2*s,y-14*s,5*s,4*s,L[1]);if(SEA==1)for(let i=0;i<5;i++)o+=el(x+(R()-.5)*13*s,y-10*s-R()*6*s,1.2*s,1*s,'#d9708a');return o}
function bush(u,v,s,c){const[x,y]=P(u,v,0);return el(x,y-3*s,6*s,4*s,c)+el(x+2*s,y-4.5*s,3.5*s,2.5*s,sh(c,1.15))}
function rock(u,v,s){const[x,y]=P(u,v,0);let o=poly([[x-6*s,y],[x-4*s,y-5*s],[x+2*s,y-7*s],[x+7*s,y-2*s],[x+6*s,y]],'#9aa0a7')+poly([[x+2*s,y-7*s],[x+7*s,y-2*s],[x+6*s,y],[x+1*s,y]],'#7b828a');
 if(SEA==3&&REG.snow)o+=poly([[x-4*s,y-5*s],[x+2*s,y-7*s],[x+4*s,y-5*s],[x-1*s,y-4*s]],SNOW);return o}
function fairy(u,v,s){const[x,y]=P(u,v,0),w=10*s,h=(26+R()*20)*s,sn=SEA==3;
 let o=el(x+3*s,y+1,w*1.2,w*.42,'#000000',.2)+'<path d="M'+(x-w)+' '+y+' Q'+(x-w*.55)+' '+(y-h*.55)+' '+(x-w*.22)+' '+(y-h)+' L'+(x+w*.22)+' '+(y-h)+' Q'+(x+w*.55)+' '+(y-h*.55)+' '+(x+w)+' '+y+' Z" fill="'+C('#e6cba0')+'"/>'
 +'<path d="M'+x+' '+y+' L'+(x+w)+' '+y+' Q'+(x+w*.55)+' '+(y-h*.55)+' '+(x+w*.22)+' '+(y-h)+' L'+x+' '+(y-h)+' Z" fill="'+C('#c6a476')+'"/>';
 o+=el(x,y-h-1*s,w*.42,w*.24,sn?SNOW:'#8f6a48')+el(x,y-h-3*s,w*.3,w*.2,sn?SNOW:'#a37b55');
 o+=el(x-w*.25,y-h*.35,1.8*s,2.6*s,NIGHT?'!#ffcf6a':'#4f3a29')+(R()>.5?el(x+w*.2,y-h*.6,1.4*s,2*s,NIGHT?'!#ffcf6a':'#4f3a29'):'');return o}
function silo(u,v,s){const[x,y]=P(u,v,0);return rc(x-6*s,y-32*s,12*s,32*s,'#cfd4d9')+rc(x,y-32*s,6*s,32*s,'#aab1b8')+el(x,y,6*s,2.4*s,'#aab1b8')+'<path d="M'+(x-6*s)+' '+(y-32*s)+' Q'+x+' '+(y-42*s)+' '+(x+6*s)+' '+(y-32*s)+' Z" fill="'+C(SEA==3&&REG.snow?SNOW:'#b8bfc6')+'"/>'}
function bale(u,v,s){const[x,y]=P(u,v,0);return el(x+2,y+1,6*s,2*s,'#000000',.2)+rc(x-5*s,y-6*s,10*s,6*s,'#d6a940')+el(x,y,5*s,2*s,'#c39532')+el(x,y-6*s,5*s,2*s,'#ecc85a')}
function windmill(u,v,s){const[x,y]=P(u,v,0);let o=shadow(u,v,8*s)+poly([[x-7*s,y],[x+7*s,y],[x+5*s,y-30*s],[x-5*s,y-30*s]],'#f1efe8')+poly([[x,y],[x+7*s,y],[x+5*s,y-30*s],[x,y-30*s]],'#d6d2c6')+poly([[x-6*s,y-30*s],[x+6*s,y-30*s],[x,y-38*s]],'#8a5a3a');
 const cx=x-1*s,cy=y-31*s;for(let i=0;i<4;i++){const a=i*1.5708+.4;o+=ln([cx,cy],[cx+Math.cos(a)*17*s,cy+Math.sin(a)*17*s],'#6b5a48',1.2*s)+poly([[cx+Math.cos(a)*4*s,cy+Math.sin(a)*4*s],[cx+Math.cos(a)*16*s,cy+Math.sin(a)*16*s],[cx+Math.cos(a+.25)*15*s,cy+Math.sin(a+.25)*15*s],[cx+Math.cos(a+.3)*5*s,cy+Math.sin(a+.3)*5*s]],'#f4f1ea',.92)}
 return o+el(cx,cy,1.8*s,1.8*s,'#4a3a2c')+rc(x-1.6*s,y-8*s,3.2*s,8*s,'#5b3b24')}
function balloon(x,y,s,a,b){return el(x,y,14*s,17*s,a)+el(x,y,8.5*s,17*s,b)+el(x,y,3.5*s,17*s,a)+poly([[x-8*s,y+14*s],[x+8*s,y+14*s],[x+3*s,y+22*s],[x-3*s,y+22*s]],a)
 +ln([x-3*s,y+22*s],[x-2*s,y+27*s],'#5b4330',.8)+ln([x+3*s,y+22*s],[x+2*s,y+27*s],'#5b4330',.8)+rc(x-3*s,y+27*s,6*s,4.5*s,'#8a5a35')+(NIGHT?el(x,y+25*s,2*s,2*s,'!#ffb347'):'')}
function boat(u,v,s,yacht){const[x,y]=P(u,v,0);if(yacht)return poly([[x-14*s,y-3*s],[x+14*s,y-3*s],[x+10*s,y+3*s],[x-12*s,y+3*s]],'#f4f4f1')+poly([[x-6*s,y-3*s],[x+8*s,y-3*s],[x+5*s,y-8*s],[x-4*s,y-8*s]],'#e3e8ec')+rc(x-3*s,y-7*s,9*s,2*s,'#2a3a4a')+el(x+2,y+4*s,15*s,2*s,'#ffffff',.3);
 return poly([[x-9*s,y],[x+9*s,y],[x+5*s,y+4*s],[x-5*s,y+4*s]],'#f4f4f1')+ln([x,y-20*s],[x,y],'#6b6b6b',1)+poly([[x,y-20*s],[x,y-2*s],[x+11*s,y-2*s]],'#ffffff')+poly([[x,y-16*s],[x,y-2*s],[x-8*s,y-2*s]],'#e3ebf0')}
function lamp(u,v){const[x,y]=P(u,v,0);return ln([x,y],[x,y-18],'#3a4048',1.2)+ln([x,y-18],[x+4,y-19],'#3a4048',1.2)+el(x+4,y-18.5,1.8,1.2,ONL()?'!#ffe7a8':'#c9ced4')+(ONL()?el(x+4,y-6,9,4,'!#ffe7a8',.18):'')}
function car(u,v,c){const[x,y]=P(u,v,0);return el(x+1,y+1.5,7,2.4,'#000000',.25)+poly([[x-7,y-1],[x+1,y+3],[x+7,y],[x-1,y-4]],c)+poly([[x-3,y-2],[x+1,y],[x+4,y-1.5],[x,y-3.5]],sh(c,1.25))+poly([[x-3,y-2],[x+1,y],[x+1,y-3],[x-3,y-5]],'#2a3542',.85)}

/* basit yöresel ev (dekor; oyuncu binası değil) */
function house(u,v,d,h,st){let s=shadow(u+d/2,v+d/2,d*120);const w=st.w,rf=st.r;s+=box(u,v,d,d,h,w[0],w[1],w[2]);
 const L=(a0,a1,z0,z1,f)=>poly([P(u+a0*d,v+d,z0),P(u+a1*d,v+d,z0),P(u+a1*d,v+d,z1),P(u+a0*d,v+d,z1)],f),Rr=(a0,a1,z0,z1,f)=>poly([P(u+d,v+a0*d,z0),P(u+d,v+a1*d,z0),P(u+d,v+a1*d,z1),P(u+d,v+a0*d,z1)],f);
 const lit=ONW(.7);s+=L(.15,.38,h*.32,h*.72,lit?'!#ffd77a':st.g)+Rr(.2,.45,h*.32,h*.72,lit?'!#e8be5e':sh(st.g,.8))+L(.6,.82,0,h*.62,st.dr||'#5b3b24')+Rr(.6,.82,h*.32,h*.72,ONW(.5)?'!#e8be5e':sh(st.g,.8));
 if(st.sh)s+=L(.12,.41,h*.3,h*.74,st.sh,.5);
 if(st.fw){/* yarı ahşap (Fachwerk): iki görünen yüzde koyu kiriş ızgarası */const c=st.fw,wd=.9,FL=(a0,z0,a1,z1)=>ln(P(u+a0*d,v+d,z0),P(u+a1*d,v+d,z1),c,wd),FR=(a0,z0,a1,z1)=>ln(P(u+d,v+a0*d,z0),P(u+d,v+a1*d,z1),c,wd);
  for(const F of [FL,FR]){s+=F(0,h*.5,1,h*.5)+F(0,h*.97,1,h*.97)+F(0,h*.03,1,h*.03);[.02,.5,.98].forEach(a=>s+=F(a,0,a,h));s+=F(.02,h*.5,.26,h*.97)+F(.98,h*.5,.74,h*.97)+F(.5,h*.03,.3,h*.5)+F(.5,h*.03,.7,h*.5)}}
 if(st.bal){/* alp evi: üst katta ahşap balkon şeridi */s+=L(-.04,1.04,h*.52,h*.6,st.bal)+Rr(-.04,1.04,h*.52,h*.6,sh(st.bal,.82));for(let a=0;a<=1;a+=.125){s+=ln(P(u+a*d,v+d,h*.6),P(u+a*d,v+d,h*.7),st.bal,.7)+ln(P(u+d,v+a*d,h*.6),P(u+d,v+a*d,h*.7),sh(st.bal,.82),.7)}s+=L(-.04,1.04,h*.69,h*.72,st.bal)+Rr(-.04,1.04,h*.69,h*.72,sh(st.bal,.82))}
 const sn=SEA==3&&REG.snow;
 if(st.flat){s+=poly([P(u,v,h),P(u+d,v,h),P(u+d,v+d,h),P(u,v+d,h)],sn?SNOW:st.w[2])+poly([P(u,v+d,h),P(u+d,v+d,h),P(u+d,v+d,h+1.6),P(u,v+d,h+1.6)],sh(w[0],.9))}
 else{const o=.015,Ap=P(u+d/2,v+d/2,h+d*44),Dd=P(u-o,v+d+o,h),Cc=P(u+d+o,v+d+o,h),Bb=P(u+d+o,v-o,h);s+=poly([Dd,Cc,Ap],sn?SNOW:rf[0])+poly([Cc,Bb,Ap],sn?'#d7e0e7':rf[1])}
 if(st.ch){const[cx,cy]=P(u+d*.7,v+d*.3,h+d*30);s+=rc(cx-2,cy-8,4,9,'#8a5a4a');if(SEA==3||NIGHT)for(let i=0;i<3;i++)s+=el(cx+i*3,cy-11-i*6,2.5+i,2+i,'#ffffff',.55-i*.15)}
 return s}
const HS={
 akdeniz:{w:['#f6f3ec','#dcd6c9','#fbf9f3'],r:['#d4683f','#b04f2c'],g:'#5d8fb8',sh:'#2f6b9a'},
 ege:{w:['#f8f8f6','#dfe2e4','#ffffff'],r:['#c9603a','#a84c2c'],g:'#2f6fb0',flat:1,sh:'#2a5fa0'},
 karadeniz:{w:['#b6875a','#8f6740','#c39567'],r:['#4f5560','#3d434c'],g:'#e9dcb2',ch:1},
 ic:{w:['#e3cfa4','#c4ad80','#eedcb4'],r:['#a5583c','#87472f'],g:'#6d8aa3',ch:1},
 kapadokya:{w:['#e6c89d','#c9a87a','#efd5ae'],r:['#d9bd94','#c0a37a'],g:'#6d8aa3',flat:1},
 dogu:{w:['#a3a8ad','#7f858b','#b3b8bd'],r:['#6b4a3a','#553a2d'],g:'#e9dcb2',ch:1},
 guneydogu:{w:['#e2c38e','#c4a26c','#ecd1a0'],r:['#e2c38e','#c4a26c'],g:'#5a4630',flat:1,dr:'#4a3626'},
 alfold:{w:['#f7f4ec','#ddd8cc','#fdfbf6'],r:['#c9a85a','#a8883e'],g:'#6d8aa3',ch:1},
 balaton:{w:['#f3efe6','#d8d2c4','#fbf8f1'],r:['#7a5e42','#634b33'],g:'#5d8fb8'},
 dunantul:{w:['#f0d77a','#d1b75d','#f7e39a'],r:['#b5523a','#95412c'],g:'#6d8aa3',ch:1},
 hegyvidek:{w:['#d9c9a8','#b9a98a','#e6d8ba'],r:['#5a4a3e','#463a30'],g:'#e9dcb2',ch:1},
 budapest:{w:['#e6d2a8','#c4ae84','#efdfbd'],r:['#6a6f78','#555a62'],g:'#7aa3c7'},
 step:{w:['#f7f6f0','#dedbd0','#fdfcf8'],r:['#b9a061','#977f47'],g:'#3f6fa8',ch:1},
 polissia:{w:['#b08a5e','#8c6a44','#bf9a6e'],r:['#5a6068','#474d55'],g:'#e9dcb2',ch:1},
 podillia:{w:['#f2efe4','#d6d2c4','#faf8f0'],r:['#7a5240','#5f4033'],g:'#4f8f6f',ch:1},
 karpaty:{w:['#9c7048','#7a5636','#ad8058'],r:['#4a4038','#3a322b'],g:'#e9dcb2',ch:1},
 chornomor:{w:['#f4ecd8','#d9cfb8','#fbf5e6'],r:['#c9683f','#a8532f'],g:'#3f7fbf'},
 kyiv:{w:['#ebdfc6','#c9bca0','#f4ead6'],r:['#5e6a5a','#4b5648'],g:'#7aa3c7'},
 kueste:{w:['#b5573f','#94452f','#c4644a'],r:['#6e6450','#57503f'],g:'#e9dcb2',ch:1,dr:'#2f4a5e'},
 norddt:{w:['#a9533b','#8a432e','#b8604a'],r:['#3f4650','#30363e'],g:'#e9dcb2',ch:1},
 mitteldt:{w:['#f4efe2','#d6cfbe','#fbf8f0'],r:['#9a4330','#7c3526'],g:'#e9dcb2',ch:1,fw:'#4a3324'},
 rhein:{w:['#efe2c2','#d2c4a2','#f6ecd2'],r:['#4b525c','#3b4149'],g:'#6d8aa3',ch:1,fw:'#5a3a26'},
 alpen:{w:['#f6f3ec','#dcd6ca','#fdfbf6'],r:['#6a4a32','#553b28'],g:'#e9dcb2',ch:1,bal:'#7a5232'},
 deustadt:{w:['#e8dcc4','#c8baa0','#f2e8d4'],r:['#5a5f68','#484c54'],g:'#7aa3c7'},
 escosta:{w:['#fbf8f0','#ddd8cc','#ffffff'],r:['#d07a4a','#b0603a'],g:'#4f93c4',sh:'#3a7fae'},
 esnorte:{w:['#d8cdb8','#b4a890','#e6dcc8'],r:['#a5533a','#87412c'],g:'#e9dcb2',ch:1,bal:'#6a4a34'},
 esmeseta:{w:['#e2c89a','#c0a678','#eed8b0'],r:['#b5623e','#954d30'],g:'#6d8aa3',ch:1},
 esandal:{w:['#ffffff','#e2e2dc','#ffffff'],r:['#c9703f','#a8582f'],g:'#3a5f7a',dr:'#2f6b4a',sh:'#2f7a4f'},
 espirin:{w:['#b0a898','#8c8576','#c2baaa'],r:['#4a4e56','#393d44'],g:'#e9dcb2',ch:1,bal:'#6b4a30'},
 escity:{w:['#ecd3a8','#c9ae82','#f6e2be'],r:['#a55a40','#874732'],g:'#7aa3c7'},
 frmanche:{w:['#c9c4b8','#a39e92','#d8d4c8'],r:['#4a5260','#3a414c'],g:'#5d8fb8',ch:1,sh:'#2f6b9a'},
 frprov:{w:['#ecd2a4','#c8ae80','#f6e0ba'],r:['#cf7d50','#ae643c'],g:'#6d8aa3',sh:'#8f9fc4'},
 frvigne:{w:['#efe4c8','#cdc2a4','#f8f0da'],r:['#5a606c','#484d58'],g:'#6d8aa3',ch:1},
 frplaine:{w:['#e6dcc6','#c4baa2','#f0e8d6'],r:['#8a4a38','#6e3a2c'],g:'#e9dcb2',ch:1},
 fralpes:{w:['#efe9dc','#cfc8b8','#a87a50'],r:['#5e4632','#4b3727'],g:'#e9dcb2',ch:1,bal:'#8a5a34'},
 frcity:{w:['#ece2cc','#cabfa6','#f4ecd8'],r:['#7a8694','#646f7c'],g:'#7aa3c7'},
 gbcoast:{w:['#f4f2ec','#d2d0c8','#fbfaf6'],r:['#5a626e','#484f59'],g:'#5d8fb8',ch:1,dr:'#2f5f8a'},
 gbgreen:{w:['#b0644a','#8e4d38','#c07456'],r:['#7a4a38','#623a2c'],g:'#e9ecee',ch:1,dr:'#2f4f3a'},
 gbmoor:{w:['#b8ab92','#948870','#c8bca4'],r:['#565c64','#444950'],g:'#e9ecee',ch:1},
 gbhigh:{w:['#f0eee8','#cccac2','#fafaf6'],r:['#4a5058','#3a3f46'],g:'#e9dcb2',ch:1,dr:'#7a2f2f'},
 gbcity:{w:['#a8583f','#874531','#b8684c'],r:['#4e545e','#3e434c'],g:'#e9ecee',ch:1},
 rucentral:{w:['#a87448','#86592f','#b88456'],r:['#4f7a5a','#3f6449'],g:'#5fa0d0',ch:1,sh:'#f2f0e8'},
 rutaiga:{w:['#8c623c','#6e4a2c','#9c724a'],r:['#4a4440','#3a3531'],g:'#e9dcb2',ch:1},
 rusouth:{w:['#f2ead2','#d2caae','#fbf4e2'],r:['#6f8a9a','#5a7280'],g:'#3f7fbf',ch:1,sh:'#3f7fbf'},
 rucauc:{w:['#b8b0a2','#948c7e','#c8c0b2'],r:['#8a4a3a','#6e3a2c'],g:'#e9dcb2',ch:1},
 ruarctic:{w:['#c05a48','#9c4636','#d06a56'],r:['#e2e8ee','#c4ccd4'],g:'#ffe7a8',ch:1},
 rucoast:{w:['#f4e6c8','#d2c4a6','#fbf0da'],r:['#4f8a7a','#3f7062'],g:'#3f7fbf',bal:'#e9e4d6'},
 rucity:{w:['#ecd9b0','#c9b68c','#f6e6c4'],r:['#5e7a68','#4b6454'],g:'#7aa3c7'},
 sehir:{w:['#dfe4ea','#b6bfca','#eef1f5'],r:['#5c6672','#4a535e'],g:'#7aa3c7'},
 prestij:{w:['#fbfaf7','#e2e0da','#ffffff'],r:['#3f4954','#323a43'],g:'#6fa6cf',flat:1}};

/* ---------- arka plan dağları / tepeler ---------- */
function hill(x,by,w,h,c1,c2,snowcap){if(snowcap){let s='<path d="M'+(x-w)+' '+by+' Q'+(x-w*.3)+' '+(by-h*.95)+' '+x+' '+(by-h)+' Q'+(x+w*.4)+' '+(by-h*.8)+' '+(x+w)+' '+by+' Z" fill="'+C(c1)+'"/><path d="M'+x+' '+(by-h)+' Q'+(x+w*.4)+' '+(by-h*.8)+' '+(x+w)+' '+by+' L'+(x+w*.05)+' '+by+' Z" fill="'+C(c2)+'"/>';
 return s+poly([[x-w*.3,by-h*.7],[x-w*.1,by-h*.88],[x,by-h],[x+w*.2,by-h*.9],[x+w*.32,by-h*.68],[x+w*.14,by-h*.78],[x,by-h*.64],[x-w*.12,by-h*.78]],SNOW)}
 const d='M'+(x-w).toFixed(1)+' '+by.toFixed(1)+' C'+(x-w*.62).toFixed(1)+' '+by.toFixed(1)+' '+(x-w*.42).toFixed(1)+' '+(by-h).toFixed(1)+' '+x.toFixed(1)+' '+(by-h).toFixed(1)+' C'+(x+w*.42).toFixed(1)+' '+(by-h).toFixed(1)+' '+(x+w*.62).toFixed(1)+' '+by.toFixed(1)+' '+(x+w).toFixed(1)+' '+by.toFixed(1)+' Z';
 let s='<path d="'+d+'" fill="'+C(c1)+'"/><path d="M'+x.toFixed(1)+' '+(by-h).toFixed(1)+' C'+(x+w*.42).toFixed(1)+' '+(by-h).toFixed(1)+' '+(x+w*.62).toFixed(1)+' '+by.toFixed(1)+' '+(x+w).toFixed(1)+' '+by.toFixed(1)+' L'+(x+w*.12).toFixed(1)+' '+by.toFixed(1)+' C'+(x+w*.2).toFixed(1)+' '+(by-h*.5).toFixed(1)+' '+(x+w*.08).toFixed(1)+' '+(by-h*.85).toFixed(1)+' '+x.toFixed(1)+' '+(by-h).toFixed(1)+' Z" fill="'+C(c2)+'" fill-opacity=".7"/>';
 const dk=sh(c1,.8);for(let i=0;i<9;i++){const t=(i-4)/4.4,tx=x+t*w*.8,ty=by-h*(.06+.2*(1-Math.abs(t))*((i*37)%7)/7);s+=el(tx,ty,w*.045,w*.035,dk,.55)}return s}
function backdrop(c1,c2,hm,hr,cap){let s='';const low=hm<40;if(low){c1=mix(c1,REG.sky[1],.45);c2=mix(c2,REG.sky[1],.45)}for(let i=0;i<3;i++){const dx=(low?-56+i*56:-95+i*95)+(R()-.5)*20,w=low?40+R()*16:48+R()*30;s+=hill(X0+dx,Y0+Math.abs(dx)/2+(low?3:12),w,hm+R()*hr,c1,c2,cap)}return s}

/* ---------- yerleşim ---------- */
function spot(g,rad){g=[Math.max(g[0],UUMIN),Math.min(g[1],UMAX),Math.max(g[2],UVMIN),g[3]];let u,v;for(let k=0;k<60;k++){u=g[0]+R()*(g[1]-g[0]);v=g[2]+R()*(g[3]-g[2]);if(!(u>.27-rad&&u<.73+rad&&v>.27-rad&&v<.73+rad)&&PL.every(p=>Math.hypot(p[0]-u,p[1]-v)>p[2]+rad))break}PL.push([u,v,rad]);return[u,v]}
let PL=[],O=[],F='',REG=null,BK='',SKY='',UMAX=1,DECOH=false,UUMIN=0,UVMIN=0,RF='';const SNOWY=()=>SEA==3&&REG&&REG.snow;
const add=(k,s)=>O.push({k,s});
function grassTex(g,n){for(let i=0;i<n;i++){const u=R(),v=R();if(PL.some(p=>p[3]&&Math.hypot(p[0]-u,p[1]-v)<p[2]))continue;const[x,y]=P(u,v,0);F+=ln([x,y],[x-1.2,y-3],sh(g,.78),.8,.8)+ln([x+1.5,y],[x+2,y-2.6],sh(g,.85),.8,.7);if(SEA==0&&R()<.45)F+=el(x+3,y-1.5,1.3,1,['#ffffff','#f7d64a','#ef8fb0','#b99be8'][Math.floor(R()*4)]);if(SEA==2&&R()<.4)F+=el(x+3,y-.5,1.6,.9,['#d9822b','#c4552f','#e6b53a'][Math.floor(R()*3)])}}
let NOSEA=false;function water(u0){// sağ kenarda su
 if(NOSEA)return '#3a95c9';
 const sand=SEA==3?'#cdbf9a':'#ead7a6';F+=flat(u0-.08,0,u0,1,sand)+flat(u0-.08,0,u0-.06,1,sh(sand,.92));
 const wc=NIGHT?'#1f4a6e':'#3a95c9';F+=flat(u0,0,1,1,wc)+flat(u0,0,u0+.05,1,'#6cc3e6',.85);
 for(let i=0;i<9;i++){const[x,y]=P(u0+.08+R()*(.9-u0),.05+R()*.9,0);F+='<path d="M'+x+' '+y+' q3 -2.4 6 0 q3 2.4 6 0" stroke="'+C('#ffffff')+'" stroke-opacity=".55" fill="none" stroke-width="1"/>'}
 UMAX=u0-.1;return wc}
function fieldRows(u0,v0,u1,v1,c1,c2,n,dir){F+=flat(u0,v0,u1,v1,c1);for(let i=0;i<n;i++){const t=(i+.5)/n;if(dir)F+=ln(P(u0,v0+(v1-v0)*t),P(u1,v0+(v1-v0)*t),c2,1.1,.9);else F+=ln(P(u0+(u1-u0)*t,v0),P(u0+(u1-u0)*t,v1),c2,1.1,.9)}}
function stoneWall(a,b){const n=14;for(let i=0;i<=n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;add(u+v-.01,box(u-.012,v-.012,.024,.024,3.5,'#b5ad9c','#968e7d',SEA==3&&REG.snow?SNOW:'#c9c1af'))}}
function fence(a,b,c){const n=10;let s='';for(let i=0;i<=n;i++){const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n,[x,y]=P(u,v,0);s+=ln([x,y],[x,y-6],c,1.2)}s+=ln(P(a[0],a[1],4.5),P(b[0],b[1],4.5),c,.9)+ln(P(a[0],a[1],2.2),P(b[0],b[1],2.2),c,.9);add(Math.max(a[0]+a[1],b[0]+b[1]),s)}
function path(c){F+=poly([P(.47,1),P(.53,1),P(.55,.66),P(.45,.66)],c)}
function dec(n,g,fn){for(let i=0;i<n;i++){const[u,v]=spot(g,.06);add(u+v,fn(u,v))}}
const EDGE=[[.04,.96,.04,.22],[.04,.22,.04,.96],[.78,.96,.04,.96],[.04,.96,.78,.96]];
function spotX(g,du,dv,cen){const lo=.03,hi=.97,u0=Math.max(g[0],UUMIN,lo),u1=Math.min(g[1],UMAX,hi),v0=Math.max(g[2],UVMIN,lo),v1=Math.min(g[3],hi);
 const ov=(a0,a1,b0,b1,c0,c1,d0,d1)=>a0<b1&&a1>b0&&c0<d1&&c1>d0;
 for(let k=0;k<90;k++){const u=u0+R()*(u1-u0),v=v0+R()*(v1-v0),a0=cen?u-du/2:u,b0=cen?v-dv/2:v,a1=a0+du,b1=b0+dv;
  if(a0<lo||b0<lo||a1>Math.min(hi,UMAX+.12)||b1>hi)continue;
  if(ov(a0,a1,.27,.86,b0,b1,.27,.86))continue;if(ov(a0,a1,.42,.58,b0,b1,.62,1))continue;
  const cu=(a0+a1)/2,cv=(b0+b1)/2,rr=Math.max(du,dv)/2+.015;
  if(PL.every(p=>Math.hypot(p[0]-cu,p[1]-cv)>p[2]+rr)){PL.push([cu,cv,rr]);return[u,v]}}
 return g[4]?null:spotX([.03,.97,.03,.97,1],du,dv,cen)}
function edge(n,fn,rad){for(let i=0;i<n;i++){const g=EDGE[Math.floor(R()*4)];const[u,v]=spot(g,rad||.06);add(u+v,fn(u,v))}}


/* ---------- arsa özelliği (katalog e) ---------- */
function stream(){const pts0=[],pts1=[];for(let i=0;i<=12;i++){const u=i/12,v=.9+Math.sin(i*.9+R())*.025;pts0.push(P(u,v-.035));pts1.push(P(u,v+.035));PL.push([u,v,.05])}
 const wc=SEA==3&&REG.snow?'#cfe0ea':NIGHT?'#1f4a6e':'#4aa3d6';F+=poly(pts0.concat(pts1.reverse()),wc)+poly(pts0.map((q,i)=>[q[0],q[1]+2]).concat(pts0.slice().reverse().map(q=>[q[0],q[1]+4])),'#ffffff',.25);
 for(let i=0;i<4;i++){const u=.1+i*.25+R()*.08;add(u+.86,bush(u,.84,.7,SEA==3?'#6f7f66':'#4a8a48'))}}
function roadStrip(corner){const F0=F;F='';F+=flat(0,0,1,.1,'#4a4f57')+flat(0,.1,1,.12,'#9aa1a9');for(let i=0;i<8;i++)F+=flat(.04+i*.125,.047,.1+i*.125,.055,'#e9e3c9');PL.push([.5,.05,.0]);UVMIN=.13;
 if(corner){F+=flat(0,0,.1,1,'#4a4f57')+flat(.1,.12,.12,1,'#9aa1a9');for(let i=1;i<8;i++)F+=flat(.047,.04+i*.125,.055,.1+i*.125,'#e9e3c9');UUMIN=.13}
 RF=F;F=F0;
 if(R()>.4)add(.06+.5,car(.5,.05,['#d9534a','#3b82c4','#f2c14e','#e8ecef'][Math.floor(R()*4)]))}
function factoryBack(){const[x,y]=P(0,0,0);let s='';const fc=NIGHT?'#3a3f4a':'#8d939b';
 for(let i=0;i<3;i++){const bx=x-70+i*46,by=y+10-i*4;s+=rc(bx,by-22,40,22,fc)+poly([[bx,by-22],[bx+10,by-30],[bx+10,by-22],[bx+20,by-30],[bx+20,by-22],[bx+30,by-30],[bx+30,by-22],[bx+40,by-30],[bx+40,by-22]],sh(fc,.85))}
 s+=rc(x+60,y-50,6,52,'#a35f4a')+rc(x+60,y-50,6,4,'#ffffff');for(let i=0;i<3;i++)s+=el(x+63+i*5,y-56-i*7,4+i*1.5,3+i,'#d9dde2',.6-i*.15);BK+=s}
function ruins(){const sn=SNOWY();[[.36,.4,.16,.03,9],[.36,.4,.03,.18,6],[.5,.56,.1,.03,4]].forEach(w=>add(w[0]+w[1]+w[2],box(w[0],w[1],w[2],w[3],w[4],'#b9ad94','#988c74',sn?SNOW:'#cfc3aa')));
 for(let i=0;i<7;i++){const u=.38+R()*.24,v=.44+R()*.2;add(u+v,rock(u,v,.5+R()*.4))}}
function slopeLines(){for(let k=1;k<4;k++){const a=[];for(let i=0;i<=10;i++)a.push(P(i/10,.25*k+Math.sin(i+k)*.02));F+='<polyline points="'+pts(a)+'" fill="none" stroke="'+C('#000000')+'" stroke-opacity=".12" stroke-width="1"/>'}for(let i=0;i<3;i++){const[u,v]=spot([.05,.95,.05,.95],.05);add(u+v,rock(u,v,.8))}}
/* ---------- hayat: insanlar, hareketli araçlar ---------- */
function person(x,y,col,hair){const dk=NIGHT?'#2a3040':'#394152';return '<ellipse cx="'+x.toFixed(1)+'" cy="'+(y+.4).toFixed(1)+'" rx="2.6" ry=".9" fill="#000" fill-opacity=".25"/>'+rc(x-1.1,y-3.4,2.2,3.4,dk)+rc(x-1.7,y-7.4,3.4,4.3,col)+el(x,y-8.9,1.7,1.8,'#e6b794')+el(x,y-9.6,1.8,1.1,hair||'#3b2a22')}
function walker(u0,v0,u1,v1,col,dur,off,hair){const a=P(u0,v0),b=P(u1,v1),dx=b[0]-a[0],dy=b[1]-a[1];
 if(!ANIM)return person(a[0]+dx*.4,a[1]+dy*.4,col,hair);
 return '<g><animateTransform attributeName="transform" type="translate" values="0 0;'+dx.toFixed(1)+' '+dy.toFixed(1)+';0 0" dur="'+dur+'s" begin="-'+off+'s" repeatCount="indefinite"/>'+person(a[0],a[1],col,hair)+'</g>'}
function movCar(u0,v0,u1,v1,c,dur,off){const a=P(u0,v0),b=P(u1,v1),dx=b[0]-a[0],dy=b[1]-a[1];
 if(!ANIM)return car((u0+u1)/2,(v0+v1)/2,c);
 return '<g><animateTransform attributeName="transform" type="translate" values="0 0;'+dx.toFixed(1)+' '+dy.toFixed(1)+'" dur="'+dur+'s" begin="-'+off+'s" repeatCount="indefinite"/>'+car(u0,v0,c)+'</g>'}
const PCOL=['#d9534a','#3b82c4','#f2c14e','#4cae7a','#e8ecef','#9b59b6','#ef8a3d'],CCOL=['#d9534a','#3b82c4','#f2c14e','#e8ecef','#4cae7a','#2c3e50'];
function life(o,b){const Lr=rng(hash('lf'+(o.id||'')));if(o.thumb||o.feat=='port'||o.feat=='stadium')return;const dv=o.dev==null?.6:o.dev,n=Lr()<.25+dv*.5?(Lr()<.4?2:1):0;
 for(let i=0;i<n;i++){const v=.93+Lr()*.04,fw=Lr()<.5;add(2,walker(fw?.1:.9,v,fw?.9:.1,v,PCOL[Math.floor(Lr()*7)],14+Lr()*10,Lr()*20,Lr()<.5?'#2a1d16':'#caa24a'))}}
function pcar(u,v,Lr){return car(u,v,CCOL[Math.floor(Lr()*6)])}
/* ---------- yeni arsa türleri ---------- */
function fPark(){const Lr=rng(hash('pk'+(R()*1e6|0)));F+=flat(0,.46,1,.54,'#dccfa6')+flat(.46,0,.54,1,'#dccfa6')+flat(.38,.38,.62,.62,'#d2c398');
 const[px,py]=P(.76,.26,0);F+=el(px,py,28,13,'#c9b98d')+el(px,py,24,11,'#5aa9cb')+el(px-6,py-2,10,3,'#9ad0e6',.7);PL.push([.76,.26,.2],[.5,.5,.12]);
 for(let i=0;i<7;i++){const a=i*.9,[bx,by]=P(.76+Math.cos(a)*.14,.26+Math.sin(a)*.14,0);F+=el(bx,by,1.8,1.1,['#ef8fb0','#f7d64a','#ffffff'][i%3])}
 add(.5+.5,box(.44,.38,.12,.05,3,'#7a5a3a','#5d4429','#9a7448')+box(.44,.6,.12,.05,3,'#7a5a3a','#5d4429','#9a7448'));
 [[.15,.2],[.2,.78],[.82,.78],[.1,.55],[.9,.55],[.3,.12]].forEach(([u,v])=>{PL.push([u,v,.1]);add(u+v,deciduous(u,v,.95+Lr()*.35))});
 add(.5+.2,lamp(.35,.35));add(.5+.6,lamp(.65,.65));
 add(2,walker(.05,.5,.95,.5,PCOL[1],20,3)+walker(.5,.95,.5,.05,PCOL[0],24,9,'#caa24a')+walker(.3,.5,.7,.5,PCOL[3],16,6))}
function fMarket(){const Lr=rng(hash('mk'+(R()*1e6|0)));F+=flat(.04,.3,.96,.96,'#b9bec4')+flat(.04,.3,.96,.32,'#9aa1a9');
 for(let i=0;i<5;i++){const u=.1+i*.17,ac=['#d9534a','#3b82c4','#f2c14e','#4cae7a','#ef8a3d'][i];add(u+.52,box(u,.4,.12,.1,10,'#e9e2d0','#cfc7b2',ac));add(u+.55,box(u,.56,.12,.1,10,'#e9e2d0','#cfc7b2',ac))}
 for(let i=0;i<4;i++){const u=.12+i*.2,v=.52,[x,y]=P(u,v,0);F+=rc(x-3,y-3,6,3,'#b88a4a')+el(x+9,y-2,2.6,1.8,'#e04a3a')+el(x+12,y-2,2.4,1.7,'#f2c14e')}
 for(let i=0;i<6;i++){const[x,y]=P(.1+i*.16,.74+Lr()*.04,0);add(.1+i*.16+.76,person(x,y,PCOL[Math.floor(Lr()*7)],Lr()<.5?'#2a1d16':'#caa24a'))}
 add(2,walker(.08,.7,.92,.7,PCOL[2],22,5)+walker(.9,.8,.1,.8,PCOL[5],26,12));
 for(let i=0;i<3;i++)add(.1+i*.25+.9,pcar(.14+i*.28,.9,Lr));
 [[.06,.18],[.94,.2]].forEach(([u,v])=>{PL.push([u,v,.08]);add(u+v,deciduous(u,v,.9))})}
function fFuel(){const Lr=rng(hash('fu'+(R()*1e6|0)));F+=flat(.03,.25,.97,.97,'#4a4f57')+flat(.03,.25,.97,.27,'#e9e3c9',.8);
 for(let i=0;i<5;i++)F+=flat(.12+i*.17,.93,.15+i*.17,.97,'#e9e3c9',.8);
 const L=.2,Rr=.8;add(.9,box(.14,.2,.06,.06,16,'#f3f3f3','#d9d9d9','#e04a3a',0)+box(.14,.2,.7,.06,2,'#e04a3a','#c03a2e','#f3f3f3',16));
 add(.9,ln(P(.8,.22,0),P(.8,.22,16),'#8d939b',1.5)+ln(P(.8,.5,0),P(.8,.5,16),'#8d939b',1.5));
 add(1.2,box(.14,.44,.12,.06,9,'#d9d9d9','#bdbdbd','#e04a3a')+box(.44,.44,.12,.06,9,'#d9d9d9','#bdbdbd','#e04a3a'));
 add(1.5,box(.78,.42,.15,.2,14,'#e9e2d0','#cfc7b2','#3b82c4'));
 const[sx,sy]=P(.12,.12,0);add(.3,ln([sx,sy],[sx,sy-34],'#8d939b',1.4)+rc(sx-8,sy-44,16,11,'#1d2733')+rc(sx-6,sy-42,12,2.4,'#e04a3a')+rc(sx-6,sy-38,12,2.4,'#f2c14e'));
 add(1.1,movCar(.2,.62,.7,.62,CCOL[Math.floor(Lr()*6)],16,4)+pcar(.4,.88,Lr));
 add(2,walker(.5,.34,.85,.34,PCOL[3],14,2))}
function fStadium(){F+='';const ring=(a,b,n)=>{const r=[];for(let i=0;i<n;i++){const t=i/n*6.2832;r.push(P(.5+Math.cos(t)*a,.5+Math.sin(t)*b,0))}return r};
 F+=poly(ring(.46,.46,28),'#9b3f2a')+poly(ring(.38,.38,28),'#c4553a')+poly(ring(.31,.31,28),'#5aa24a');
 for(let i=-2;i<=2;i++)F+=poly([P(.5-.3,.5+i*.1-.05),P(.5+.3,.5+i*.1-.05),P(.5+.3,.5+i*.1+.05),P(.5-.3,.5+i*.1+.05)],'#6aae58',.28);
 F+=ln(P(.2,.5),P(.8,.5),'#ffffff',.9,.8)+poly(ring(.09,.09,14),'#ffffff',.0);
 add(.2,box(.02,.02,.96,.07,13,'#b9c3cf','#98a3b0','#dbe2ea'));add(1.95,box(.02,.12,.07,.76,13,'#b9c3cf','#98a3b0','#dbe2ea'));add(1.95,box(.91,.12,.07,.76,9,'#b9c3cf','#98a3b0','#dbe2ea'));add(1.95,box(.02,.91,.96,.07,7,'#b9c3cf','#98a3b0','#dbe2ea'))
 const sp=NIGHT||PH==1;[[.03,.03],[.97,.03],[.03,.97],[.97,.97]].forEach(([u,v])=>{const[x,y]=P(u,v,0);add(u+v+.1,ln([x,y],[x,y-44],'#4a5360',1.5)+rc(x-5,y-50,10,6,'#dfe6ee')+(sp?el(x,y-48,12,6,'#fff3c0',.4):''))});
 PL.push([.5,.5,.5,1])}
function fVilla(){const Lr=rng(hash('vl'+(R()*1e6|0)));F+=flat(.05,.62,.62,.96,'#caa26a')+flat(.08,.66,.58,.92,'#e0eef2')+flat(.1,.68,.56,.9,NIGHT?'#2c6a8a':'#4fb3d4')+flat(.1,.68,.56,.7,'#7fd0e8',.6);
 add(.7,box(.42,.12,.42,.3,16,'#f4f1ea','#d9d4c8','#e8e4da')+box(.42,.12,.42,.3,2,'#cfd6dc','#b4bcc4','#aab4be',16)+poly([P(.44,.42,12),P(.84,.42,12),P(.84,.42,2),P(.44,.42,2)],'#8fc4de',.9));
 for(let i=0;i<2;i++)add(1.3,box(.14+i*.1,.76,.06,.12,2.6,'#f3f3f3','#d9d9d9','#ef8a3d'));
 [[.08,.12],[.9,.7],[.9,.9],[.2,.4]].forEach(([u,v],i)=>{PL.push([u,v,.1]);add(u+v,i%2?palm(u,v,1):deciduous(u,v,.95))});
 F+=flat(.62,.5,.8,.54,'#b9bec4')+flat(.8,.5,.96,.96,'#b9bec4');add(1.5,pcar(.88,.78,Lr));
 add(2,walker(.12,.55,.58,.55,PCOL[4],18,3,'#caa24a'))}
function fPort(){const Lr=rng(hash('pt'+(R()*1e6|0)));F+=flat(0,0,1,.55,'#9aa1a9')+flat(0,.55,1,1,NIGHT?'#1c4a6a':'#3f8fba')+flat(0,.52,1,.56,'#6e757d');
 for(let i=0;i<6;i++){const u=.08+i*.16,[x,y]=P(u,.7+Lr()*.15,0);F+=ln([x-8,y],[x+4,y+2],'#cfeaf5',.9,.5)}
 const cc=['#d9534a','#3b82c4','#f2c14e','#4cae7a','#ef8a3d'];for(let i=0;i<5;i++){const u=.08+(i%3)*.15,v=.06+Math.floor(i/3)*.17,h=7;add(u+v+.2,box(u,v,.12,.14,h,sh(cc[i],.95),sh(cc[i],.75),sh(cc[i],1.1))+(i%2?box(u,v,.12,.14,h,sh(cc[(i+2)%5],.95),sh(cc[(i+2)%5],.75),sh(cc[(i+2)%5],1.1),h):''))}
 const g1=P(.6,.18,0),g2=P(.6,.5,0),g3=P(.86,.18,0),g4=P(.86,.5,0);
 add(.9,ln(g1,[g1[0],g1[1]-44],'#e0a03a',2)+ln(g2,[g2[0],g2[1]-44],'#e0a03a',2)+ln(g3,[g3[0],g3[1]-44],'#e0a03a',2)+ln(g4,[g4[0],g4[1]-44],'#e0a03a',2)+ln([g1[0],g1[1]-44],[g3[0],g3[1]-44],'#e0a03a',2.4)+ln([g2[0],g2[1]-44],[g4[0],g4[1]-44],'#e0a03a',2.4)+ln([g1[0],g1[1]-44],[g2[0],g2[1]-44],'#e0a03a',2.4)+
  (ANIM?'<g><animateTransform attributeName="transform" type="translate" values="0 0;'+(g2[0]-g1[0]).toFixed(1)+' '+(g2[1]-g1[1]).toFixed(1)+';0 0" dur="14s" repeatCount="indefinite"/>':'<g>')+ln([g1[0]+(g3[0]-g1[0])*.5,g1[1]+(g3[1]-g1[1])*.5-44],[g1[0]+(g3[0]-g1[0])*.5,g1[1]+(g3[1]-g1[1])*.5-24],'#2c3a48',.9)+rc(g1[0]+(g3[0]-g1[0])*.5-4,g1[1]+(g3[1]-g1[1])*.5-26,8,4,'#d9534a')+'</g>');
 const[bx,by]=P(.3,.8,0);add(1.7,(ANIM?'<g><animateTransform attributeName="transform" type="translate" values="0 -1.2;0 1.2;0 -1.2" dur="4s" repeatCount="indefinite"/>':'<g>')+poly([[bx-22,by-4],[bx+20,by-2],[bx+14,by+6],[bx-16,by+5]],'#e8ecef')+rc(bx-10,by-12,16,8,'#d9534a')+rc(bx+3,by-17,7,5,'#f3f3f3')+'</g>');
 add(2,walker(.05,.4,.55,.4,PCOL[2],20,5))}
const FEATS={park:fPark,market:fMarket,fuel:fFuel,stadium:fStadium,villa:fVilla,port:fPort};
function fNeglect(o){const Lr=rng(hash('ng'+(o.id||'')));
 for(let i=0;i<9;i++){const u=.08+Lr()*.84,v=.08+Lr()*.84,[x,y]=P(u,v,0);F+=el(x,y,5+Lr()*5,2+Lr()*1.5,'#7a6a3a',.45)}
 for(let i=0;i<5;i++){const u=.1+Lr()*.8,v=.1+Lr()*.8;add(u+v,(()=>{const[x,y]=P(u,v,0);let t='';for(let k=0;k<7;k++){const a=-1.2+k*.4,h=7+Lr()*7;t+=ln([x,y],[x+Math.sin(a)*4,y-h],k%2?'#a29a4a':'#8c8a3e',.9)}return t})())}
 const[bx,by]=P(.22,.74,0);add(.96,el(bx,by,4,1.8,'#000',.25)+el(bx,by-3,3.8,3.6,'#2a2f35')+el(bx+6,by+1,3.4,3.2,'#3a3f46')+el(bx-.8,by-5,1.4,1,'#d9dde2',.8)+el(bx+5,by-1,1.2,1,'#d9dde2',.6));
 add(1.2,box(.7,.66,.06,.06,8,'#a5542a','#86421f','#c46a36')+box(.7,.66,.06,.06,1.2,'#6a3a1c','#5a2f16','#7a4522',7));
 for(let i=0;i<5;i++){const u=.12+i*.19,[x,y]=P(u,.03,0),l=i==2?7:12;add(u+.03,ln([x,y],[x+(i==3?4:0),y-l],'#8a6a44',1.6)+(i<4?ln([x,y-9],[x+(i==2?9:19),y-8+(i==2?5:-1)],'#a38558',1):''))}
 const[cx,cy]=P(.5,.55,0);F+=ln([cx-14,cy],[cx-3,cy+4],'#3a3226',.8,.7)+ln([cx-3,cy+4],[cx+6,cy-1],'#3a3226',.8,.7)+ln([cx-3,cy+4],[cx,cy+9],'#3a3226',.8,.6)}
/* ---------- mevsim süsleri ---------- */
function umbrella(u,v,c){const[x,y]=P(u,v,0);return el(x,y+1,7,2.4,'#000',.2)+ln([x,y],[x,y-14],'#e8e1d0',1.2)+poly([[x-9,y-12],[x+9,y-12],[x+4,y-19],[x-4,y-19]],c)+poly([[x-3,y-12],[x+3,y-12],[x+1.6,y-19],[x-1.6,y-19]],'#ffffff',.85)+rc(x+6,y+1,9,3,'#f2f2f2',.9)}
function seasonDeco(o,b){if(o.thumb)return;const Lr=rng(hash('sd'+(o.id||'')));
 if(SEA==1&&(o.feat=='sea'||o.feat=='villa'||o.feat=='park'||o.feat=='port')){const cs=['#e04a3a','#3b82c4','#f2c14e','#4cae7a'],pos=o.feat=='sea'?[[.78,.3],[.84,.55],[.7,.78]]:o.feat=='villa'?[[.2,.66],[.3,.8]]:o.feat=='port'?[[.2,.16]]:[[.62,.15],[.9,.4]];pos.forEach(([u,v],i)=>add(u+v+.02,umbrella(u,v,cs[(i+Math.floor(Lr()*4))%4])))}
 if(SEA==3&&!b&&!o.feat&&Lr()<.7){const[x,y]=P(.8,.78,0);add(1.6,el(x,y+1,9,3,'#000',.18)+el(x,y-4,6.4,6.2,'#f4f8fb')+el(x,y-12,4.8,4.7,'#f4f8fb')+el(x-1.6,y-13,.8,.8,'#222')+el(x+1.6,y-13,.8,.8,'#222')+poly([[x,y-12],[x+6,y-11],[x,y-10]],'#ef8a3d')+rc(x-5,y-17,10,1.6,'#c0392b')+rc(x-3,y-21.5,6,4.8,'#c0392b')+ln([x-6,y-6],[x-11,y-10],'#6a4a30',1)+ln([x+6,y-6],[x+11,y-10],'#6a4a30',1))}
 if(SEA==3&&Lr()<.85&&!(o.own&&o.own.st=='yok')){const nb=ONL(),cols=['#ff5a4a','#ffd54a','#4ad3ff','#7aff8a'];let t='';const seg=(a1,a2)=>{for(let i=0;i<=9;i++){const tt=i/9,u=a1[0]+(a2[0]-a1[0])*tt,v=a1[1]+(a2[1]-a1[1])*tt,sag=Math.sin(tt*3.1416)*3,[x,y]=P(u,v,5);const c=cols[i%4];t+='<circle cx="'+x.toFixed(1)+'" cy="'+(y+sag).toFixed(1)+'" r="1.35" fill="'+c+'" fill-opacity="'+(nb?.95:.7)+'">'+(ANIM?'<animate attributeName="fill-opacity" values="'+(nb?'.95;.35;.95':'.8;.45;.8')+'" dur="'+(1.2+(i%3)*.4)+'s" repeatCount="indefinite"/>':'')+'</circle>'}};seg([0,.99],[1,.99]);seg([.99,0],[.99,1]);if(nb)t='<g>'+t+'</g>';add(2.1,t)}
}
function feature(e,b){if(!e)return;
 if(FEATS[e]&&!b){FEATS[e]();return}
 if(e=='river')stream();
 else if(e=='road'&&REG!==REGS.sehir)roadStrip(false);
 else if(e=='corner')roadStrip(REG!==REGS.sehir?true:false);
 else if(e=='forest'){for(let i=0;i<7;i++){const g=EDGE[i%4];const[u,v]=spot(g,.05);add(u+v,REG.snow&&R()>.3?spruce(u,v,.9+R()*.3):R()>.5?pine(u,v,.9):deciduous(u,v,.9))}}
 else if(e=='ind')factoryBack();
 else if(e=='slope')slopeLines();
 else if(e=='hill'&&!BK)BK+=backdrop(REG.g[1],sh(REG.g[1],.85),20,16,SEA==3&&REG.snow);
 else if(e=='center'){F+=flat(0,.88,1,1,'#b9bec4')+flat(.88,0,1,.88,'#b9bec4');for(let i=0;i<3;i++)add(.2+i*.3+.94,lamp(.2+i*.3,.94))}
 else if(e=='old'&&!b&&!DECOH)ruins()}

/* ---------- bölgeler ---------- */
/* ---------- Macaristan (ülke önizlemesi, 19.12): gémeskút, bağ, saz, yelken, köy kilisesi ---------- */
function gemeskut(u,v,s){const[x,y]=P(u,v,0),px=x+9*s;let o=shadow(u,v,6*s)+el(x,y,5*s,2*s,'#7a6a55')+rc(x-5*s,y-5*s,10*s,5*s,'#a8967a')+el(x,y-5*s,5*s,2*s,NIGHT?'#16303e':'#3a5a6a');
 o+=rc(px-1.2*s,y-21*s,2.4*s,21*s,'#6b4f33')+ln([px-25*s,y-8*s],[px+14*s,y-27*s],'#5c3f27',1.7*s,1)+ln([x,y-5*s],[px-23*s,y-9*s],'#3f3326',.7*s,.9)+rc(px+10*s,y-31*s,6*s,5*s,'#4f4033');return o}
function vines(u0,v0,u1,v1,n){const sn=SEA==3&&REG.snow;F+=flat(u0,v0,u1,v1,sn?SNOW:SEA==2?'#a08452':'#8f8455');
 const lc=['#7fb04a','#4f8f3a','#c08a2a',null][SEA];for(let i=0;i<n;i++){const v=v0+(v1-v0)*(i+.5)/n;F+=ln(P(u0+.01,v),P(u1-.01,v),'#6b5a45',.8,.9);
  if(lc)for(let j=0;j<9;j++){const[x,y]=P(u0+(u1-u0)*(j+.5)/9,v,0);F+=el(x,y-2.2,2.6,1.9,j%2?sh(lc,.9):lc)}}}
function reed(u,v,s){const[x,y]=P(u,v,0),c=SEA==3?'#c9b98e':SEA==2?'#c2a35a':'#8aa04a';let o='';for(let i=0;i<5;i++){const dx=(i-2)*2.2*s,h=(9+(i%3)*3)*s;o+=ln([x+dx,y],[x+dx+(i-2)*.8*s,y-h],c,1*s,1)+el(x+dx+(i-2)*.8*s,y-h,1*s,2.4*s,'#7a5a3a')}return o}
function sail(u,v,s){const[x,y]=P(u,v,0);return el(x+3,y+2,10*s,2*s,'#000000',.15)+poly([[x-9*s,y],[x+9*s,y],[x+6*s,y+3*s],[x-7*s,y+3*s]],'#f4f2ea')+rc(x-.6*s,y-22*s,1.2*s,22*s,'#5a4a3a')+poly([[x+.8*s,y-21*s],[x+.8*s,y-2*s],[x+11*s,y-3*s]],'#ffffff')+poly([[x-.8*s,y-17*s],[x-.8*s,y-3*s],[x-8*s,y-3*s]],'#e9e4d6')}
function church(u,v,s,wc){const d=.07*s;let o=shadow(u+d/2,v+d/2,d*160)+box(u,v,d*1.6,d,12*s,wc||'#f4efe2','#d9d2c0',sh(wc||'#f4efe2',.9));
 const tu=u+d*1.15,tv=v+d*.1,td=d*.5;o+=box(tu,tv,td,td,26*s,'#f7f3e8','#dcd5c3','#ece6d6');const[x,y]=P(tu+td/2,tv+td/2,26*s);
 o+=poly([[x-5*s,y+1*s],[x+5*s,y+1*s],[x,y-14*s]],'#4f6f66')+poly([[x,y+1*s],[x+5*s,y+1*s],[x,y-14*s]],'#3f5a52')+ln([x,y-14*s],[x,y-19*s],'#d9b24a',.9*s,1)+ln([x-2*s,y-17*s],[x+2*s,y-17*s],'#d9b24a',.8*s,1);
 const[a,c]=P(u+d*.8,v+d,5*s);o+=rc(a-1.6*s,c-4*s,3.2*s,4*s,'#6b4a33');return o}
const REGS={
akdeniz:{snow:0,g:['#6fae55','#8fae55','#9a9a52','#5f8f52'],side:['#a8865a','#8c6c45'],sky:['#7fb4d8','#c7e2f0'],
 f(b){const wc=water(.8);for(let i=0;i<3;i++){const[u,v]=spot([.05,.45,.05,.95],.08);F+=flat(u-.07,v-.05,u+.07,v+.05,SEA==2?'#9b6b3f':'#7fa64e')}
  for(let i=0;i<4;i++){const v=.08+i*.25+R()*.06;add(.7+v,palm(.7,v,1+R()*.2))}
  edge(4,(u,v)=>citrus(u,v,.85),.07);if(!b&&DECOH){const[u,v]=[.12+R()*.1,.1];add(u+v+.12,house(u,v,.12,14,HS.akdeniz));PL.push([u+.06,v+.06,.12])}
  if(!NOSEA)add(1.5,boat(.9,.35+R()*.3,1));path('#d9c9a1')}},
ege:{snow:0,g:['#7aa857','#9aa35a','#a59b5e','#6f9058'],side:['#a8865a','#8c6c45'],sky:['#86bde0','#d3ebf5'],
 f(b){if(R()>.4)water(.82);if(!UUMIN)stoneWall([.04,.04],[.04,.78]);if(!UVMIN)stoneWall([.06,.04],[.78,.04]);
  edge(7,(u,v)=>olive(u,v,.85+R()*.2),.07);if(!b&&DECOH){const[u,v]=[.62,.1];add(u+v+.11,house(u,v,.11,13,HS.ege));PL.push([u+.05,v+.05,.1])}
  if(R()>.5){const q1=spotX([.1,.3,.7,.9],.1*.9,.08*.9,1);if(q1){const[u,v]=q1;add(u+v,windmill(u,v,.9))}}path('#d9c9a1')}},
karadeniz:{snow:1,g:['#4f9c4a','#3f9a46','#8a9a48','#dfe7ec'],side:['#6a4f35','#56402a'],sky:['#8fa9b8','#c9d6de'],
 f(b){BK+=backdrop('#3e7a4c','#2f6a3c',58,40,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-4,56,7,'#ffffff',.32)}
  UMAX=.58;const tc=SEA==3?['#dfe7ec','#c4cfd6']:['#2f7f3a','#4aa048'];for(let k=0;k<7;k++){const v0=.08+k*.065;F+=flat(.62,v0,.96,v0+.055,k%2?sh(tc[0],.95):tc[0]);for(let j=0;j<7;j++){const[x,y]=P(.64+j*.047,v0+.03,0);F+=el(x,y-1.5,4,2.4,tc[1])}}
  edge(6,(u,v)=>R()>.4?spruce(u,v,1+R()*.3):deciduous(u,v,.9),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,15,HS.karadeniz));PL.push([u+.06,v+.06,.13])}
  path(SEA==3?'#c9d3da':'#8a6c4a')}},
ic:{snow:1,g:['#7fae58','#c9b06a','#a89068','#e9eef2'],side:['#a88a55','#8e7246'],sky:['#9ac3de','#e3eef4'],
 f(b){BK+=backdrop('#c9b383','#b49d70',18,14,SEA==3);const fc=[['#8fbf5a','#6f9f45'],['#dcb94f','#b8963a'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];
  fieldRows(.06,.62,.94,.96,fc[0],fc[1],7,0);fieldRows(.62,.06,.94,.58,sh(fc[0],.94),fc[1],6,1);
  for(let i=0;i<6;i++){const a=.08+i*.15+R()*.04;add(a+.585,poplar(a,.585,.95+R()*.25))}
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,13,HS.ic));PL.push([u+.06,v+.06,.13])}
  add(.44,silo(.36,.08,1));PL.push([.36,.08,.06]);if(SEA==1)for(let i=0;i<4;i++){const u=.1+R()*.8,v=.66+R()*.26;add(u+v,bale(u,v,1))}path('#c4ab7c')}},
kapadokya:{snow:1,g:['#c9b98e','#dcc39c','#cfb48c','#eef3f7'],side:['#a8825a','#936f4b'],sky:['#f2c79a','#f7e3cc'],
 f(b){const vc=[['#7fa24e','#5e8238'],['#6f8f45','#4f6f32'],['#b5763a','#8f5a2c'],['#d9e1e8','#c4cfd6']][SEA];fieldRows(.62,.62,.94,.94,vc[0],vc[1],5,1);PL.push([.78,.78,.2]);
  for(let i=0;i<7+Math.floor(R()*3);i++){const[u,v]=spot([.05,.95,.05,.95],.075);add(u+v,fairy(u,v,.8+R()*.5))}
  dec(2,[.1,.6,.1,.9],(u,v)=>deciduous(u,v,.75));if(!b&&DECOH&&R()>.4){const[u,v]=spot([.1,.3,.1,.3],.1);add(u+v,house(u-.05,v-.05,.1,11,HS.kapadokya))}
  if(!NIGHT||SEA!=3){const cs=[['#d9534a','#f2c14e'],['#3b82c4','#f4f1ea'],['#7a4fb0','#f29e4c']];for(let i=0;i<2+Math.floor(R()*2);i++){const c=cs[i%3];SKY+=balloon(70+R()*240,26+R()*40,.7+R()*.3,c[0],c[1])}}}},
dogu:{snow:1,g:['#7f9f63','#6f9a55','#a08e5e','#eef3f7'],side:['#8c97a3','#a5afba'],sky:['#a6c3d9','#e1ecf3'],
 f(b){BK+=backdrop('#8fa1b3','#7a8da0',62,40,true);const cu=.74,cv=.32,a1=[],a2=[];for(let i=0;i<14;i++){const a=i/14*6.283,rr=.13+.025*Math.sin(a*3+R()*2);a1.push(P(cu+Math.cos(a)*rr*1.1,cv+Math.sin(a)*rr));a2.push(P(cu+Math.cos(a)*rr*.72,cv+Math.sin(a)*rr*.72))}
  F+=poly(a1,SEA==3?'#c9dbe6':'#4f87ad')+poly(a2,SEA==3?'#dfecf4':'#6aa3c6');PL.push([cu,cv,.17]);
  edge(7,(u,v)=>pine(u,v,.9+R()*.3),.06);dec(4,[.05,.95,.05,.95],(u,v)=>rock(u,v,1));
  if(!b&&DECOH){const[u,v]=[.12,.62];add(u+v+.12,house(u,v,.12,12,HS.dogu));PL.push([u+.06,v+.06,.12])}path(SEA==3?'#cfd8df':'#8c7a62')}},
guneydogu:{snow:0,g:['#b5a76a','#c8a46a','#b8935e','#a99a72'],side:['#a5804f','#8a6a40'],sky:['#d9c39a','#f2e6cc'],
 f(b){BK+=backdrop('#c8a674','#b08f60',26,20,false);const fc=SEA==1?['#d6b25a','#b8933f']:['#9a8455','#7f6b44'];fieldRows(.62,.06,.94,.6,fc[0],fc[1],6,1);UMAX=.58;
  edge(7,(u,v)=>pistachio(u,v,.9+R()*.2),.06);stoneWall([.04,.96],[.6,.96]);
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.14,house(u,v,.14,15,HS.guneydogu));add(u+v+.15,box(u+.02,v+.02,.06,.06,6,'#e2c38e','#c4a26c','#ecd1a0',15));PL.push([u+.07,v+.07,.14])}path('#c9ad7c')}},
sehir:{snow:1,g:['#6fa65a','#5f9a50','#8f9a52','#e9eef2'],side:['#7e8189','#6b6e76'],sky:['#7a9db8','#c9d8e3'],
 f(b){water(.8);F+=flat(0,0,1,.12,'#4a4f57')+flat(0,.12,1,.15,'#9aa1a9');for(let i=0;i<8;i++)F+=flat(.04+i*.125,.055,.1+i*.125,.065,'#e9e3c9');F+=flat(0,.88,1,1,'#9aa1a9');
  PL.push([.5,.06,.0]);for(let i=0;i<2;i++){const u=.15+i*.5+R()*.2;add(u+.06,car(u,.065,['#d9534a','#3b82c4','#f2c14e','#e8ecef'][Math.floor(R()*4)]))}
  for(let i=0;i<3;i++)add(.2+i*.3+.92,lamp(.2+i*.3,.92));edge(4,(u,v)=>deciduous(u,v,.8),.06);
  if(!b&&DECOH){for(let a=0;a<2;a++){const u=.16+a*.52,v=.2,d=.16,h=40+R()*40,pal=[['#dfe4ea','#b6bfca','#eef1f5'],['#e6dccd','#bfb19c','#f2ebdf']][a];add(u+v+d,tower(u,v,d,h,pal))}}path('#9aa1a9')}},
marmara:{snow:1,g:['#6faa55','#5f9e4c','#9a9a4e','#e9eef2'],side:['#8a6a48','#735638'],sky:['#8fb3cf','#d6e6f0'],
 f(b){water(.8);const fc=[['#8fbf5a','#6f9f45'],['#a9b45a','#8a9440'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];if(R()>.45)fieldRows(.06,.66,.3,.94,fc[0],fc[1],5,0);
  edge(6,(u,v)=>R()>.6?pine(u,v,.9+R()*.2):R()>.5?olive(u,v,.85):deciduous(u,v,.85+R()*.2,'#f4c7d8'),.06);
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.ic));PL.push([u+.06,v+.06,.13])}path('#b39d78')}},
alfold:{snow:1,g:['#93b45a','#d4b85e','#b39a62','#eef3f7'],side:['#b0905a','#957747'],sky:['#8fc0e2','#eaf2f6'],
 f(b){const fc=[['#8fbf5a','#6f9f45'],['#dcb94f','#b8963a'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];
  fieldRows(.06,.62,.94,.96,fc[0],fc[1],8,0);if(SEA==1)fieldRows(.62,.06,.94,.56,'#9fb04a','#c0392b',7,1);else fieldRows(.62,.06,.94,.56,sh(fc[0],.94),fc[1],6,1);
  for(let i=0;i<5;i++){const a=.1+i*.17+R()*.04;add(a+.6,R()>.5?poplar(a,.6,.95+R()*.2):deciduous(a,.6,.75))}
  const q2=spotX([.2,.5,.2,.5],.14*1,.08*1,1);if(q2){const[gu,gv]=q2;add(gu+gv,gemeskut(gu,gv,1))};
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,12,HS.alfold));PL.push([u+.06,v+.06,.13])}
  if(SEA==1||SEA==2)for(let i=0;i<3;i++){const u=.1+R()*.8,v=.68+R()*.24;add(u+v,bale(u,v,1))}path('#cdb27e')}},
balaton:{snow:1,g:['#78a95a','#6aa052','#a2a052','#eef3f7'],side:['#a8865a','#8c6c45'],sky:['#8cc2e6','#dcedf6'],
 f(b){BK+=backdrop('#5f8a55','#4f7a48',34,22,SEA==3);const wc=water(.74);
  if(!NOSEA){for(let i=0;i<5;i++){const v=.08+i*.2+R()*.05;add(.68+v,reed(.67,v,.9))}for(let i=0;i<2;i++){const v=.25+i*.4+R()*.1;add(1.7+v,sail(.86,v,1))}}
  vines(.06,.06,.5,.34,5);PL.push([.28,.2,.2]);edge(4,(u,v)=>deciduous(u,v,.85),.06);
  if(!b&&DECOH){const[u,v]=[.12,.62];add(u+v+.12,house(u,v,.12,12,HS.balaton));PL.push([u+.06,v+.06,.12])}path('#d9c9a1')}},
dunantul:{snow:1,g:['#7aac5a','#6aa050','#a49a52','#eef3f7'],side:['#9c7c50','#826540'],sky:['#8db8da','#d8e8f2'],
 f(b){BK+=backdrop('#7aa365','#6a9358',30,22,SEA==3);vines(.6,.06,.94,.42,6);PL.push([.77,.24,.22]);
  edge(5,(u,v)=>R()>.25?deciduous(u,v,.9):poplar(u,v,.9),.06);if(R()>.45){const q3=spotX([.1,.4,.55,.85],.115*1,.075*1,0);if(q3){const[u,v]=q3;add(u+v+.1,church(u,v,1,'#f2e6c4'))}}
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,13,HS.dunantul));PL.push([u+.06,v+.06,.13])}path('#c9ae7c')}},
hegyvidek:{snow:1,g:['#5f9a4e','#4f8f46','#9a7a42','#e6edf2'],side:['#6a4f35','#56402a'],sky:['#8aa8bd','#cfdce6'],
 f(b){BK+=backdrop('#4f7a52','#3f6a45',62,36,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.28)}
  edge(8,(u,v)=>R()>.45?spruce(u,v,1+R()*.25):deciduous(u,v,.95),.06);if(R()>.5){const q4=spotX([.55,.9,.55,.9],.115*.9,.075*.9,0);if(q4){const[u,v]=q4;add(u+v+.1,church(u,v,.9,'#efe7d4'))}}
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.hegyvidek));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#8a6c4a')}},
step:{snow:1,g:['#9cbf5a','#d6b955','#b39a62','#eef3f7'],side:['#a8885a','#8d7045'],sky:['#8fc4ea','#eef5f8'],
 f(b){const fc=[['#8fbf5a','#6f9f45'],['#e0bd4f','#c19a3a'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];
  fieldRows(.06,.62,.94,.96,fc[0],fc[1],8,0);sunfl(.62,.08,.94,.56,7);
  for(let i=0;i<5;i++){const a=.1+i*.17+R()*.04;add(a+.6,poplar(a,.6,.95+R()*.2))}
  const q5=spotX([.2,.5,.2,.5],.14*1,.08*1,1);if(q5){const[gu,gv]=q5;add(gu+gv,gemeskut(gu,gv,1))};
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,11,HS.step));PL.push([u+.06,v+.06,.13])}
  if(SEA==1||SEA==2)for(let i=0;i<2;i++){const u=.1+R()*.8,v=.7+R()*.22;add(u+v,bale(u,v,1))}path('#c9ae7a')}},
polissia:{snow:1,g:['#5f9a4e','#4f8f46','#8f8a42','#e6edf2'],side:['#6a4f35','#56402a'],sky:['#8aa8bd','#d3dfe8'],
 f(b){BK+=backdrop('#4f7a52','#3f6a45',30,18,SEA==3);if(R()>.4)water(.8);
  edge(9,(u,v)=>R()>.5?pine(u,v,.95+R()*.25):birch(u,v,.9+R()*.2),.06);
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.polissia));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#8a6c4a')}},
podillia:{snow:1,g:['#7aac5a','#6aa050','#a49a52','#eef3f7'],side:['#9c7c50','#826540'],sky:['#8db8da','#d8e8f2'],
 f(b){BK+=backdrop('#7aa365','#6a9358',28,20,SEA==3);
  for(let i=0;i<6;i++){const u=.6+(i%3)*.12,v=.1+Math.floor(i/3)*.16;add(u+v,deciduous(u,v,.7,'#f4d7e2'))}PL.push([.72,.18,.2]);
  edge(4,(u,v)=>R()>.3?deciduous(u,v,.9):birch(u,v,.9),.06);if(R()>.45){const q6=spotX([.1,.4,.55,.85],.14*1.25,.14*1.25,0);if(q6){const[u,v]=q6;add(u+v+.1,domes(u,v,1.25,'#3f7f9a'))}}
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,12,HS.podillia));PL.push([u+.06,v+.06,.13])}path('#c9ae7c')}},
karpaty:{snow:1,g:['#5a964c','#4a8a44','#8f7840','#e6edf2'],side:['#6a4f35','#56402a'],sky:['#86a6bd','#cfdce6'],
 f(b){BK+=backdrop('#456e4c','#365e40',70,40,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}
  edge(9,(u,v)=>R()>.3?spruce(u,v,1+R()*.3):deciduous(u,v,.9),.06);if(R()>.45){const q7=spotX([.55,.9,.55,.9],.14*1.2,.14*1.2,0);if(q7){const[u,v]=q7;add(u+v+.1,domes(u,v,1.2,'#6a4a32'))}}
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,13,HS.karpaty));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#7a5c3e')}},
chornomor:{snow:0,g:['#7fb05a','#a9b45a','#b0a058','#b9c7b0'],side:['#a8865a','#8c6c45'],sky:['#7fb8e0','#d0e8f4'],
 f(b){const wc=water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,SEA==3?'#d9d2bf':'#e8d7a8');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}
  for(let i=0;i<4;i++){const v=.08+i*.24+R()*.05;add(.56+v,poplar(.56,v,.9+R()*.2))}edge(4,(u,v)=>R()>.4?deciduous(u,v,.85,'#f4f0e0'):pine(u,v,.9),.06);
  if(!b&&DECOH){const[u,v]=[.12+R()*.08,.1];add(u+v+.12,house(u,v,.12,13,HS.chornomor));PL.push([u+.06,v+.06,.12])}path('#e0cfa0')}},
kyiv:{snow:1,g:['#6fa65a','#5f9a50','#9a9452','#e9eef2'],side:['#8a8478','#736e64'],sky:['#86a9c4','#d4e1ea'],
 f(b){REGS.sehir.f(b);if(R()>.4){const q8=spotX([.1,.45,.5,.85],.14*1.3,.14*1.3,0);if(q8){const[u,v]=q8;add(u+v+.1,domes(u,v,1.3,'#d9b24a'))}}}},
budapest:{snow:1,g:['#6fa65a','#5f9a50','#9a9452','#e9eef2'],side:['#8a8478','#736e64'],sky:['#86a9c4','#d4e1ea'],
 f(b){REGS.sehir.f(b)}},
/* ---- Almanya (20.12): kıyı, kuzey ovası, orta tepeler (Fachwerk), Ren bağları, Alpler, büyükşehir ---- */
kueste:{snow:1,g:['#6fa25a','#8aa65a','#9a9a5a','#e6edf2'],side:['#9a8460','#7f6a4a'],sky:['#86b4d8','#d8e8f2'],
 f(b){water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,SEA==3?'#d9d6cc':'#eadfb4');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}
  for(let i=0;i<5;i++){const v=.08+i*.19+R()*.04;add(.62+v,reed(.62,v,1))}edge(4,(u,v)=>R()>.5?pine(u,v,.9):birch(u,v,.85),.06);
  if(R()>.45){const q9=spotX([.1,.4,.5,.85],.1*.9,.08*.9,1);if(q9){const[u,v]=q9;add(u+v,windmill(u,v,.9))}}
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.12,house(u,v,.12,12,HS.kueste));PL.push([u+.06,v+.06,.12])}path(SEA==3?'#d2d6da':'#cdbf96')}},
norddt:{snow:1,g:['#78ad58','#8fb25a','#a09a58','#eef3f7'],side:['#9c7c50','#826540'],sky:['#8cbbe0','#dcebf4'],
 f(b){const fc=[['#a9cf68','#86ad4f'],['#e3c552','#c4a33c'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];
  fieldRows(.06,.62,.94,.96,fc[0],fc[1],8,1);const q10=spotX([.6,.92,.1,.5],.1*1,.08*1,1);if(q10){const[wu,wv]=q10;add(wu+wv,windmill(wu,wv,1))};
  edge(5,(u,v)=>R()>.5?deciduous(u,v,.9):birch(u,v,.9),.06);if(R()>.6){const q11=spotX([.1,.45,.55,.85],.115*1,.075*1,0);if(q11){const[u,v]=q11;add(u+v+.1,church(u,v,1,'#b5573f'))}}
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,12,HS.norddt));PL.push([u+.06,v+.06,.13])}
  if(SEA==1)for(let i=0;i<2;i++){const u=.1+R()*.8,v=.7+R()*.22;add(u+v,bale(u,v,1))}path('#c4b48a')}},
mitteldt:{snow:1,g:['#62a050','#529446','#95883e','#e9eef2'],side:['#6a4f35','#56402a'],sky:['#8aaac2','#d2dfe8'],
 f(b){BK+=backdrop('#5a8a58','#4a7a4a',44,26,SEA==3);edge(8,(u,v)=>R()>.45?spruce(u,v,.95+R()*.2):deciduous(u,v,.95),.06);
  if(R()>.45){const q12=spotX([.55,.9,.55,.9],.115*.95,.075*.95,0);if(q12){const[u,v]=q12;add(u+v+.1,church(u,v,.95,'#f2ece0'))}}
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,15,HS.mitteldt));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#8a6c4a')}},
rhein:{snow:1,g:['#7aac5a','#6aa050','#a49452','#eef3f7'],side:['#9c7c50','#826540'],sky:['#8db8da','#d8e8f2'],
 f(b){BK+=backdrop('#6f9a62','#5f8a54',40,24,SEA==3);vines(.6,.06,.94,.42,6);PL.push([.77,.24,.22]);
  edge(5,(u,v)=>R()>.3?deciduous(u,v,.9):poplar(u,v,.9),.06);if(R()>.4){const q13=spotX([.1,.4,.55,.85],.115*1,.075*1,0);if(q13){const[u,v]=q13;add(u+v+.1,church(u,v,1,'#efe2c2'))}}
  if(!b&&DECOH){const[u,v]=[.1,.1];add(u+v+.13,house(u,v,.13,14,HS.rhein));PL.push([u+.06,v+.06,.13])}path('#c9ae7c')}},
alpen:{snow:1,g:['#5a9a4c','#4a8e44','#8f7a40','#eef3f7'],side:['#6a4f35','#56402a'],sky:['#7fb0d8','#dceaf4'],
 f(b){BK+=backdrop('#6a8aa0','#56768c',86,44,true);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}
  edge(9,(u,v)=>R()>.25?spruce(u,v,1+R()*.3):deciduous(u,v,.9),.06);if(R()>.45){const q14=spotX([.55,.9,.55,.9],.115*.95,.075*.95,0);if(q14){const[u,v]=q14;add(u+v+.1,church(u,v,.95,'#f6f3ec'))}}
  if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.alpen));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#d6dde2':'#7a5c3e')}},
deustadt:{snow:1,g:['#6fa65a','#5f9a50','#9a9452','#e9eef2'],side:['#8a8478','#736e64'],sky:['#86a9c4','#d4e1ea'],
 f(b){REGS.sehir.f(b)}},
/* ---- 22.12: İspanya, Fransa, İngiltere, Rusya ---- */
escosta:{snow:0,g:['#93b05e','#b5ad5e','#b0a058','#a8b070'],side:['#b8905f','#9a764a'],sky:['#6fb6e6','#d2ebf6'],
 f(b){water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,'#f0dca4');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}for(let i=0;i<4;i++){const v=.08+i*.24+R()*.05;add(.58+v,palm(.58,v,.9+R()*.2))}edge(4,(u,v)=>R()>.5?pine(u,v,.9):citrus(u,v,.9),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.12,house(u,v,.12,13,HS.escosta));PL.push([u+.06,v+.06,.12])}path('#ead9ae')}},
esnorte:{snow:1,g:['#58a84c','#4c9c46','#7f9a46','#dfe9e6'],side:['#6a5338','#56432c'],sky:['#8fb0c4','#d0dfe6'],
 f(b){BK+=backdrop('#4c8a52','#3c7844',50,30,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}edge(7,(u,v)=>R()>.35?deciduous(u,v,.95):pine(u,v,1),.06);for(let i=0;i<3;i++){const u=.62+R()*.28,v=.12+R()*.34;add(u+v,sheep(u,v,1))}if(R()>.45){const q=spotX([.1,.4,.55,.85],.115*1,.075*1,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,1,'#d8cdb8'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,15,HS.esnorte));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#9a7c54')}},
esmeseta:{snow:1,g:['#a9b45a','#d8b75c','#b8965a','#e9ecea'],side:['#b88a52','#9c7340'],sky:['#7fb8e4','#e8eef0'],
 f(b){const fc=[['#a3c765','#7fa84c'],['#e6c45a','#c8a23e'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];fieldRows(.06,.62,.94,.96,fc[0],fc[1],8,0);for(let i=0;i<4;i++){const a=.12+i*.21+R()*.04;add(a+.6,olive(a,.6,.85))}if(R()>.35){const q=spotX([.6,.92,.1,.5],.1,.08,1);if(q){const[u,v]=q;add(u+v,windmill(u,v,1.05))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.esmeseta));PL.push([u+.06,v+.06,.13])}if(SEA==1)for(let i=0;i<3;i++){const u=.1+R()*.8,v=.7+R()*.22;add(u+v,bale(u,v,1))}path('#cfae78')}},
esandal:{snow:0,g:['#a3ae5c','#c4ab60','#b89c58','#a8ad68'],side:['#b9824e','#9c6b3c'],sky:['#78b9e8','#efeedd'],
 f(b){BK+=backdrop('#b7a56c','#a08e58',30,20,false);if(!UUMIN)stoneWall([.04,.04],[.04,.78]);for(let i=0;i<9;i++){const u=.62+(i%3)*.13,v=.1+Math.floor(i/3)*.16;add(u+v,olive(u,v,.8))}PL.push([.75,.26,.22]);edge(4,(u,v)=>R()>.5?olive(u,v,.9):cypress(u,v,1),.06);if(R()>.5){const q=spotX([.1,.4,.55,.85],.115,.075,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,1,'#fbfaf5'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.14,house(u,v,.14,13,HS.esandal));PL.push([u+.06,v+.06,.14])}path('#e3cf9f')}},
espirin:{snow:1,g:['#639c50','#528f46','#927d44','#eef3f7'],side:['#7a6a55','#645642'],sky:['#7aaed8','#dceaf4'],
 f(b){BK+=backdrop('#8291a0','#6b7a8a',84,42,true);edge(8,(u,v)=>R()>.3?spruce(u,v,1+R()*.3):pine(u,v,1),.06);for(let i=0;i<3;i++){const u=.1+R()*.8,v=.68+R()*.24;add(u+v,rock(u,v,1))}if(R()>.45){const q=spotX([.55,.9,.55,.9],.115*.95,.075*.95,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,.95,'#b0a898'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,15,HS.espirin));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#d6dde2':'#8a7254')}},
escity:{snow:0,g:['#7fa85a','#8fa253','#a09652','#9aa866'],side:['#a08a6a','#867256'],sky:['#7ab4dc','#dce9ee'],
 f(b){REGS.sehir.f(b);for(let i=0;i<3;i++)add(.93+.15+i*.3,palm(.15+i*.3,.93,.8))}},
frmanche:{snow:1,g:['#6aa656','#74a854','#8f9a50','#e2eaee'],side:['#8f8674','#756c5c'],sky:['#86b0ce','#d6e4ec'],
 f(b){water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,SEA==3?'#d5d6d0':'#e6dab4');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}if(R()>.35){const q=spotX([.36,.6,.08,.9],.08,.08,0);if(q){const[u,v]=q;add(u+v+.1,lighthouse(u,v,1,'#c8463c'))}}edge(5,(u,v)=>R()>.5?pine(u,v,.9):bush(u,v,1.1,'#5a8a4a'),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.12,house(u,v,.12,13,HS.frmanche));PL.push([u+.06,v+.06,.12])}path(SEA==3?'#d2d6da':'#cdbf96')}},
frprov:{snow:0,g:['#a5b060','#bcae62','#b0a05a','#a8ab6c'],side:['#b98a56','#9c7242'],sky:['#74b4e4','#ece8dc'],
 f(b){BK+=backdrop('#b0a894','#98907c',38,24,false);lavender(.6,.06,.94,.56,7);PL.push([.77,.31,.24]);for(let i=0;i<3;i++){const v=.66+i*.12;add(.64+v,cypress(.64,v,1.1))}edge(4,(u,v)=>R()>.4?olive(u,v,.9):pine(u,v,.9),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.14,house(u,v,.14,13,HS.frprov));PL.push([u+.06,v+.06,.14])}path('#e2cd9c')}},
frvigne:{snow:1,g:['#7aac5a','#6aa050','#a49452','#eef3f7'],side:['#9c7c50','#826540'],sky:['#8dbadc','#e0eaf0'],
 f(b){BK+=backdrop('#86a872','#739962',26,18,SEA==3);vines(.58,.06,.94,.5,7);PL.push([.76,.28,.24]);edge(5,(u,v)=>R()>.4?deciduous(u,v,.95):poplar(u,v,1),.06);if(R()>.4){const q=spotX([.1,.4,.55,.85],.17,.12,0);if(q){const[u,v]=q;add(u+v+.14,chateau(u,v,1))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.frvigne));PL.push([u+.06,v+.06,.13])}path('#d6c195')}},
frplaine:{snow:1,g:['#8ab25a','#c8b45c','#a59a55','#eef3f7'],side:['#9c7c50','#826540'],sky:['#90c0e2','#e6eff4'],
 f(b){const fc=[['#a3c765','#7fa84c'],['#e8cb5c','#caa840'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];fieldRows(.06,.62,.94,.96,fc[0],fc[1],9,0);if(SEA<2)sunfl(.62,.08,.94,.54,6);for(let i=0;i<6;i++){const a=.08+i*.15+R()*.03;add(a+.59,poplar(a,.59,1+R()*.25))}if(R()>.5){const q=spotX([.3,.55,.1,.45],.115,.075,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,1,'#d8cbb0'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.frplaine));PL.push([u+.06,v+.06,.13])}path('#cbb27e')}},
fralpes:{snow:1,g:['#5fa04e','#4f9446','#8f7a40','#f1f5f8'],side:['#6a5a48','#564838'],sky:['#6fa8d8','#dcebf6'],
 f(b){BK+=backdrop('#7a92a8','#64809a',96,40,true);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}edge(9,(u,v)=>R()>.2?spruce(u,v,1+R()*.35):deciduous(u,v,.9),.06);if(R()>.45){const q=spotX([.55,.9,.55,.9],.115*.95,.075*.95,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,.95,'#efe9dc'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.14,house(u,v,.14,15,HS.fralpes));PL.push([u+.06,v+.06,.14])}path(SEA==3?'#d6dde2':'#8a6a48')}},
frcity:{snow:1,g:['#6fa65a','#5f9a50','#9a9452','#e9eef2'],side:['#8a8478','#736e64'],sky:['#92aebf','#e0e6ea'],
 f(b){REGS.sehir.f(b)}},
gbcoast:{snow:1,g:['#64a454','#6fa652','#8a9650','#e2eaee'],side:['#e2ded2','#c6c2b6'],sky:['#8fb0c8','#d8e4ea'],
 f(b){water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,SEA==3?'#d5d6d0':'#e2d3a6');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}if(R()>.4){const q=spotX([.36,.6,.08,.9],.08,.08,0);if(q){const[u,v]=q;add(u+v+.1,lighthouse(u,v,1,'#c8463c'))}}for(let i=0;i<3;i++){const u=.1+R()*.4,v=.62+R()*.3;add(u+v,sheep(u,v,.9))}edge(4,(u,v)=>bush(u,v,1.2,'#4f8a48'),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.12,house(u,v,.12,13,HS.gbcoast));PL.push([u+.06,v+.06,.12])}path(SEA==3?'#d2d6da':'#cbbd98')}},
gbgreen:{snow:1,g:['#5fab4c','#55a046','#86984a','#e4ecee'],side:['#7a5c3e','#644a32'],sky:['#94b6cc','#dbe7ec'],
 f(b){BK+=backdrop('#6fa65e','#5f9650',22,14,SEA==3);for(let i=0;i<9;i++){const t=.06+i*.108;add(t+.6,bush(t,.6,1.1,SEA==3?'#8fa39a':'#3f7f3c'));if(i<5)add(.6+.06+i*.11,bush(.6,.06+i*.11,1.1,SEA==3?'#8fa39a':'#3f7f3c'))}for(let i=0;i<4;i++){const u=.1+R()*.8,v=.68+R()*.24;add(u+v,sheep(u,v,1))}edge(4,(u,v)=>deciduous(u,v,1.05),.06);if(R()>.45){const q=spotX([.68,.9,.12,.42],.115,.075,0);if(q){const[u,v]=q;add(u+v+.1,church(u,v,1,'#b9b2a2'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.gbgreen));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#a98c62')}},
gbmoor:{snow:1,g:['#7f9a56','#8f7f8c','#9a7a62','#e2e8ec'],side:['#6e6250','#584e40'],sky:['#93a9b8','#d2dce2'],
 f(b){BK+=backdrop('#8a7f8c','#776c7a',34,20,SEA==3);if(!UUMIN)stoneWall([.04,.04],[.04,.78]);stoneWall([.06,.6],[.94,.6]);for(let i=0;i<14;i++){const u=.08+R()*.84,v=.66+R()*.28;add(u+v,bush(u,v,.55,SEA==3?'#c9d0d4':SEA==1?'#9a6aa8':'#7a6a52'))}for(let i=0;i<3;i++){const u=.62+R()*.3,v=.1+R()*.4;add(u+v,sheep(u,v,1))}edge(3,(u,v)=>R()>.5?deciduous(u,v,.85):pine(u,v,.9),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,13,HS.gbmoor));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#c9d3da':'#9a8468')}},
gbhigh:{snow:1,g:['#5f9450','#6a8f4e','#93764a','#e6edf0'],side:['#5f5a50','#4c4840'],sky:['#7f9db2','#c8d6de'],
 f(b){BK+=backdrop('#5f7f6a','#4c6c5a',74,36,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}const lu=.74,lv=.3,a1=[],a2=[];for(let i=0;i<14;i++){const a=i/14*6.283,rr=.15+.03*Math.sin(a*3+R()*2);a1.push(P(lu+Math.cos(a)*rr,lv+Math.sin(a)*rr*1.3));a2.push(P(lu+Math.cos(a)*rr*.7,lv+Math.sin(a)*rr*.9))}F+=poly(a1,SEA==3?'#b9ccd8':'#3f6a88')+poly(a2,SEA==3?'#cfdde6':'#527f9e');PL.push([lu,lv,.2]);edge(7,(u,v)=>R()>.35?pine(u,v,1+R()*.25):spruce(u,v,1),.06);for(let i=0;i<3;i++){const u=.1+R()*.8,v=.7+R()*.22;add(u+v,R()>.5?sheep(u,v,1):rock(u,v,1))}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.12,house(u,v,.12,12,HS.gbhigh));PL.push([u+.06,v+.06,.12])}path(SEA==3?'#d2d8dc':'#8a7a5e')}},
gbcity:{snow:1,g:['#66a456','#5a984c','#8e944e','#e4eaee'],side:['#8a7a70','#73655c'],sky:['#8ea6b6','#d8e0e6'],
 f(b){REGS.sehir.f(b)}},
rucentral:{snow:1,g:['#6cab54','#62a04c','#b39a48','#f0f4f8'],side:['#7a5c40','#634a32'],sky:['#92bbdc','#e2ecf2'],
 f(b){BK+=backdrop('#6a9a5a','#5a8a4c',22,14,SEA==3);edge(8,(u,v)=>R()>.25?birch(u,v,1+R()*.2):spruce(u,v,.95),.06);if(R()>.4){const q=spotX([.55,.9,.55,.9],.14*1.2,.14*1.2,0);if(q){const[u,v]=q;add(u+v+.1,domes(u,v,1.2,'#3f6fb0'))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,13,HS.rucentral));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#cfd8df':'#a08258')}},
rutaiga:{snow:1,g:['#548f48','#4a8640','#8a8040','#eef3f7'],side:['#5f4a36','#4c3a2a'],sky:['#86a8c0','#d2e0e8'],
 f(b){BK+=backdrop('#3f6a4a','#32583c',48,30,SEA==3);for(let i=0;i<3;i++){const dx=-90+i*90+(R()-.5)*30;BK+=el(X0+dx,Y0+Math.abs(dx)/2-6,54,6,'#ffffff',.3)}edge(12,(u,v)=>R()>.25?spruce(u,v,1.05+R()*.35):birch(u,v,1),.055);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.rutaiga));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#cfd8df':'#7f6244')}},
rusouth:{snow:1,g:['#98b858','#d2b454','#ae965a','#eef3f7'],side:['#4f4234','#3f3529'],sky:['#86c0ea','#ecf4f8'],
 f(b){const fc=[['#a3c765','#7fa84c'],['#e4c352','#c4a03a'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];fieldRows(.06,.62,.94,.96,fc[0],fc[1],9,0);sunfl(.62,.08,.94,.56,7);for(let i=0;i<5;i++){const a=.1+i*.18+R()*.03;add(a+.6,poplar(a,.6,1.05))}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.rusouth));PL.push([u+.06,v+.06,.13])}if(SEA==1||SEA==2)for(let i=0;i<3;i++){const u=.1+R()*.8,v=.7+R()*.22;add(u+v,bale(u,v,1))}path('#c4a874')}},
rucauc:{snow:1,g:['#6a9e50','#7f9a4c','#97803f','#eef3f7'],side:['#70604c','#5a4c3c'],sky:['#78acd6','#dae8f2'],
 f(b){BK+=backdrop('#7d8ea2','#68798e',92,44,true);edge(6,(u,v)=>R()>.5?pine(u,v,1):deciduous(u,v,.95),.06);for(let i=0;i<4;i++){const u=.1+R()*.8,v=.66+R()*.26;add(u+v,R()>.5?sheep(u,v,1):rock(u,v,1.1))}if(R()>.45){const q=spotX([.55,.9,.55,.9],.09,.09,0);if(q){const[u,v]=q;add(u+v+.09,box(u,v,.075,.075,34,'#b0a590','#8c8270','#c2b8a4')+box(u-.008,v-.008,.091,.091,5,'#a09580','#7e7564','#b2a894',34))}}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.rucauc));PL.push([u+.06,v+.06,.13])}path(SEA==3?'#d2d8dc':'#94805e')}},
ruarctic:{snow:1,g:['#8f9a6a','#8a9a66','#a08a58','#f2f6fa'],side:['#8fa2b2','#768a9a'],sky:['#8cb0cc','#e2edf4'],
 f(b){BK+=backdrop('#a2b4c4','#8da0b2',40,24,true);if(SEA!=1)for(let i=0;i<6;i++){const u=.1+R()*.8,v=.1+R()*.8;F+=el(P(u,v)[0],P(u,v)[1],14+R()*10,6+R()*4,'#f4f8fb',.75)}edge(4,(u,v)=>spruce(u,v,.6+R()*.2),.05);for(let i=0;i<4;i++){const u=.1+R()*.8,v=.62+R()*.3;add(u+v,rock(u,v,.9))}if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,12,HS.ruarctic));PL.push([u+.06,v+.06,.13])}path(SEA==1?'#9c8c70':'#dde5ea')}},
rucoast:{snow:0,g:['#74aa56','#8aac56','#a09a52','#a8b890'],side:['#a08262','#86694c'],sky:['#78b4de','#d8eaf4'],
 f(b){BK+=backdrop('#6a8f72','#587d62',44,26,false);water(.78);if(!NOSEA){F+=flat(.66,.04,.78,.96,SEA==3?'#d6d2c4':'#e2d2a4');for(let i=0;i<2;i++){const v=.2+i*.45+R()*.1;add(1.72+v,sail(.88,v,1))}}for(let i=0;i<4;i++){const v=.08+i*.24+R()*.05;add(.58+v,cypress(.58,v,1.05))}edge(5,(u,v)=>R()>.4?pine(u,v,1):deciduous(u,v,.9),.06);if(!b&&DECOH){const[u,v]=[.12,.1];add(u+v+.13,house(u,v,.13,14,HS.rucoast));PL.push([u+.06,v+.06,.13])}path('#dccba0')}},
rucity:{snow:1,g:['#6fa65a','#5f9a50','#9a9452','#e9eef2'],side:['#8a8478','#736e64'],sky:['#8eaac2','#dde6ee'],
 f(b){REGS.sehir.f(b);if(R()>.4){const q=spotX([.1,.45,.5,.85],.14*1.3,.14*1.3,0);if(q){const[u,v]=q;add(u+v+.1,domes(u,v,1.3,'#d9b24a'))}}}},
prestij:{snow:0,g:['#5fae5f','#4f9f55','#7f9a52','#5a8a58'],side:['#a8865a','#8c6c45'],sky:['#6fa8d6','#cfe6f4'],
 f(b){water(.8);if(!NOSEA){F+=flat(.62,.42,.8,.58,'#c9c2b0');for(let i=0;i<4;i++)F+=ln(P(.62,.43+i*.04),P(.8,.43+i*.04),'#a39b88',.8);add(1.75,boat(.9,.5,1,1))}
  const pu=.1,pv=.62;if(DECOH||b){F+=flat(pu-.02,pv-.02,pu+.2,pv+.16,'#e9e6de')+flat(pu,pv,pu+.18,pv+.14,NIGHT?'!#2f8fc4':'#4fc0e8')+flat(pu+.01,pv+.01,pu+.08,pv+.13,'#ffffff',.18);PL.push([pu+.09,pv+.07,.14])}
  for(let i=0;i<4;i++){const v=.06+i*.1,pu=NOSEA?.86:.74;add(pu+v,palm(pu,v,.9+R()*.2))}edge(4,(u,v)=>bush(u,v,1,'#3f8f4a'),.05);
  for(let i=0;i<4;i++)add(.5+i*.08+.98,lamp(.08+i*.18,.97));if(!b&&DECOH){const[u,v]=[.18,.12];add(u+v+.16,house(u,v,.16,16,HS.prestij))}path('#e9e6de')}}};

/* 22.12: selvi, deniz feneri, koyun, lavanta tarlası, bağ şatosu */
function cypress(u,v,s){const[x,y]=P(u,v,0),sn=SEA==3&&REG.snow;return shadow(u,v,4.5*s)+rc(x-1*s,y-4*s,2*s,4*s,'#5f4a36')+'<path d="M'+x.toFixed(1)+' '+(y-34*s).toFixed(1)+' Q'+(x+6.4*s).toFixed(1)+' '+(y-14*s).toFixed(1)+' '+(x+2.6*s).toFixed(1)+' '+(y-3*s).toFixed(1)+' L'+(x-2.6*s).toFixed(1)+' '+(y-3*s).toFixed(1)+' Q'+(x-6.4*s).toFixed(1)+' '+(y-14*s).toFixed(1)+' '+x.toFixed(1)+' '+(y-34*s).toFixed(1)+' Z" fill="'+C('#2f5a3c')+'"/>'+el(x+1.4*s,y-16*s,1.6*s,8*s,'#457a52',.7)+(sn?el(x,y-31*s,1.6*s,2*s,SNOW):'')}
function lighthouse(u,v,s,c){const[x,y]=P(u,v,0),w=z=>(6.4-z*.055)*s;let o=shadow(u,v,8*s)+el(x,y,8*s,3.4*s,'#b8b0a0');for(let i=0;i<5;i++){const a=i*9,b=a+9;o+=poly([[x-w(a),y-a*s],[x+w(a),y-a*s],[x+w(b),y-b*s],[x-w(b),y-b*s]],i%2?c:'#f6f4ee')+poly([[x+w(a)*.3,y-a*s],[x+w(a),y-a*s],[x+w(b),y-b*s],[x+w(b)*.3,y-b*s]],'#000000',.14)}
 return o+rc(x-5.4*s,y-47*s,10.8*s,2*s,'#4a5058')+rc(x-3*s,y-53*s,6*s,6*s,ONL()?'!#ffe7a8':'#cfe2ee')+poly([[x-4.2*s,y-53*s],[x+4.2*s,y-53*s],[x,y-58*s]],c)+(ONL()?poly([[x+3*s,y-50*s],[x+46*s,y-60*s],[x+46*s,y-42*s]],'!#ffe7a8',.18):'')}
function sheep(u,v,s){const[x,y]=P(u,v,0);return el(x+1,y+.6,5*s,1.6*s,'#000000',.18)+rc(x-2.6*s,y-2.4*s,.9*s,2.6*s,'#3a3530')+rc(x+1.8*s,y-2.4*s,.9*s,2.6*s,'#3a3530')+el(x,y-4*s,4.4*s,2.7*s,'#f4f1e8')+el(x-1*s,y-5*s,2.6*s,1.5*s,'#ffffff')+el(x+4.2*s,y-5*s,1.5*s,1.3*s,'#3a3530')}
function lavender(u0,v0,u1,v1,n){F+=flat(u0,v0,u1,v1,'#a89668');const c=[['#8fa25a','#a8b56c'],['#7f5fb8','#a98ad8'],['#8a8a5e','#a3a274'],['#8a927a','#a3aa92']][SEA];for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n;F+=ln(P(u,v0+.01),P(u,v1-.01),c[0],4.6,1)+ln(P(u-.006,v0+.01),P(u-.006,v1-.01),c[1],1.7,.9)}}
function chateau(u,v,s){const d=.15*s,h=16*s,w=['#efe4c8','#cdc2a4','#f6eed8'];let o=shadow(u+d/2,v+d/3,d*150)+box(u,v,d,d*.62,h,w[0],w[1],'#5a606c');for(let i=0;i<4;i++){const a=u+d*(.14+i*.2);o+=poly([P(a,v+d*.62,5*s),P(a+d*.1,v+d*.62,5*s),P(a+d*.1,v+d*.62,11*s),P(a,v+d*.62,11*s)],ONW(.5)?'!#ffe08a':'#6d8aa3')}
 const T=(a,b)=>{const[x,y]=P(a,b,0);return rc(x-4.4*s,y-25*s,8.8*s,25*s,w[0])+rc(x+.8*s,y-25*s,3.6*s,25*s,w[1])+el(x,y,4.4*s,1.8*s,w[1])+poly([[x-5.4*s,y-25*s],[x+5.4*s,y-25*s],[x,y-39*s]],'#565c68')+poly([[x,y-25*s],[x+5.4*s,y-25*s],[x,y-39*s]],'#454a54')};return o+T(u,v+d*.62)+T(u+d,v+d*.62)}
/* Ukrayna (20.12): huş, ayçiçeği tarlası, soğan kubbeli kilise */
function birch(u,v,s){const[x,y]=P(u,v,0),L=leaf('de');let o=shadow(u,v,6*s)+trunk(x,y,s,16,'#eeebe3')+rc(x-1.4*s,y-9*s,2.8*s,1.1*s,'#3a3530')+rc(x-1.4*s,y-13.5*s,2.8*s,.9*s,'#3a3530');
 if(!L){o+=ln([x,y-14*s],[x-5*s,y-24*s],'#d9d4c8',1*s)+ln([x,y-15*s],[x+4*s,y-25*s],'#d9d4c8',1*s);if(REG.snow)o+=el(x-4*s,y-23*s,2.4*s,1*s,SNOW);return o}
 return o+el(x,y-21*s,7*s,9*s,sh(L[0],1.1))+el(x+2.2*s,y-24*s,4.5*s,5*s,sh(L[1],1.14))+el(x-2*s,y-17*s,4*s,3*s,sh(L[0],.9))}
function sunfl(u0,v0,u1,v1,n){const sn=SEA==3&&REG.snow;F+=flat(u0,v0,u1,v1,sn?SNOW:SEA==2?'#8a7a45':'#6f9a45');if(sn)return;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=u0+(u1-u0)*(i+.5)/n,v=v0+(v1-v0)*(j+.5)/n,[x,y]=P(u,v,0);
  F+=SEA==1?el(x,y-2.4,2,1.25,'#f2c230')+el(x,y-2.4,.85,.55,'#5a3a1a'):SEA==2?el(x,y-1.6,1.4,.9,'#5a4628'):el(x,y-1.5,1.6,1,'#8fbf5a')}}
function domes(u,v,s,dc){const d=.085*s,hb=15*s,X=(x,y,h)=>ln([x,y-h],[x,y-h-4.5*s],'#e0b84a',.8*s,1)+ln([x-1.8*s,y-h-3*s],[x+1.8*s,y-h-3*s],'#e0b84a',.7*s,1);
 let o=shadow(u+d*.8,v+d*.8,d*180)+box(u,v,d*1.6,d*1.6,hb,'#f4efe2','#d9d2c0','#ece6d6');
 const du=d*.62,u0=u+d*.49,v0=v+d*.49,hd=8*s;o+=box(u0,v0,du,du,hd,'#efe9da','#d6cfbd','#e6dfcf',hb);
 let[x,y]=P(u0+du/2,v0+du/2,hb+hd);o+=el(x,y-4*s,5.6*s,6.2*s,dc)+el(x-1.9*s,y-5.8*s,1.7*s,2.5*s,sh(dc,1.35))+poly([[x-2.1*s,y-8.8*s],[x+2.1*s,y-8.8*s],[x,y-13.6*s]],dc)+X(x,y,13.6*s);
 const fu=u+d*1.08,fv=v+d*1.08,fd=d*.42,hf=5*s;o+=box(fu,fv,fd,fd,hf,'#efe9da','#d6cfbd','#e6dfcf',hb);[x,y]=P(fu+fd/2,fv+fd/2,hb+hf);
 o+=el(x,y-2.6*s,2.8*s,3.2*s,dc)+el(x-1*s,y-3.4*s,.9*s,1.3*s,sh(dc,1.35))+X(x,y,5.6*s);
 const[ax,ay]=P(u+d*.8,v+d*1.6,0);o+=rc(ax-1.6*s,ay-6*s,3.2*s,6*s,'#5a4632')+el(ax,ay-6*s,1.6*s,1.2*s,'#5a4632');
 return o}
function tower(u,v,d,h,pal){let s=shadow(u+d/2,v+d/2,d*130)+box(u,v,d,d,h,pal[0],pal[1],pal[2]);const rows=Math.floor((h-6)/7);
 for(let i=0;i<rows;i++)for(let j=0;j<3;j++){const a0=(j+.2)/3,a1=(j+.75)/3,z0=4+i*7,z1=z0+4,on=ONW(.4);
  s+=poly([P(u+a0*d,v+d,z0),P(u+a1*d,v+d,z0),P(u+a1*d,v+d,z1),P(u+a0*d,v+d,z1)],on?'!#ffe08a':'#9fc2e0')+poly([P(u+d,v+a0*d,z0),P(u+d,v+a1*d,z0),P(u+d,v+a1*d,z1),P(u+d,v+a0*d,z1)],on?'!#e8c46a':'#6f97bd')}
 return s+poly([P(u+d*.3,v+d*.3,h),P(u+d*.7,v+d*.3,h),P(u+d*.7,v+d*.7,h),P(u+d*.3,v+d*.7,h)],SEA==3&&REG.snow?SNOW:'#8d99a8')}

/* ---------- oyuncu binası (tip + tasarım + aşama) ---------- */
let FH=9,BU=.32,BV=.32,BDu=.36,BDv=.36;
const FL=(a,z)=>P(BU+a*BDu,BV+BDv,z),FR=(a,z)=>P(BU+BDu,BV+a*BDv,z);
const qL=(a0,a1,z0,z1,f,o)=>poly([FL(a0,z0),FL(a1,z0),FL(a1,z1),FL(a0,z1)],f,o),qR=(a0,a1,z0,z1,f,o)=>poly([FR(a0,z0),FR(a1,z0),FR(a1,z1),FR(a0,z1)],f,o);
const top=(z,f,o,i)=>{i=i||0;return poly([P(BU+i,BV+i,z),P(BU+BDu-i,BV+i,z),P(BU+BDu-i,BV+BDv-i,z),P(BU+i,BV+BDv-i,z)],f,o)};
function fp(u,v,du,dv,fh){BU=u;BV=v;BDu=du;BDv=dv;FH=fh||9}
const PAL=[{w:['#efe3cf','#cfc0a6'],r:['#b5523a','#8f3f2c']},{w:['#c9d6e2','#9fb0c2'],r:['#4d6178','#3b4c60']},{w:['#d9906b','#b3714f'],r:['#6b4a3a','#553a2d']},{w:['#cfd8b5','#a9b48f'],r:['#59705a','#455a47']}];
/* oyundaki tasarım paleti (DPAL): duvar, çatı, vurgu */
const DP={sicak:['#e0c19a','#b5523a','#8a5a3a'],bm:['#f6f4ee','#3f7fbf','#2f6db0'],ant:['#4f5964','#2c333b','#e8b04a'],pastel:['#f1d5c0','#a8553f','#7fae98'],krem:['#ebdfc6','#8a6a52','#9a7b5a'],yesil:['#c5d4bb','#3f6148','#2f4f3a'],gri:['#b6bec6','#69737e','#3d4a57'],bordo:['#b0604b','#4f332c','#d9b26a'],ceviz:['#a8774e','#5a392a','#38281e'],bal:['#dbbf8e','#a78a5a','#6b4a2f'],bazalt:['#4b4e56','#2e3036','#c9a46a'],mt:['#f0d77a','#b5523a','#6a8a5a'],zsolnay:['#f1ead8','#2f8f6f','#d9a640'],panel:['#d8d6cf','#7a7f86','#c94f3d']};
function palOf(b){const d=b&&DP[b.co],i=(b&&b.pi)||0;if(d)return{w:[d[0],sh(d[0],.82)],r:[d[1],sh(d[1],.8)],a:d[2]};return{w:PAL[i].w,r:PAL[i].r,a:['#e0604a','#2fa37f','#3b82c4','#f2a33a'][i]}}
const L2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],BIL=(q,u,t)=>L2(L2(q[0],q[1],u),L2(q[3],q[2],u),t);
const XE=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TX=(x,y,fs,f,t,tr)=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+fs.toFixed(1)+'" fill="'+C(f)+'" text-anchor="middle" font-weight="800" font-family="system-ui,sans-serif"'+(tr?' transform="'+tr+'"':'')+'>'+XE(t)+'</text>';
/* çatıdaki donanım: güneş paneli (eğik çatıda yüzeye), akıllı ev anteni */
function solarOn(q){let s='';for(let i=0;i<3;i++){const u0=.1+i*.28,u1=u0+.22;s+=poly([BIL(q,u0,.18),BIL(q,u1,.18),BIL(q,u1,.62),BIL(q,u0,.62)],'#23406a')+ln(BIL(q,u0,.4),BIL(q,u1,.4),'#7fa6d6',.4,.6)}return s}
function roofEx(b,h,flatTop){const E=b.ex||[];let s='';
 if(flatTop&&E.indexOf('solar')>=0)for(let j=0;j<2;j++)for(let i=0;i<3;i++){const u0=BU+BDu*(.1+i*.28),u1=u0+BDu*.22,v0=BV+BDv*(.6+j*.18),v1=v0+BDv*.13;s+=poly([P(u0,v0,h+.6),P(u1,v0,h+.6),P(u1,v1,h+2.6),P(u0,v1,h+2.6)],'#23406a')+ln(P(u0,v0,h+1.6),P(u1,v0,h+1.6),'#7fa6d6',.4,.55)}
 if(E.indexOf('smart')>=0){const a=P(BU+BDu*.82,BV+BDv*.2,h);s+=ln(a,[a[0],a[1]-11],'#9aa3ac',1)+el(a[0]+3,a[1]-6,2.4,1.3,'#dde1e4')+el(a[0],a[1]-11.5,1.3,1.3,ONL()?'!#4ad3ff':'#2b9fd0')}
 return s}
function wins(n,open,cols,z0b){cols=cols||3;z0b=z0b||0;let s='';const wh=Math.min(4.5,FH*.5);for(let i=0;i<n;i++){const z0=z0b+i*FH+FH*.33,z1=z0+wh;for(let j=0;j<cols;j++){const a0=(j+.2)/cols,a1=(j+.78)/cols;
 if(i==0&&z0b==0&&j==Math.floor(cols/2)&&!open){s+=qL(a0,a1,0,Math.min(7,FH*.8),'#5b3b24')+qR(a0,a1,z0,z1,ONW(.5)?'!#e0b85c':'#7aa3c7');continue}
 const lit=ONW(.42);s+=qL(a0,a1,z0,z1,open?'#2a3038':lit?'!#ffd77a':'#a9cbe6')+qR(a0,a1,z0,z1,open?'#23282e':ONW(.42)?'!#e0b85c':'#7aa3c7')+(open?'':qL(a0,a1,z0-.6,z0,'#ffffff',.5))}}return s}
function faceCol(b){const pa=palOf(b).w,fc=b.fc||'paint';return fc=='paint'?pa:fc=='brick'?['#a95a43','#8c4936']:fc=='stone'?['#d2c5a6','#aa9c7d']:fc=='glass'?['#5f93c0','#497ba6']:['#b98a5a','#98693f']}
function walls(b,n,z0,cols){z0=z0||0;const h=n*FH,fc=b.fc||'paint',c=faceCol(b);let s=qL(0,1,z0,z0+h,c[0])+qR(0,1,z0,z0+h,c[1]);
 const row=(z,col,w,o)=>ln(FL(0,z),FL(1,z),col,w,o)+ln(FR(0,z),FR(1,z),col,w,o);
 if(fc=='brick')for(let z=z0+3;z<z0+h;z+=3.6)s+=row(z,'#6e3626',.4,.55);
 if(fc=='stone'){for(let z=z0+4.5;z<z0+h;z+=4.5)s+=row(z,'#7a6e55',.5,.45);if(!z0)s+=qL(0,1,0,4,'#8d8068')+qR(0,1,0,4,'#7a6e58')}
 if(fc=='wood')for(let a=.07;a<1;a+=.07)s+=ln(FL(a,z0),FL(a,z0+h),'#6b4528',.4,.4)+ln(FR(a,z0),FR(a,z0+h),'#6b4528',.4,.4);
 if(fc=='paint')for(let i=1;i<n;i++)s+=row(z0+i*FH,'#000000',.5,.15);
 if(fc=='glass'){for(let i=1;i<n;i++)s+=row(z0+i*FH,'#ffffff',.5,.3);[.25,.5,.75].forEach(a=>{s+=ln(FL(a,z0),FL(a,z0+h),'#ffffff',.5,.3)+ln(FR(a,z0),FR(a,z0+h),'#ffffff',.5,.3)});
  s+=poly([FL(.08,z0+h*.1),FL(.3,z0+h*.1),FL(.62,z0+h*.92),FL(.4,z0+h*.92)],'#ffffff',.14);if(NIGHT)for(let i=0;i<n;i++)for(let j=0;j<4;j++)if(R()<.32)s+=qL(j/4+.03,(j+1)/4-.03,z0+i*FH+FH*.17,z0+i*FH+FH*.83,'!#ffe08a',.8)}
 else s+=b.win&&WX[b.win]?WX[b.win](b,n,cols||3,z0):wins(n,false,cols,z0);
 return s}
function roof(b,h){const pa=palOf(b).r,sn=SNOWY(),A=P(BU,BV,h),B=P(BU+BDu,BV,h),Cc=P(BU+BDu,BV+BDv,h),D=P(BU,BV+BDv,h);let s='';const rf=b.rf||'flat';
 if(rf=='flat'||rf=='pent'){s+=top(h,sn?SNOW:'#6f7a82')+qL(0,1,h,h+2,'#aab3b8')+qR(0,1,h,h+2,'#8b949a');const k=Math.min(BDu,BDv);s+=box(BU+k*.15,BV+k*.15,k*.22,k*.22,5,'#c6ccd0','#a2a9ae',sn?SNOW:'#dde1e4',h)+box(BU+k*.55,BV+k*.4,k*.18,k*.18,4,'#c6ccd0','#a2a9ae',sn?SNOW:'#dde1e4',h);
  if(rf=='pent'){const lt=ONL();s+=box(BU+BDu*.2,BV+BDv*.2,BDu*.56,BDv*.56,7,lt?'!#ffe7a8':'#8fbde0',lt?'!#e8c46a':'#6a9cc6',sn?SNOW:'#8d959c',h+2)+ln(P(BU,BV+BDv,h+5),P(BU+BDu,BV+BDv,h+5),'#ffffff',.6,.7)+ln(P(BU+BDu,BV,h+5),P(BU+BDu,BV+BDv,h+5),'#ffffff',.6,.7)}
  s+=roofEx(b,h,rf=='flat')}
 else if(rf=='gable'){const m=BV+BDv/2,rh=Math.min(BDv,BDu)*42,R1=P(BU,m,h+rh),R2=P(BU+BDu,m,h+rh);s+=poly([D,Cc,R2,R1],sn?SNOW:pa[0])+poly([B,Cc,R2],faceCol(b)[1]);
  if(!sn)for(let k=1;k<5;k++){const t=k/5,p=[D[0]+(R1[0]-D[0])*t,D[1]+(R1[1]-D[1])*t],q=[Cc[0]+(R2[0]-Cc[0])*t,Cc[1]+(R2[1]-Cc[1])*t];s+=ln(p,q,pa[1],.7,.6)}s+=ln(R1,R2,sn?'#cfd8df':pa[1],1.2,.9);if((b.ex||[]).indexOf('solar')>=0)s+=solarOn([D,Cc,R2,R1]);s+=roofEx({ex:(b.ex||[]).filter(x=>x=='smart')},h+rh*.6)}
 else if(rf=='hip'){const Ap=P(BU+BDu/2,BV+BDv/2,h+Math.min(BDu,BDv)*44),o=.02,Dd=P(BU-o,BV+BDv+o,h),Cd=P(BU+BDu+o,BV+BDv+o,h),Bb=P(BU+BDu+o,BV-o,h);s+=poly([Dd,Cd,Ap],sn?SNOW:pa[0])+poly([Cd,Bb,Ap],sn?'#d7e0e7':pa[1]);if((b.ex||[]).indexOf('solar')>=0)s+=solarOn([L2(Dd,Ap,.12),L2(Cd,Ap,.12),L2(Cd,Ap,.6),L2(Dd,Ap,.6)])}
 else{s+=top(h,'#6a7b70')+top(h,sn?SNOW:SEA==2?'#9a8a48':'#5f9a55',null,.03)+qL(0,1,h,h+2,'#aab3b8')+qR(0,1,h,h+2,'#8b949a');
  if(!sn)[[.3,.5],[.55,.35],[.5,.65]].forEach(q=>{const p=P(BU+q[0]*BDu,BV+q[1]*BDv,h+3);s+=el(p[0],p[1],6,5,'#3f8a48')+el(p[0]+2,p[1]-1.5,3.4,3,'#62b060')})}
 return s}
function frame(n,z0){z0=z0||0;const h=n*FH;let s='';for(let i=1;i<=n;i++){const z=z0+i*FH;s+=top(z,'#8a9096',.35)+ln(FL(0,z),FL(1,z),'#5d646a',1.3,.9)+ln(FR(0,z),FR(1,z),'#5d646a',1.3,.9)}
 [0,.5,1].forEach(a=>{s+=ln(FL(a,z0),FL(a,z0+h),'#6b7278',1.5,.95)});[0,.5].forEach(a=>{s+=ln(FR(a,z0),FR(a,z0+h),'#6b7278',1.5,.95)});return s}
function scaf(n,z0){z0=z0||0;const h=n*FH,st=Math.max(1,Math.round(9/FH));let s='';for(let i=0;i<=n;i+=st)s+=ln(FL(0,z0+i*FH),FL(1,z0+i*FH),'#ff9a3c',.8,.8)+ln(FR(0,z0+i*FH),FR(1,z0+i*FH),'#ff9a3c',.8,.8);
 for(let a=0;a<=1.01;a+=.25)s+=ln(FL(a,z0),FL(a,z0+h),'#ff9a3c',.8,.8)+ln(FR(a,z0),FR(a,z0+h),'#ff9a3c',.8,.8);return s}
function crane(hh){hh=Math.min(hh,178);const[x,y]=P(.2,.2,0),t=y-hh;let s=rc(x-2,t,4,hh,'#f2b632');for(let k=t+4;k<y-2;k+=6)s+='<path d="M'+(x-2)+' '+k+' L'+(x+2)+' '+(k+6)+'" stroke="'+C('#b07d12')+'" stroke-width=".7"/>';
 const hx=x-36,cb=ANIM?'<animate attributeName="y2" values="'+(t+16)+';'+(t+46)+';'+(t+16)+'" dur="9s" repeatCount="indefinite"/>':'';
 const hook='<g>'+(ANIM?'<animateTransform attributeName="transform" type="translate" values="0 -6;0 24;0 -6" dur="9s" repeatCount="indefinite"/>':'')+rc(hx-3,t+22,6,4,'#ff9a3c')+rc(hx-5,t+26,10,6,'#b5653e')+rc(hx-5,t+26,10,1.6,'#d08a5e')+'</g>';
 let J=rc(x-52,t-3,82,3,'#f2b632')+rc(x+8,t-1,10,6,'#666e78')+'<path d="M'+x+' '+(t-3)+' L'+x+' '+(t-12)+' L'+(x-48)+' '+(t-3)+' M'+x+' '+(t-12)+' L'+(x+16)+' '+(t-3)+'" stroke="'+C('#f2b632')+'" stroke-width=".9" fill="none"/>'
  +'<line x1="'+hx+'" y1="'+t+'" x2="'+hx+'" y2="'+(t+22)+'" stroke="'+C('#30363c')+'" stroke-width=".8">'+cb+'</line>'+hook;
 if(ANIM){const cs=[1,.707,.02,-.707,-1,-.707,.02,.707,1].map(v=>v+' 1').join(';'),dy=[0,3,4.5,3,0,-3,-4.5,-3,0].map(v=>'0 '+v).join(';');
  s+='<g><animateTransform attributeName="transform" type="translate" values="'+dy+'" dur="30s" repeatCount="indefinite"/><g transform="translate('+x+' '+t+')"><g><animateTransform attributeName="transform" type="scale" values="'+cs+'" dur="30s" repeatCount="indefinite"/><g transform="translate('+(-x)+' '+(-t)+')">'+J+'</g></g></g></g>'}
 else s+=J;
 return s+(NIGHT?el(x,t-4,1.6,1.6,'!#ff4a3a'):'')}
/* toz: kazıda ve kaba inşaatta yükselen kabarcıklar */
function dust(ph){if(!ANIM)return'';const c=P(BU+BDu*.5,BV+BDv*.55,0),col=ph==0?'#b79b7a':'#d8d2c6',q=rng(hash('dust'+BU+'.'+BV+'.'+ph)),n=ph==0?5:3;let s='';
 for(let i=0;i<n;i++){const x=c[0]+(i-(n-1)/2)*8+(q()-.5)*5,y=c[1]+(q()-.5)*4,dur=(2.4+q()*1.4).toFixed(1),b=(i*.65).toFixed(2);
  s+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="2" ry="1.4" fill="'+C(col)+'" fill-opacity="0"><animate attributeName="cy" values="'+y.toFixed(1)+';'+(y-20).toFixed(1)+'" dur="'+dur+'s" begin="'+b+'s" repeatCount="indefinite"/><animate attributeName="rx" values="2;9" dur="'+dur+'s" begin="'+b+'s" repeatCount="indefinite"/><animate attributeName="ry" values="1.4;5.5" dur="'+dur+'s" begin="'+b+'s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values="0;.5;0" keyTimes="0;.25;1" dur="'+dur+'s" begin="'+b+'s" repeatCount="indefinite"/></ellipse>'}
 return s}
/* kutlama: bina yeni bittiğinde konfeti + balon + parıltı (birkaç saniye, sonra kapanır) */
function party(){if(!ANIM)return'';const top=P(.5,.5,Math.min(TOPZ+4,200)),q=rng(hash('party'+top[0].toFixed(0)+top[1].toFixed(0))),cc=['#ff6b6b','#ffd166','#4ad3ff','#7ee081','#c58cff','#ff8ad1'];
 let s='<g pointer-events="none"><set attributeName="display" to="none" begin="7.5s" fill="freeze"/>';
 for(let i=0;i<24;i++){const x=top[0]+(q()-.5)*54,y0=top[1]-6-q()*10,dx=(q()-.5)*40,dur=(2+q()*1.2).toFixed(1),b=(q()*1.2).toFixed(1);
  s+='<g transform="translate('+x.toFixed(1)+' '+y0.toFixed(1)+')"><animateTransform attributeName="transform" type="translate" values="'+x.toFixed(1)+' '+y0.toFixed(1)+';'+(x+dx).toFixed(1)+' '+(y0+60+q()*30).toFixed(1)+'" dur="'+dur+'s" begin="'+b+'s" repeatCount="2"/><rect x="-1.7" y="-1" width="3.4" height="2" fill="'+cc[i%6]+'"><animateTransform attributeName="transform" type="rotate" values="0;360" dur=".7s" repeatCount="indefinite"/></rect></g>'}
 [[-18,0,'#ff6b6b','#ffd166'],[16,-6,'#4ad3ff','#ffffff'],[0,-14,'#c58cff','#ffd166']].forEach(([dx,dy,a,b2],i)=>{
  s+='<g><animateTransform attributeName="transform" type="translate" values="0 0;'+(dx*.6)+' -46" dur="5.6s" begin="'+(i*.5)+'s" repeatCount="1"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur="5.6s" begin="'+(i*.5)+'s" fill="freeze"/>'+balloon(top[0]+dx,top[1]+dy-2,.55,a,b2)+'</g>'});
 [[-26,10],[24,6],[0,-4]].forEach(([dx,dy],i)=>{s+='<g transform="translate('+(top[0]+dx).toFixed(1)+' '+(top[1]+dy).toFixed(1)+')"><g><animateTransform attributeName="transform" type="scale" values="0;1.2;0" dur="1.1s" begin="'+(i*.4)+'s" repeatCount="5"/><path d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4Z" fill="#fff3b0"/></g></g>'});
 return s+'</g>'}
function bshadow(){const c=P(BU+BDu/2,BV+BDv/2),lg=PH==1||PH==3,dx=PH==1?-22:PH==3?22:14;return el(c[0]+dx,c[1]+(lg?9:14),(BDu+BDv)*(lg?125:90),(BDu+BDv)*28,'#000000',lg?.27:.22)}
// inşaat aşamaları ortak: 0 kazı, 1 kaba, 2 ince
function stage(ph,n,z0){z0=z0||0;if(ph==0)return poly([P(BU-.02,BV-.02),P(BU+BDu+.02,BV-.02),P(BU+BDu+.02,BV+BDv+.02),P(BU-.02,BV+BDv+.02)],'#5b4633')+top(0,'#43342a',null,.03)+box(BU+BDu+.03,BV+BDv*.7,.07,.05,3,'#8a9096','#6b7278','#a3a9ae')+dust(0)+crane(70);
 const h=n*FH;if(ph==1)return frame(n,z0)+dust(1)+crane(z0+h+30);
 return qL(0,1,z0,z0+h,'#9aa1a6')+qR(0,1,z0,z0+h,'#7f868b')+wins(n,true,3,z0)+top(z0+h,'#7a8186')+scaf(n,z0)+crane(z0+h+30)}

/* ---------- stil ayrıntıları (oyunun tasarım stilleri: b.win pencere, b.bal balkon, b.f ekler) ---------- */
const GL=()=>ONW(.42)?'!#ffd77a':'#a9cbe6',GR=()=>ONW(.42)?'!#e0b85c':'#7aa3c7';
const WX={
 rect:(b,n,c,z0)=>wins(n,false,c,z0),rect2:(b,n,c,z0)=>wins(n,false,Math.max(4,c),z0),
 ribbon(b,n,c,z0){let s='';for(let i=0;i<n;i++){const z=z0+i*FH+FH*.3,z1=z+FH*.42;s+=qL(.04,.96,z,z1,GL())+qR(.04,.96,z,z1,GR())+qL(.04,.96,z1,z1+.6,'#ffffff',.45)}if(!z0)s+=qL(.42,.58,0,Math.min(7,FH*.8),'#3a3f46');return s},
 curtain(b,n,c,z0){let s='';for(let i=0;i<n;i++){const z=z0+i*FH+1,z1=z+FH-2;s+=qL(.03,.97,z,z1,GL(),.9)+qR(.03,.97,z,z1,GR(),.9)}return s},
 loft(b,n,c,z0){let s='';for(let i=0;i<n;i++){const z=z0+i*FH+FH*.18,z1=z+FH*.66;for(let j=0;j<2;j++){const a0=.1+j*.45,a1=a0+.34;s+=qL(a0,a1,z,z1,'#2f343a')+qL(a0+.02,a1-.02,z+.5,z1-.5,GL(),.85)+ln(FL((a0+a1)/2,z),FL((a0+a1)/2,z1),'#2f343a',.6)+ln(FL(a0,(z+z1)/2),FL(a1,(z+z1)/2),'#2f343a',.6);
   s+=qR(a0,a1,z,z1,'#2a2e33')+qR(a0+.02,a1-.02,z+.5,z1-.5,GR(),.85)+ln(FR((a0+a1)/2,z),FR((a0+a1)/2,z1),'#2a2e33',.6)}}return s},
 arch(b,n,c,z0){let s='';const wh=Math.min(4.8,FH*.55);for(let i=0;i<n;i++){const z=z0+i*FH+FH*.28,z1=z+wh;for(let j=0;j<c;j++){const a0=(j+.22)/c,a1=(j+.76)/c,am=(a0+a1)/2;
   s+=poly([FL(a0,z),FL(a1,z),FL(a1,z1),FL(am,z1+1.6),FL(a0,z1)],GL())+poly([FR(a0,z),FR(a1,z),FR(a1,z1),FR(am,z1+1.6),FR(a0,z1)],GR())}}return s},
 shut(b,n,c,z0){let s=wins(n,false,c,z0);const a=palOf(b).a,wh=Math.min(4.5,FH*.5);for(let i=0;i<n;i++){const z=z0+i*FH+FH*.33,z1=z+wh;for(let j=0;j<c;j++){const a0=(j+.2)/c,a1=(j+.78)/c,k=.06/c*3;
   if(i==0&&!z0&&j==Math.floor(c/2))continue;s+=qL(a0-k,a0,z,z1,a)+qL(a1,a1+k,z,z1,a)+qR(a0-k,a0,z,z1,sh(a,.85))+qR(a1,a1+k,z,z1,sh(a,.85))}}return s},
 bay(b,n,c,z0){let s=wins(n,false,c,z0);for(let i=1;i<n;i++){const z=z0+i*FH+1,z1=z+FH-2;s+=poly([FL(.3,z),FL(.7,z),P(BU+.7*BDu,BV+BDv+.035,z),P(BU+.3*BDu,BV+BDv+.035,z)],sh(faceCol(b)[0],.8))+poly([P(BU+.3*BDu,BV+BDv+.035,z),P(BU+.7*BDu,BV+BDv+.035,z),P(BU+.7*BDu,BV+BDv+.035,z1),P(BU+.3*BDu,BV+BDv+.035,z1)],faceCol(b)[0])
   +poly([P(BU+.36*BDu,BV+BDv+.035,z+1),P(BU+.64*BDu,BV+BDv+.035,z+1),P(BU+.64*BDu,BV+BDv+.035,z1-1),P(BU+.36*BDu,BV+BDv+.035,z1-1)],GL())+poly([P(BU+.3*BDu,BV+BDv+.035,z1),P(BU+.7*BDu,BV+BDv+.035,z1),FL(.7,z1),FL(.3,z1)],sh(faceCol(b)[0],1.1))}return s}};
function balc(b,n,z0){const t=b.bal;if(!t||t=='none')return '';let s='';const wc=t=='wood'?'#6b4528':'#ffffff';
 for(let i=1;i<n;i++){const z=z0+i*FH;
  if(t=='rail'||t=='wood'||t=='small'){const a0=t=='small'?.38:.12,a1=t=='small'?.62:.88;s+=qL(a0,a1,z,z+.8,'#d8d4cc')+qR(a0,a1,z,z+.8,'#bcb8b0')+ln(FL(a0,z+3),FL(a1,z+3),wc,.7,.9)+ln(FR(a0,z+3),FR(a1,z+3),wc,.7,.9);
   for(let a=a0;a<=a1+1e-6;a+=(a1-a0)/6)s+=ln(FL(a,z+.8),FL(a,z+3),wc,.45,.8)+ln(FR(a,z+.8),FR(a,z+3),wc,.45,.8)}
  else if(t=='glass'){s+=qL(.1,.9,z,z+.8,'#e6e9ec')+qR(.1,.9,z,z+.8,'#cdd2d6')+qL(.1,.9,z+.8,z+3.4,'#bfe3f5',.5)+qR(.1,.9,z+.8,z+3.4,'#a9d3eb',.45)}
  else if(t=='box'){const a=palOf(b).a;s+=qL(.15,.45,z,z+3.2,a)+qR(.55,.85,z,z+3.2,sh(a,.85))}
  else if(t=='step'&&i%2==0){s+=qL(0,1,z,z+1,'#e9e6de')+qR(0,1,z,z+1,'#cfcac0');for(let k=0;k<4;k++)s+=el(FL(.15+k*.23,z+2)[0],FL(.15+k*.23,z+2)[1],1.6,1.2,'#4f9a52')}}
 return s}
function stx(b,n,z0){const f=b.f||[],has=k=>f.indexOf(k)>=0,h=z0+n*FH,a=palOf(b).a;let s=balc(b,n,z0);
 if(has('stonebase')&&!z0)s+=qL(0,1,0,FH*.55,'#9a8f7a')+qR(0,1,0,FH*.55,'#857b68');
 if(has('rust')){for(let z=z0;z<h;z+=3.2){const o=Math.round(z/3.2)%2;s+=qL(0,o?.06:.1,z,z+3,'#efe6cf')+qR(.9+(o?.04:0),1,z,z+3,'#d8cfb8')}}
 if(has('stripe'))[.2,.5,.8].forEach(x=>{s+=qL(x-.03,x+.03,z0,h,a,.85)});
 if(has('cornice'))s+=qL(-.02,1.02,h-1.6,h,'#f3efe6')+qR(-.02,1.02,h-1.6,h,'#d9d4ca');
 if(has('eaves'))s+=qL(-.04,1.04,h-.8,h+.4,'#5b3b24')+qR(-.04,1.04,h-.8,h+.4,'#4a3020');
 if(has('awning')&&!z0)for(let k=0;k<4;k++){const a0=.3+k*.1;s+=poly([FL(a0,FH*.82),FL(a0+.1,FH*.82),P(BU+(a0+.1)*BDu,BV+BDv+.03,FH*.6),P(BU+a0*BDu,BV+BDv+.03,FH*.6)],k%2?'#ffffff':a)}
 if(has('vine')){const q=rng(hash('vn'+n));for(let k=0;k<14;k++){const aa=.02+q()*.12,z=q()*Math.min(h,FH*2.2);const p=FL(aa,z);s+=el(p[0],p[1],1.3,1.1,q()<.35?'#d6338a':'#3f8a48')}}
 if(has('garage')&&!z0)s+=qR(.58,.92,0,FH*.72,'#8b939b')+[1,2,3].map(k=>ln(FR(.58,k*FH*.18),FR(.92,k*FH*.18),'#5f676f',.5)).join('');
 if(has('ac'))for(let i=1;i<Math.min(n,6);i+=2)s+=qR(.12,.24,z0+i*FH+.6,z0+i*FH+2.4,'#e4e6e8')+qR(.13,.18,z0+i*FH+.9,z0+i*FH+2.1,'#9aa1a8');
 if(has('pergola')&&!z0)for(let k=0;k<5;k++)s+=ln(P(BU+BDu+.01,BV+.1+k*.06,FH*.9),P(BU+BDu+.07,BV+.1+k*.06,FH*.9),'#8a6a45',.8);
 return s}
function stxTop(b,h){const f=b.f||[],has=k=>f.indexOf(k)>=0,pit=b.rf&&b.rf!='flat'&&b.rf!='pent';let s='';const zt=h+(pit?4:2);
 if(has('chimney'))s+=box(BU+BDu*.68,BV+BDv*.22,.035,.035,pit?13:7,'#8a5a3a','#6e4630','#a36a45',h);
 if(has('tank')||has('tank0')){const c=P(BU+BDu*.25,BV+BDv*.3,zt);s+=rc(c[0]-3,c[1]-6,6,6,'#b9c0c6')+el(c[0],c[1]-6,3,1.3,'#d5dadf')}
 if(has('dish')){const c=P(BU+BDu*.7,BV+BDv*.7,zt);s+=el(c[0],c[1]-3,2.8,1.8,'#e4e6e8')+ln(c,[c[0],c[1]-2],'#9aa1a8',.6)}
 if(has('pergola')&&!pit){for(let k=0;k<4;k++)s+=ln(P(BU+.03,BV+.04+k*.03,h+5),P(BU+.14,BV+.04+k*.03,h+5),'#8a6a45',.9);[[.03,.04],[.14,.04],[.03,.13],[.14,.13]].forEach(q=>{s+=ln(P(BU+q[0],BV+q[1],h),P(BU+q[0],BV+q[1],h+5),'#8a6a45',.7)})}
 return s}
const BT={
 konut(b,ph){fp(.32,.32,.36,.36,9);const n=b.nf||5;if(ph<3)return bshadow()+stage(ph,n);return bshadow()+walls(b,n)+stx(b,n,0)+qL(.35,.65,7.5,8.5,'#3a3f46')+roof(b,n*FH)+stxTop(b,n*FH)},
 villa(b,ph){fp(.3,.36,.34,.24,10);const n=Math.min(3,b.nf||2);let s='';
  if(ph==3){const pu=.66,pv=.66;s+=flat(pu-.02,.36,pu+.12,.6,'#e9e6de')+flat(pu,.38,pu+.1,.58,NIGHT?'!#2f8fc4':'#4fc0e8')+flat(pu+.01,.39,pu+.05,.57,'#ffffff',.2);
   for(let i=0;i<5;i++){const u=.3+i*.085;s+=bush(u,.66,.8,'#3f8a48')}}
  if(ph<3)return s+bshadow()+stage(ph,n);
  s+=bshadow()+walls(b,n,0,4)+stx(b,n,0)+roof(b,n*FH)+stxTop(b,n*FH);
  // teras / balkon şeridi
  s+=qL(0,1,FH-1,FH,'#ffffff',.6)+qL(.05,.95,FH,FH+2.4,'#ffffff',.18);return s},
 avm(b,ph){fp(.26,.28,.48,.4,11);const n=Math.min(4,Math.max(2,b.nf||2)),h=n*FH;let s='';
  s+=flat(.24,.72,.76,.78,'#4a4f57');for(let i=0;i<7;i++)s+=ln(P(.27+i*.07,.72),P(.27+i*.07,.78),'#e9e3c9',.6,.8);for(let i=0;i<3;i++)s+=car(.3+i*.16+R()*.04,.75,['#d9534a','#3b82c4','#f2c14e','#e8ecef'][Math.floor(R()*4)]);
  if(ph<3)return s+bshadow()+stage(ph,n);
  const fc=b.fc=='glass'||!b.fc?['#d9dde2','#b3bac2']:faceCol(b);s+=bshadow()+qL(0,1,0,h,fc[0])+qR(0,1,0,h,fc[1]);
  for(let i=0;i<n;i++)s+=qL(.04,.96,i*FH+3,i*FH+FH-2,ONL()?'!#ffe7a8':'#7fb2d9',ONL()?.75:.85)+qR(.06,.94,i*FH+3,i*FH+FH-2,ONL()?'!#e8c46a':'#5f93c0',ONL()?.6:.8);
  s+=qL(.36,.64,0,h+6,'#5f93c0')+qL(.38,.62,2,h+4,ONL()?'!#ffe7a8':'#a9d3f0',.9)+qL(.42,.58,0,8,'#2a3542');
  const band=palOf(b).a;s+=qL(0,1,h-4,h,band)+qR(0,1,h-4,h,sh(band,.82));
  s+=top(h,SNOWY()?SNOW:'#8d959c')+box(BU+.08,BV+.06,.1,.08,4,'#c6ccd0','#a2a9ae','#dde1e4',h)+box(BU+.28,BV+.18,.12,.1,5,'#c6ccd0','#a2a9ae','#dde1e4',h)+roofEx(b,h,1);
  return s},
 otel(b,ph){const n=Math.max(4,b.nf||8);fp(.26,.26,.48,.48,9);let s=bshadow();
  if(ph<3){fp(.34,.34,.32,.32,9);return s+stage(ph,n)}
  const c=faceCol(b);s+=qL(0,1,0,FH,'#3a3f46')+qR(0,1,0,FH,'#2f343a')+qL(.08,.92,1,FH-1.5,ONL()?'!#ffe7a8':'#9fc7e6',.9)+top(FH,'#cfd4d9')+top(FH+.1,'#5f9a55',null,.03);
  const pu=BU+.03,pv=BV+.3;s+=poly([P(pu,pv,FH+.2),P(pu+.1,pv,FH+.2),P(pu+.1,pv+.14,FH+.2),P(pu,pv+.14,FH+.2)],NIGHT?'!#2f8fc4':'#4fc0e8');
  fp(.34,.34,.3,.3,9);const n2=n-1;s+=walls(b,n2,FH)+stx(b,n2,FH);
  for(let i=0;i<n2;i++)s+=qL(0,1,FH+i*FH+FH*.15,FH+i*FH+FH*.22,'#ffffff',.35);
  const h=FH+n2*FH;s+=top(h,SNOWY()?SNOW:'#6f7a82')+qL(0,1,h,h+2,'#aab3b8')+qR(0,1,h,h+2,'#8b949a')+roofEx(b,h,1);
  const p0=FL(.15,h+3),p1=FL(.85,h+3);s+=poly([p0,p1,[p1[0],p1[1]-7],[p0[0],p0[1]-7]],'#1f2a36')+ln(FL(.15,h+2),FL(.15,h),'#3a3f46',1)+ln(FL(.85,h+2),FL(.85,h),'#3a3f46',1);
  for(let i=0;i<5;i++){const q=FL(.25+i*.125,h+6.5);s+=poly([[q[0],q[1]-2.4],[q[0]+.8,q[1]-.6],[q[0]+2.5,q[1]-.5],[q[0]+1.2,q[1]+.6],[q[0]+1.6,q[1]+2.4],[q[0],q[1]+1.3],[q[0]-1.6,q[1]+2.4],[q[0]-1.2,q[1]+.6],[q[0]-2.5,q[1]-.5],[q[0]-.8,q[1]-.6]],'!#f2c14e')}
  return s},
 kule(b,ph){const n=Math.max(10,b.nf||24);fp(.36,.36,.26,.26,Math.min(6,170/n));let s=bshadow();if(ph<3)return s+stage(ph,n);
  const g={fc:b.fc=='glass'||!b.fc?'glass':b.fc,pi:b.pi};const n1=Math.round(n*.72),n2=n-n1;s+=walls(g,n1);const h1=n1*FH;
  s+=top(h1,'#8d99a8');fp(.4,.4,.18,.18,FH);s+=walls(g,n2,h1);const h=h1+n2*FH;s+=top(h,SNOWY()?SNOW:'#8d99a8');
  const t=P(BU+BDu/2,BV+BDv/2,h);s+=ln(t,[t[0],t[1]-26],'#9aa3ac',1.6)+ln([t[0]-3,t[1]-8],[t[0]+3,t[1]-8],'#9aa3ac',1)+el(t[0],t[1]-27,1.8,1.8,NIGHT?'!#ff4a3a':'#d9534a');
  return s},
 ciftlik(b,ph){fp(.34,.3,.22,.32,12);let s='';
  fence([.24,.24],[.24,.76],'#8a6a45');fence([.24,.76],[.76,.76],'#8a6a45');
  if(ph<3)return s+bshadow()+stage(ph,1);
  const red=b.fc=='paint'||!b.fc?['#b2402e','#8e3122']:faceCol(b);s+=bshadow()+qL(0,1,0,16,red[0])+qR(0,1,0,16,red[1]);
  s+=qL(.3,.7,0,11,'#5b3b24')+ln(FL(.3,0),FL(.7,11),'#ffffff',1,.7)+ln(FL(.7,0),FL(.3,11),'#ffffff',1,.7)+qL(.42,.58,12,15,'#5b3b24');
  s+=roof({rf:'gable',pi:2},16);
  add(.74,silo(.62,.22,1.05));add(1.4,bale(.68,.68,1));add(1.32,bale(.62,.7,1));return s}};
const TYPES=Object.keys(BT);
// ilçe tipine göre izin + kat sınırı
const LIM={kirsal:{konut:4,villa:2,ciftlik:1},kasaba:{konut:8,villa:3,ciftlik:1,avm:2,otel:6},sehir:{konut:14,villa:3,avm:3,otel:14,kule:24},prestij:{konut:14,villa:3,avm:4,otel:20,kule:40}};
let TOPZ=0;// arsa tipine göre (oyundaki P sırası) izin verilen bina + kat
const PTY=[{konut:4,villa:2,ciftlik:1},{konut:8,villa:3,otel:6,ciftlik:1},{konut:14,villa:3,avm:3,otel:14,ciftlik:1},{konut:14,villa:3,otel:20,avm:3,kule:24},{konut:14,villa:3,avm:4,otel:20,kule:30},{villa:3,konut:14,avm:4,otel:20,kule:40},{villa:2,konut:3,ciftlik:1},{villa:3,konut:4,otel:4},{konut:10,villa:3,otel:8,avm:3,kule:20},{kule:40,konut:14,otel:20,avm:4},{kule:40,konut:14,avm:4,otel:20}];
function allowed(pfk,t){const L=LIM[pfk]||LIM.kasaba,T=PTY[t]||PTY[1],r={};for(const k in L)if(T[k])r[k]=Math.min(L[k],T[k]);if(!Object.keys(r).length)r.konut=Math.min(L.konut||4,3);return r}
let TOPZ0;function building(b){const t=BT[b.t]?b.t:'konut',ph=b.ph==null?3:b.ph;const n=b.nf||5;TOPZ=ph==0?90:t=='kule'?Math.min(170,Math.max(10,b.nf||24)*Math.min(6,170/Math.max(10,b.nf||24)))+30:t=='otel'?Math.max(4,n)*9+12:t=='konut'?n*9+(ph<3?30:16):t=='avm'?60:40;if(ph>0&&ph<3)TOPZ+=30;if(b.rf=='pent'&&ph==3)TOPZ+=9;const s=BT[t](b,ph);fp(.32,.32,.36,.36,9);return s+(b.fresh&&ph==3&&ANIM?party():'')}

/* ---------- sahiplik işaretleri ---------- */
function badgeTx(n){n=String(n||'').trim();const w=n.split(/\s+/).filter(Boolean);let t=w.length>1?[...w[0]][0]+[...w[1]][0]:[...n].slice(0,2).join('');return t.toLocaleUpperCase('tr').replace(/[&<>"']/g,'')}
function marks(own,bossy){let s='';const st=own.st||'bos',c=own.c||'#2fe0a0';
 if(st=='yok')return s;
 if(st=='bos'){[[.3,.3],[.7,.3],[.7,.7],[.3,.7]].forEach(q=>{const[x,y]=P(q[0],q[1],0);s+=ln([x,y],[x,y-7],'#e8e1d0',1.4)+rc(x-1.2,y-8.5,2.4,2.2,'!#ff6b4a')});
  const pa=[P(.3,.3,1),P(.7,.3,1),P(.7,.7,1),P(.3,.7,1)];s+='<polygon points="'+pts(pa)+'" fill="none" stroke="'+C('#f4eee0')+'" stroke-width=".8" stroke-dasharray="3 3" stroke-opacity=".8"/>'}
 const[fx,fy]=P(.06,.94,0);
 if(st=='benim'||st=='rakip'||st=='satilik'){s+=ln([fx,fy],[fx,fy-34],'#3a3f46',1.6)+poly([[fx,fy-34],[fx+17,fy-29],[fx,fy-23]],'!'+c);if(bossy){const cy=fy-45,cx=fx,k=1.5;s+=el(cx,cy,13,13,'!#f2c14e',.18)+poly([[cx-6*k,cy+4*k],[cx-6*k,cy-2*k],[cx-3*k,cy+1*k],[cx,cy-4*k],[cx+3*k,cy+1*k],[cx+6*k,cy-2*k],[cx+6*k,cy+4*k]],'!#f2c14e')+rc(cx-6*k,cy+4*k,12*k,2*k,'!#d4a22a')+el(cx,cy-4.5*k,1.4*k,1.4*k,'!#ff6b6b')+el(cx-6*k,cy-2.6*k,1.1*k,1.1*k,'!#fff1c4')+el(cx+6*k,cy-2.6*k,1.1*k,1.1*k,'!#fff1c4')}}
 if(st=='rakip'||st=='satilik'){const gc=st=='satilik'?'#f2c14e':c;s+='<polygon points="'+pts([P(-.02,-.02),P(1.02,-.02),P(1.02,1.02),P(-.02,1.02)])+'" fill="'+gc+'" fill-opacity=".05" stroke="'+gc+'" stroke-width="3.2" stroke-opacity=".35" pointer-events="none">'+(ANIM?'<animate attributeName="stroke-opacity" values=".15;.65;.15" dur="2.8s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values=".02;.1;.02" dur="2.8s" repeatCount="indefinite"/>':'')+'</polygon>'}
 if(own.offer){const ox=fx+12,oy=fy-56;s+=(ANIM?'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.8s" repeatCount="indefinite"/>':'<g>')+el(ox,oy,8.5,8.5,'!#f2c14e')+el(ox,oy,6.4,6.4,'!#d4a22a')+'<text x="'+ox+'" y="'+(oy+3.2)+'" font-size="9" font-weight="800" fill="#4a3208" text-anchor="middle" font-family="sans-serif">₺</text></g>'}
 if(st=='satilik'){const[sx,sy]=P(.34,.97,0);s+=ln([sx-6,sy],[sx-6,sy-16],'#5c3f27',1.4)+ln([sx+6,sy+3],[sx+6,sy-13],'#5c3f27',1.4)+poly([[sx-9,sy-26],[sx+9,sy-17],[sx+9,sy-9],[sx-9,sy-18]],'!#f2c14e')+'<text x="'+sx+'" y="'+(sy-15)+'" font-size="6.5" font-weight="700" fill="#3a2a0a" text-anchor="middle" transform="rotate(26 '+sx+' '+(sy-15)+')" font-family="sans-serif">SATILIK</text>'}
 return s}
function border(st,c,hl){const pp=pts([P(0,0),P(1,0),P(1,1),P(0,1)]);const hv=hl?'<polygon points="'+pp+'" fill="#ffffff" fill-opacity=".18" stroke="#ffffff" stroke-width="7"><animate attributeName="stroke-opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/><animate attributeName="fill-opacity" values=".22;.04;.22" dur="1.4s" repeatCount="indefinite"/></polygon>':'';const col=st=='benim'?'#2fe0a0':st=='rakip'?(c||'#e0604a'):st=='satilik'?'#f2c14e':null;if(!col)return hv;
 /* 19.12: sahiplik belirgin — kendi arsan en güçlü (dolgu, kalın kenar, parıltı, kazık), başkasınınki ince ve sade */
 const q4=pts([P(0,0),P(1,0),P(1,1),P(0,1)]),cc=C('!'+col),me=st=='benim';let ks='';if(me)[[0,0],[1,0],[1,1],[0,1]].forEach(a=>{const[x,y]=P(a[0],a[1],0);ks+=rc(x-2.8,y-13,5.6,13,'!'+col)+el(x,y-13,2.8,1.5,'#ffffff',.6)});
 return me?'<polygon points="'+q4+'" fill="'+cc+'" fill-opacity=".2" stroke="none"/><polygon points="'+q4+'" fill="none" stroke="'+cc+'" stroke-opacity=".38" stroke-width="13"/><polygon points="'+q4+'" fill="none" stroke="'+cc+'" stroke-width="5" stroke-linejoin="round"/>'+hv+ks
  :'<polygon points="'+q4+'" fill="'+cc+'" fill-opacity=".07" stroke="none"/><polygon points="'+q4+'" fill="none" stroke="'+cc+'" stroke-opacity=".85" stroke-width="2.6" stroke-linejoin="round"/>'+hv}

/* ---------- gökyüzü ---------- */
let SKN=0;function sky(sk){if(PH==1)sk=['#3c4f8c','#ff9a55'];else if(PH==3)sk=['#8a8fd0','#ffbcd0'];const gid="isk"+(++SKN);let s='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(NIGHT?'#060c16':SEA==2?mix(sk[0],'#8d99a3',.55):sk[0])+'"/><stop offset="1" stop-color="'+(NIGHT?'#14243a':SEA==2?mix(sk[1],'#b9c2c9',.5):sk[1])+'"/></linearGradient></defs><rect width="'+VW+'" height="'+VH+'" fill="url(#'+gid+')"/>';
 if(NIGHT){s+=el(322,42,11,11,'!#e8eef5',.95)+el(326,39,9,9,'!#060c16');const q=rng(7);for(let i=0;i<26;i++)s+=el(q()*370+5,q()*120+6,q()*.9+.35,q()*.9+.35,'!#ffffff',.4+q()*.5)}
 else if(SEA!=2){const lo=PH==1||PH==3,sx=PH==1?312:PH==3?70:316,sy=lo?112:48,sc=PH==1?['!#ff8a3d','!#ffb36b','!#ffe2b8']:PH==3?['!#ff9fbd','!#ffc4d4','!#fff0e6']:['!#fff4d6','!#fff4d6','!#fffbea'],cl=PH==1?'!#ffc9a0':PH==3?'!#ffd6e4':'!#ffffff';
  if(lo){const q0=rng(11);for(let i=0;i<14;i++)s+=el(q0()*370+5,q0()*60+6,q0()*.8+.3,q0()*.8+.3,'!#ffffff',.25+q0()*.3)}
  s+=el(sx,sy,(lo?64:44),(lo?64:44),sc[0],lo?.2:.12)+el(sx,sy,(lo?38:26),(lo?38:26),sc[1],.28)+el(sx,sy,lo?18:13,lo?18:13,sc[2],.95);const q=rng(3);for(let i=0;i<3;i++){const x=40+q()*260,y=(lo?44:24)+q()*40;s+=el(x,y,22,6,cl,.6)+el(x+10,y-4,14,6,cl,.6)}}
 if(SEA==3&&REG.snow&&!NIGHT){const q=rng(9);for(let i=0;i<40;i++)s+=el(q()*VW,q()*VH,1.1,1.1,'!#ffffff',.7)}
 if(SEA==0&&!NIGHT){}return s}

/* ---------- çevre: şehir silüeti, tepe hattı, tarla/blok zemini ---------- */
const hzC=()=>NIGHT?'#0a1630':PH==1?'#ff8f4a':PH==3?'#ff9ec4':REG.sky[1];
function towers(x0,x1,by,hs,seed,n,tall,byf,farOnly){const Rq=rng(hash('tw'+seed));let s='';const hc=hzC();
 for(let L=0;L<(farOnly?1:2);L++){const far=L==0,m=far?.62:0;
  const c0=mix(PH==1?'#8a7a8c':PH==3?'#a39ab8':'#7f93a6',hc,far?.68:.42),c1=sh(c0,.8),c2=sh(c0,1.12);
  const pid='twp'+(++SKN),ww=3.4*hs,wh=4.8*hs;
  s+='<defs><pattern id="'+pid+'" width="'+ww.toFixed(2)+'" height="'+wh.toFixed(2)+'" patternUnits="userSpaceOnUse"><rect x="'+(.7*hs).toFixed(2)+'" y="'+(1*hs).toFixed(2)+'" width="'+(1.9*hs).toFixed(2)+'" height="'+(2.6*hs).toFixed(2)+'" fill="'+(NIGHT?'#1c2c4c':mix(c0,'#ffffff',.38))+'"/></pattern></defs>';
  const cnt=Math.round(n*(far?1.1:.7));
  for(let i=0;i<cnt;i++){if(!far&&Rq()<.3)continue;const t=(i+.5)/cnt,x=x0+(x1-x0)*t+(Rq()-.5)*10*hs,mid=1-Math.abs(t-.5)*(far?.5:.9);
   const w=(far?11+Rq()*12:14+Rq()*14)*hs,h=(far?12+Rq()*(farOnly?tall*.8:18):16+Rq()*tall)*hs*(.5+.5*mid),y=(byf?byf(x):by)+(far?-3*hs:5*hs)+(Rq()-.5)*3,d=w*.36,e=w*.15,k=Rq();
   const hh=k<.2?h*.72:h,tp=k<.2?(h-hh):0;
   s+=rc(x-w/2,y-hh,w,hh,c0)+poly([[x+w/2,y-hh],[x+w/2+d,y-hh-e],[x+w/2+d,y-e],[x+w/2,y]],c1)+poly([[x-w/2,y-hh],[x+w/2,y-hh],[x+w/2+d,y-hh-e],[x-w/2+d,y-hh-e]],c2);
   s+='<rect x="'+(x-w/2).toFixed(1)+'" y="'+(y-hh).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" fill="url(#'+pid+')" opacity="'+(far?.35:.6)+'"/>';
   if(!far){if(k<.2){const w2=w*.55,h2=tp*.9;s+=rc(x-w2/2,y-hh-h2,w2,h2,c0)+poly([[x+w2/2,y-hh-h2],[x+w2/2+d*.5,y-hh-h2-e*.5],[x+w2/2+d*.5,y-hh-e*.5],[x+w2/2,y-hh]],c1)}
    else if(k<.38)s+=ln([x,y-hh-e],[x,y-hh-e-9*hs],'#4a5560',.9*hs)+el(x,y-hh-e-9*hs,.9*hs,.9*hs,'!#ff4a3a',NIGHT?.95:.0);
    else if(k<.55)s+=rc(x-w*.28,y-hh-3*hs,w*.3,3*hs,c1);
    if(NIGHT||PH==1){const rows=Math.floor(hh/wh),cols=Math.max(2,Math.floor(w/ww));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(Rq()<(NIGHT?.4:.18))s+=rc(x-w/2+.7*hs+c*ww,y-hh+1*hs+r*wh,1.9*hs,2.6*hs,'!#ffd77a',.85)}}
  }}
 return s}
function ridge(by,amp,seed,col,trees,hs){const Rq=rng(hash('rg'+seed)),p1=Rq()*6,p2=Rq()*6,f1=.012+Rq()*.01,f2=.035+Rq()*.02;let d='M-20 '+(by+6),ptsr=[];
 for(let x=-20;x<=VW+20;x+=8){const y=by-amp*(.55+.3*Math.sin(x*f1+p1)+.15*Math.sin(x*f2+p2));ptsr.push([x,y]);d+=' L'+x+' '+y.toFixed(1)}
 d+=' L'+(VW+20)+' '+(by+6)+' Z';let s='<path d="'+d+'" fill="'+C(col)+'"/>';
 if(trees){const dk=sh(col,.78);for(const[x,y]of ptsr){if(Rq()<.75)s+=el(x+Rq()*6,y+1,(2.2+Rq()*2.2)*hs,(2+Rq()*1.6)*hs,dk,.95)}}return s}
function farHouse(u,v,Rq,pal){const du=.14+Rq()*.07,dv=.12+Rq()*.07,h=9+Rq()*8,wl=pal[Math.floor(Rq()*pal.length)];
 return box(u,v,du,dv,h,sh(wl,.95),sh(wl,.78),sh(wl,1.08))+poly([P(u-.01,v-.01,h),P(u+du+.01,v-.01,h),P(u+du/2+.01,v+dv/2,h+7),P(u+du/2-.01,v+dv/2,h+7)],'#b5523a',0)+
  poly([P(u+du+.01,v-.01,h),P(u+du+.01,v+dv+.01,h),P(u+du/2,v+dv/2,h+7)],'#9a4430')+poly([P(u-.01,v+dv+.01,h),P(u+du+.01,v+dv+.01,h),P(u+du/2,v+dv/2,h+7)],'#c4614a')}
function ftree(u,v,s,col){const[x,y]=P(u,v,0);return el(x,y,5*s,1.8*s,'#000000',.22)+rc(x-.9*s,y-7*s,1.8*s,7*s,'#6a4a30')+el(x,y-11*s,5.2*s,5.6*s,col)+el(x-1.5*s,y-12.5*s,3*s,3*s,sh(col,1.18),.7)}
const CITYR={sehir:1,prestij:1,budapest:1,kyiv:1,deustadt:1,escity:1,frcity:1,gbcity:1,rucity:1,aecity:1,mxcity:1,uscity:1};
function groundBase(g,reg,rk,seed,lite){const id='igr'+(++SKN),hz=Y0-14,hc=hzC(),city=!!CITYR[rk],N=NATR[rk]||NATR.ic;
 const c0=NIGHT?'#16221a':mix(g,hc,.4),c1=NIGHT?'#0d1710':sh(g,.78);
 const Rq=rng(hash('gb|'+rk+'|'+seed));
 let s='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c0+'"/><stop offset=".5" stop-color="'+(NIGHT?'#111c14':sh(g,.95))+'"/><stop offset="1" stop-color="'+c1+'"/></linearGradient><clipPath id="'+id+'c"><rect x="-300" y="'+(hz+2)+'" width="1000" height="700"/></clipPath></defs>';
 if(lite)return s+ridge(hz+3,10,'l'+rk,mix(sh(g,.85),hc,.4),0,1)+'<rect x="-200" y="'+(hz+2)+'" width="'+(VW+400)+'" height="600" fill="url(#'+id+')"/>';
 if(city)s+=towers(-10,VW+10,hz+3,1,'c'+rk+seed,16,26)+ridge(hz+3,5,'cx'+seed,mix('#7d8f9c',hc,.35),0,1);
 else{const hl=N.hl;const hb=hl?Math.min(hl[2],60)*.6+10:12;
  s+=ridge(hz+2,hb*1.15,'a'+rk,mix(hl?hl[0]:g,hc,.55),0,1)+ridge(hz+3,hb*.7,'b'+rk,mix(hl?hl[1]:sh(g,.9),hc,.28),1,1)+ridge(hz+4,hb*.32,'c'+rk,mix(sh(g,.85),hc,.12),1,1.1)}
 s+='<rect x="-200" y="'+(hz+2)+'" width="'+(VW+400)+'" height="600" fill="url(#'+id+')"/>';
 /* iso zemin: yol ağı + komşu parseller (ufuk çizgisinin altında kırpılır) */
 const lane=city?(NIGHT?'#252a31':'#6c7279'):(NIGHT?'#2a2a22':'#b4a785');
 let z='';z+=poly([P(-5,-5),P(6,-5),P(6,6),P(-5,6)],lane);
 const cells=[];for(let cu=-4;cu<=5;cu++)for(let cv=-4;cv<=5;cv++)if(!(cu==0&&cv==0))cells.push([cu,cv]);cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
 const crop=[mix(g,'#e2c960',.5),mix(g,'#7a5a34',.55),sh(g,.9),mix(g,'#c8d46a',.35),mix(g,'#4a8a4a',.3)],roofs=['#e8dcc4','#d9c7a3','#c9d3d8','#e3b9a0'];
 for(const[cu,cv]of cells){const i0=.07,x0=cu+i0,x1=cu+1-i0,y0=cv+i0,y1=cv+1-i0;const r=Rq(),near=Math.abs(cu-.5)<2&&Math.abs(cv-.5)<2;
  if(city){ if(near||r<.32){z+=flat(x0,y0,x1,y1,'#c9cdd0')+flat(x0+.05,y0+.05,x1-.05,y1-.05,'#86b06e');for(let q=0;q<3;q++)z+=ftree(x0+.15+Rq()*.6,y0+.15+Rq()*.6,.8+Rq()*.3,'#4f8f4a')}
   else{z+=flat(x0,y0,x1,y1,'#c9cdd0');const n=2+Math.floor(Rq()*2);for(let q=0;q<n;q++){const bw=.2+Rq()*.12,bd=.2+Rq()*.12,bu=x0+.06+(q%2)*.44,bv=y0+.08+Math.floor(q/2)*.44,h=9+Rq()*(near?10:16),w=['#e9e1d3','#d8cbb8','#e6d9c2','#cfd7dd'][Math.floor(Rq()*4)],rf=['#b5523a','#9aa3ab','#c46a4a'][Math.floor(Rq()*3)];z+=box(bu,bv,bw,bd,h,sh(w,.95),sh(w,.8),rf)}if(Rq()<.6)z+=ftree(x0+.8,y0+.8,.8,'#4f8f4a')}}
  else{ if(r<.5){const cc=crop[Math.floor(Rq()*crop.length)];z+=flat(x0,y0,x1,y1,cc);const rows=7;for(let q=1;q<rows;q++)z+=ln(P(x0,y0+(y1-y0)*q/rows),P(x1,y0+(y1-y0)*q/rows),sh(cc,.82),.7,.6);}
   else if(r<.72){z+=flat(x0,y0,x1,y1,sh(g,.92));for(let a=0;a<4;a++)for(let b=0;b<4;b++)z+=ftree(x0+.12+a*.2+(Rq()-.5)*.05,y0+.12+b*.2,.55,N.tr&&N.tr[0][0]=='palm'?'#5f9a4a':'#6aa24a')}
   else if(r<.9){z+=flat(x0,y0,x1,y1,sh(g,1.02));z+=flat(x0+.08,y0+.1,x0+.45,y0+.42,'#9b8f78');z+=farHouse(x0+.14,y0+.18,Rq,roofs);for(let q=0;q<3;q++)z+=ftree(x0+.55+Rq()*.35,y0+.1+Rq()*.8,.8+Rq()*.3,'#5a9448')}
   else{z+=flat(x0,y0,x1,y1,mix(g,'#4a8aa8',.55));z+=flat(x0+.1,y0+.1,x1-.1,y1-.1,mix(g,'#6aa8c4',.5),.7)}}}
 const fid=id+'f';s+='<defs><linearGradient id="'+fid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+hc+'" stop-opacity=".75"/><stop offset=".35" stop-color="'+hc+'" stop-opacity=".25"/><stop offset="1" stop-color="'+hc+'" stop-opacity="0"/></linearGradient></defs>';
 s+='<g clip-path="url(#'+id+'c)">'+z+'</g><rect x="-200" y="'+(hz+2)+'" width="'+(VW+400)+'" height="150" fill="url(#'+fid+')"/>';
 return s}
function kerb(TH){const d=.09,pts=[P(-d,-d),P(1+d,-d),P(1+d,1+d),P(-d,1+d)];return poly(pts,NIGHT?'#2a2f36':'#b9bcc0')+poly([P(-d,1+d),P(1+d,1+d),P(1+d,1+d,-3),P(-d,1+d,-3)],NIGHT?'#1c2026':'#8e9196')+poly([P(1+d,-d),P(1+d,1+d),P(1+d,1+d,-3),P(1+d,-d,-3)],NIGHT?'#161a1f':'#7d8085')}
/* zemindeki donanımlar (oyundaki DEX), bina adı tabelası, kendi binanın ışığı */
function tree2(u,v,s){const[x,y]=P(u,v,0);return ln([x,y],[x,y-6*s],'#6b4a2f',1.3*s)+el(x,y-8*s,4.2*s,4*s,'#3f8a48')+el(x+1.2*s,y-9.5*s,2.4*s,2.2*s,'#62b060')}
function exG(b){const ph=b.ph==null?3:b.ph,E=b.ex||[],has=k=>E.indexOf(k)>=0,t=b.t||'konut',sn=SNOWY();
 if(b.mine){const c=P(.5,.5,0);F+=el(c[0],c[1],W*.3,W*.14,'!#2fe0a0',NIGHT?.2:.1)}
 if(ph<3)return;
 if(has('pool')&&t!='villa'){const wc=sn?'#bcd3e0':NIGHT?'!#2f8fc4':'#4fc0e8';if(!NOSEA){PL.push([.15,.42,.13,1]);F+=flat(.04,.3,.25,.55,'#e9e6de')+flat(.06,.32,.23,.53,wc)+flat(.07,.33,.11,.52,'#ffffff',.22)}else{PL.push([.87,.48,.13,1]);F+=flat(.78,.34,.97,.62,'#e9e6de')+flat(.8,.36,.95,.6,wc)+flat(.81,.37,.86,.59,'#ffffff',.22);
  for(let i=0;i<2;i++)add(1.62+i*.02,box(.84+i*.07,.66,.05,.09,1.4,'#f4f1ea','#d8d3c8','#ffffff')+box(.84+i*.07,.66,.05,.025,3,'#f4f1ea','#d8d3c8','#ffffff'))}}
 if(has('park')&&t!='avm'){PL.push([.37,.9,.09,1]);F+=flat(.3,.84,.44,.97,'#3a3f46')+flat(.31,.85,.43,.9,'#23272c');for(let i=1;i<4;i++)F+=ln(P(.3,.84+i*.03),P(.44,.84+i*.03),'#e9e3c9',.5,.6);
  const a=P(.46,.86,0);add(1.5,ln(a,[a[0],a[1]-13],'#69737e',1)+rc(a[0]-4,a[1]-20,8,8,'#2f6db0')+TX(a[0],a[1]-13.6,6.5,'#ffffff','P'))}
 if(has('kids')){PL.push([.13,.73,.13,1]);F+=flat(.04,.62,.23,.84,sn?'#e8eef2':'#e2c98e');
  const p1=P(.08,.66,0),p2=P(.12,.66,0),pt=P(.1,.66,10),se=P(.2,.7,1);let k=ln(p1,[p1[0],p1[1]-10],'#d9534a',1)+ln(p2,[p2[0],p2[1]-10],'#d9534a',1)+poly([[pt[0]-2.5,pt[1]],[pt[0]+2.5,pt[1]],[pt[0]+2.5,pt[1]+1.4],[pt[0]-2.5,pt[1]+1.4]],'#f2c14e')+ln([pt[0]+1.5,pt[1]+.6],se,'#3b82c4',2.2);
  const a=P(.1,.8,0),c=P(.2,.8,0),a2=P(.1,.8,12),c2=P(.2,.8,12);k+=ln(a,a2,'#7a5a3a',1)+ln(c,c2,'#7a5a3a',1)+ln(a2,c2,'#7a5a3a',1.2);[.13,.17].forEach(u=>{const q=P(u,.8,12),r=P(u,.8,4);k+=ln(q,r,'#30363c',.4)+rc(r[0]-1.6,r[1]-.6,3.2,1.2,'#ef8a3d')});add(1.42,k)}
 if(has('gym')){PL.push([.12,.15,.1,1]);const lt=ONL();add(.3,box(.05,.08,.15,.13,9,lt?'!#ffe7a8':'#9fc7e6',lt?'!#e8c46a':'#7fb2d9','#cfd4d9')+box(.05,.08,.15,.13,1.6,'#ef8a3d','#c96f2c',sn?SNOW:'#8d959c',9))}
 if(has('sec')){const lt=ONL();add(1.46,box(.6,.84,.07,.06,9,'#e9edf0','#c6ccd0','#3d4a57')+poly([P(.6,.9,3.5),P(.67,.9,3.5),P(.67,.9,7),P(.6,.9,7)],lt?'!#ffe7a8':'#7fb2d9'));
  const b0=P(.44,.92,4),b1=P(.57,.92,4);add(1.5,ln(P(.57,.92,0),b1,'#69737e',1.2)+ln(b0,b1,'#ffffff',1.5)+'<line x1="'+b0[0].toFixed(1)+'" y1="'+b0[1].toFixed(1)+'" x2="'+b1[0].toFixed(1)+'" y2="'+b1[1].toFixed(1)+'" stroke="'+C('#e04a3a')+'" stroke-width="1.5" stroke-dasharray="2 2"/>')}
 if(has('green')){let g='';[[.08,.97],[.24,.98],[.62,.98],[.78,.97],[.97,.78],[.97,.22],[.03,.4]].forEach(([u,v],i)=>{if(!PL.some(p=>p[3]&&Math.hypot(p[0]-u,p[1]-v)<p[2]*.8))add(u+v+.2,tree2(u,v,.8+(i%3)*.12))});
  for(let i=0;i<6;i++){const u=.72+(i%3)*.08,v=.7+Math.floor(i/3)*.1;if(!PL.some(p=>p[3]&&Math.hypot(p[0]-u,p[1]-v)<p[2]))F+=bush(u,v,.55,'#4a9a52')}}
 if(b.nm){const nm=String(b.nm).slice(0,18),V=.94,U0=.15,U1=.43,a=P(U0,V,0),c=P(U1,V,0),bw=c[0]-a[0],fs=Math.max(3.4,Math.min(7,bw*1.85/Math.max(4,nm.length))),m=P((U0+U1)/2,V,12);
  add(1.62,ln(P(U0+.03,V,0),P(U0+.03,V,9),'#3d4a57',1.1)+ln(P(U1-.03,V,0),P(U1-.03,V,9),'#3d4a57',1.1)+poly([P(U0,V,8),P(U1,V,8),P(U1,V,16.5),P(U0,V,16.5)],'#1f2a36')+poly([P(U0,V,16.5),P(U1,V,16.5),P(U1,V,17.4),P(U0,V,17.4)],palOf(b).a)
   +TX(0,fs*.36,fs,ONL()?'!#ffe7a8':'#f4f1ea',nm,'translate('+m[0].toFixed(1)+' '+m[1].toFixed(1)+') skewY(26.565)'))}}
/* ---------- gerçekçi arsa parçaları (24.12, window.__AR3): hücre 36×36 m = arsa + yarım yol; merkez pikseli (260, H-150) = P(.5,.5) ---------- */
let AX='';const ar3Kar=()=>SEA==3&&!!REG&&!!REG.snow;
const AR3=o=>{const A=typeof window!='undefined'&&window.__AR3;if(!(A&&A.on&&A.on(o.reg)))return null;AX=A.sfx(NIGHT,ar3Kar(),o.reg);return A};
/* bölgenin kendi boş arsası + çevre kırı */
const AR3B={akdeniz:['akdeniz1','kirA'],ege:['ege1','kirA'],karadeniz:['kardeniz1','kirK'],ic:['ic1','kirI'],kapadokya:['kapa1','kirP'],dogu:['dogu1','kirD'],guneydogu:['gdogu1','kirA'],marmara:['tarla1','kir2']};
/* yabancı ülkeler: [boş arsa, kır, evler, apartmanlar, ek çevre]; şehir bölgesinde ilk iki alan 0 */
const AR3U={alfold:['kirAY','kirI','evHU','aptPN',['kirAY','tarla1']],balaton:['kirUZ','kirUZ','evHU evPR','aptDE',['kir2']],dunantul:['kirUZ','kirI','evHU','aptDE',['kir2','kubbe0']],hegyvidek:['orman1','kirK','evFW evHU','aptDE',['kir2']],budapest:[0,0,'evHU evPR','aptFR aptDE aptPN'],
step:['kirAY','kirAY','evUA','aptPN',['kirI','tarla1']],polissia:['kirHU','kirHU','evUA evRU','aptPN',['kir2']],podillia:['kir1','kirAY','evUA','aptRU aptPN',['kubbe','kir2']],karpaty:['kirK','kirK','evKA','aptDE',['kir2']],chornomor:['kir1','kirI','evUA evES','aptRU aptPN',['kirUZ']],kyiv:[0,0,'evUA evPR','aptRU aptPN aptFR'],
kueste:['kirCA','kirCA','evTG','aptDE',['degir','kir2']],norddt:['kirCA','kirCA','evTG','aptDE',['degir','tarla1']],mitteldt:['orman1','kir2','evFW','aptDE',['kirK']],rhein:['kirUZ','kirUZ','evFW','aptDE',['kir2']],alpen:['kirK','kirK','evAL','aptDE',['kirCA']],deustadt:[0,0,'evFW evTG','aptDE aptFR'],
escosta:['kirUZ','kirA','evES','aptES',['kirUZ']],esnorte:['kirCA','kir2','evEN','aptES',['kirCA']],esmeseta:['ic1','kirI','evES evPR','aptES',['degir','kirA']],esandal:['ege1','kirA','evES','aptES',['kirAY']],espirin:['kirK','kirK','evEN evAL','aptES',['kirCA']],escity:[0,0,'evES evPR','aptES aptFR'],
frmanche:['kirCA','kirCA','evFW evSC','aptFR',['kir2']],frprov:['kirLA','kirLA','evPR','aptES aptFR',['kirA']],frvigne:['kirUZ','kirUZ','evPR evSC','aptFR',['kir2']],frplaine:['kirAY','kirI','evTG evPR','aptFR',['kirAY','degir']],fralpes:['kirK','kirK','evAL','aptFR',['kirCA']],frcity:[0,0,'evPR evTG','aptFR'],
gbcoast:['kirCA','kirCA','evGB evSC','aptGB',['kir2']],gbgreen:['kirCA','kirCA','evGB','aptGB',['kir2']],gbmoor:['kirMO','kirMO','evSC','aptGB',['kirCA']],gbhigh:['kirMO','kirMO','evSC','aptGB',['kirK']],gbcity:[0,0,'evGB','aptGB'],
rucentral:['kirHU','kirHU','evRU','aptRU aptPN',['kubbe','kir2']],rutaiga:['kirK','kirK','evRU','aptPN',['kirHU']],rusouth:['kirAY','kirAY','evUA evRU','aptRU aptPN',['kirI']],rucauc:['dogu1','kirD','evEN evSC','aptPN',['kirK']],ruarctic:['kirK','kirD','evRU','aptPN',['kirHU']],rucoast:['orman1','kirK','evRU evES','aptRU',['kir2']],rucity:[0,0,'evRU','aptRU aptPN'],
aecity:[0,0,'evAE','aptAE aptCM'],aecol:['kirAE','kirAE','evAE','aptAE',['kirAE']],aesahil:['kirAE','kirAE','evAE','aptAE aptCM',['kirAE']],aedag:['dogu1','kirD','evAE','aptAE',['kirAE']],
mxcity:[0,0,'evMX','aptMX'],mxcol:['kirMX','kirMX','evMX','aptMX',['kirI']],mxkoloni:['kirMX','kirI','evMX','aptMX',['kirMX','kirA']],mxsahil:['kir1','kirA','evMX evES','aptMX aptES',['kir2']],mxtropik:['orman1','kir2','evMX','aptMX',['kirA']],
uscity:[0,0,'evUS','aptUS'],usdogu:['kirHU','kir2','evUS','aptUS',['kirHU']],usova:['kirUS','kirUS','evUS','aptUS',['kirI','tarla1']],usguney:['kir1','kir2','evUS','aptUS',['kirUS']],uscol:['kirMX','kirMX','evMX evUS','aptUS',['kirD']],usdag:['kirK','kirK','evKA evUS','aptUS',['kirD']],uscali:['kir1','kirA','evUS evES','aptUS aptES',['kirUZ']],uskuzey:['kirK','kirK','evUS evKA','aptUS',['kir2']]};
Object.keys(AR3U).forEach(r=>{const q=AR3U[r];q[2]=q[2].split(' ');q[3]=q[3].split(' ');q[4]=(q[4]||[]).filter(x=>x!='kubbe0');if(q[0])AR3B[r]=q});
/* 26.12: ülke kodu (bölge adından) + ülkeye özel parçalar: sk meydan, sy simge yapı, ku gökdelen, ho otel. Bunlar takımla inmez; gerektiği an tek tek iner (A.iste), gelene kadar ortak parça durur */
const AR3CC=(()=>{const m={};'alfold balaton dunantul hegyvidek budapest'.split(' ').forEach(r=>m[r]='HU');'step polissia podillia karpaty chornomor kyiv'.split(' ').forEach(r=>m[r]='UA');'kueste norddt mitteldt rhein alpen deustadt'.split(' ').forEach(r=>m[r]='DE');Object.keys(AR3U).forEach(r=>{if(!m[r])m[r]=r.slice(0,2).toUpperCase()});return r=>m[r]||'TR'})();
const ar3Oz=(t,reg)=>{const A=window.__AR3,a=t+AR3CC(reg);return A&&A.iste&&A.M[a]&&A.iste(a+AX)?a:null};
/* bölgenin yabancı parçaları (gor3a.js yalnız bunları indirir) */
const ar3Par=r=>{const u=AR3U[r];return u?[u[0],u[1],...u[2],...u[3],...u[4]].filter((x,i,a)=>x&&a.indexOf(x)===i):[]};
const AR3F={park:'park',stadium:'saha1',market:'market',fuel:'yakit',villa:'villa2',port:'kiyi1',sea:'kiyi1',forest:'orman1',hill:'yamac1',slope:'yamac1',old:'harabe1',river:'dere1',road:'yol1',corner:'kose1',ind:'sanayi1',center:'merkez1',field:'tarla1'};
/* arsadaki işletme (h108): kendi parçası `is_<tür>` tek tek iner; inene kadar boş arsa */
const ar3Is=o=>{const A=window.__AR3,a='is_'+(o.isl==='ik'?'yazilim':o.isl);return A&&A.iste&&A.M[a]&&(A.iste(A.M[a+AX]?a+AX:a)||A.U[a])?a:null};
function ar3Ad(o){if(o.isl){const a=ar3Is(o);if(a)return a}const h=hash('a3'+(o.id||'')),b=o.bld,s=L=>L[h%L.length],B=AR3B[o.reg];if(b){const p=b.ph==null?3:b.ph,n=b.nf||5;if(p<3)return'ins'+(p+1);if(b.sk&&(b.t=='villa'||!{kule:1,otel:1,avm:1,ciftlik:1}[b.t]))return ar3Stil(b,h);
  const U=AR3U[o.reg],hz=h>>>4;switch(b.t){case'villa':if(U)return U[2][hz%U[2].length];return s(['villa1','villa2','villa3']);case'kule':return p==3&&!b.sk&&ar3Oz('ku',o.reg)||'kule';case'otel':return !b.sk&&ar3Oz('ho',o.reg)||(n>8?'otel2':'otel');case'avm':return s(['avm','avm2']);case'ciftlik':return'ciftlik'}
  if(U){if(n<=2)return U[2][hz%U[2].length];if(n<=7&&(hz&7)<6)return U[3][hz%U[3].length]}return n<=3?s(['apt4','apt5']):n<=5?s(['apt1','apt3']):n<=7?s(['apt2','apt6']):'apt7'}
 if(o.own&&o.own.st=='yok')return s(['park',B?B[1]:'park']);if(AR3F[o.feat])return AR3F[o.feat];return o.neglect?'bos3':s(B?['bos1','bos2',B[0],B[0]]:['bos1','bos2','bos1'])}
/* çevre hücresi: bölge kırı; şehirde arkada apartmanlar, önde alçak yapılar (arsaları kapatmasın) */
function ar3Cev(o,h,on,d,dev){const B=AR3B[o.reg],U=AR3U[o.reg],hz=h>>>5;if(U){const ev=U[2][hz%U[2].length],ap=U[3][hz%U[3].length];if(!B)return on?[ev,'park',ev,'market',ev][h%5]:[ap,'kom2',ap,'park',ap][h%5];if(d==1&&dev>.25&&h%3==0)return ev;const e=U[4];return h%5<3||!e.length?U[1]:e[hz%e.length]}if(!B)return on?['villa2','park','villa3','villa1','kir1'][h%5]:['kom1','kom2','kom3','apt5','park'][h%5];
 if(d==1&&dev>.25&&h%3==0)return on?['villa2','villa3'][h%2]:['apt4','apt5','villa2'][(h>>>3)%3];return h%5<3?B[1]:'kir'+(1+h%3)}
const ar3Im=(A,ad,x,y,k)=>{const n=[ad+AX,ad+AX.replace('-k',''),ad].find(a=>A.U[a])||ad,m=A.M[n];if(!m||!A.U[n])return'';const H=m[1],q=360/509.12*k;return'<image href="'+A.U[n]+'" x="'+(x-260*q).toFixed(1)+'" y="'+(y-(H-150)*q).toFixed(1)+'" width="'+(520*q).toFixed(1)+'" height="'+(H*q).toFixed(1)+'"/>'};
/* bina varken arka kenarlar ince (binanın önünden geçmesin), ön iki kenar tam */
function ar3Kenar(o,dolu){const own=o.own||{},st=own.st,me=st=='benim',col=me?'#2fe0a0':st=='rakip'?(own.c||'#e0604a'):st=='satilik'?'#f2c14e':null,m=.015,q=[P(m,m),P(1-m,m),P(1-m,1-m),P(m,1-m)];let s='';
 if(col){const w=me?6.5:3.6,on=pts([q[3],q[2],q[1]]),ar=pts([q[3],q[0],q[1]]);
  if(!dolu)s+='<polygon points="'+pts(q)+'" fill="'+col+'" fill-opacity="'+(me?.2:.1)+'"/>';
  if(me)s+='<polyline points="'+on+'" fill="none" stroke="'+col+'" stroke-opacity=".32" stroke-width="16" stroke-linejoin="round"/>';
  const yr=(a,b)=>[a[0]+(b[0]-a[0])*.3,a[1]+(b[1]-a[1])*.3];s+=(dolu?'<path d="M'+pts([q[3]])+'L'+pts([yr(q[3],q[0])])+'M'+pts([q[1]])+'L'+pts([yr(q[1],q[0])])+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>':'<polyline points="'+ar+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round"/>')+'<polyline points="'+on+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'}
 if(o.hl)s+='<polygon points="'+pts(q)+'" fill="#ffffff" fill-opacity="'+(dolu?.06:.16)+'" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"><animate attributeName="stroke-opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></polygon>';return s}
const ar3Fl=()=>{const M=v=>'<filter id="ar3n" color-interpolation-filters="sRGB"><feColorMatrix values="'+v+'"/></filter>',g=AX.indexOf('-g')>=0;
 return NIGHT&&!g?M('.34 .06 .02 0 0  .05 .40 .04 0 .005  .08 .20 .40 0 .025  0 0 0 1 0'):ar3Kar()&&AX.indexOf('-k')<0&&!g?M('.62 .30 .12 0 .16  .26 .66 .12 0 .17  .26 .34 .46 0 .20  0 0 0 1 0'):SEA==2&&!NIGHT?M('.62 .46 -.08 0 .01  .16 .80 .04 0 0  .02 .16 .80 0 0  0 0 0 1 0'):SEA==0&&!NIGHT?M('.97 .03 0 0 0  0 1.05 0 0 .005  0 .04 .96 0 0  0 0 0 1 0'):''}
/* tasarım (oyuncunun projesi): stil/cephe/çatı/kat → en yakın 3D bina; duvar rengi mk_ maskesiyle boyanır. [parça, cephe, çatı, kat, stiller] */
const AR3SA=[['apt1','paint','gable',6,'klasik site'],['apt2','paint','flat',8,'modern site'],['apt3','paint','gable',5,'villa klasik'],['apt4','paint','gable',4,'klasik villa'],['apt5','paint','hip',4,'villa site'],['apt6','paint','flat',7,'site tatil klasik'],['apt7','paint','flat',11,'modern cam'],['aptFR','stone','hip',6,'tas tarihi yali'],['aptRU','stone','hip',6,'avlu bazalt'],['aptPN','paint','flat',8,'egeevi modern'],['aptGB','brick','hip',5,'loft tarihi'],['aptES','wood','gable',6,'ahsap yayla yali'],['aptDE','paint','gable',6,'tarihi egimli'],['aptCM','glass','flat',5,'cam loft'],['kule','glass','flat',14,'cam'],['otel','stone','flat',8,'avlu bazalt tatil']],
AR3SV=[['villa1','paint','hip',2,'villa modern tatil'],['villa3','paint','hip',2,'cam site tatil'],['villa2','brick','hip',2,'villa klasik'],['evES','paint','gable',2,'egeevi tarihi avlu'],['evFW','paint','gable',2,'tarihi egimli klasik'],['evHU','paint','gable',1,'avlu klasik'],['evPR','stone','hip',2,'tas avlu'],['evSC','stone','gable',1,'bazalt tas'],['evGB','brick','gable',2,'loft site'],['evEN','brick','gable',1,'loft bazalt'],['evAL','wood','gable',2,'yayla ahsap'],['evKA','wood','gable',2,'ahsap yali'],['evRU','wood','hip',1,'yali yayla']];
const AR3RF={flat:0,garden:0,pent:0,gable:1,hip:1.4};
/* 30.12: oyuncu tasarım seçmediyse (b.au) bölge stili tek başına belirlemesin (bir ilde hep aynı 2 bina çıkıyordu): stile yakın bütün modellerden arsaya göre biri */
function ar3Stil(b,h){if(b.au){const v=b.t=='villa',n=v?2:b.nf||5,L=(v?AR3SV:AR3SA).filter(m=>!/kule|otel/.test(m[0])&&(v||Math.abs(m[3]-n)<=3||(n>9&&m[3]>=7))),q=L.filter(m=>m[4].split(' ').includes(b.sk)),W=L.concat(q,q);return W[(b.au>>>3)%W.length][0]}const v=b.t=='villa',n=v?2:b.nf||5;let e=null,ep=-99;(v?AR3SV:AR3SA).forEach((m,i)=>{const p=(m[1]==b.fc?4:0)+(3-3*Math.min(1,Math.abs((AR3RF[m[2]]||0)-(AR3RF[b.rf]||0))))+((x=>x<0?0:x?2.6:4)(m[4].split(' ').indexOf(b.sk)))-(v?0:Math.abs(m[3]-n)*.55)+((h+i*7)%5)*.02;if(p>ep){ep=p;e=m[0]}});return e}
/* duvar boyası: rengi resmin ışığını bozmadan verir */
let ar3N=0;function ar3Boya(A,ad,b,x,y,k){const c=b.co&&DP[b.co],m=A.M['mk_'+ad],u=A.U['mk_'+ad],M0=A.M[ad];if(!c||!m||!u||!M0)return'';const q=360/509.12*k,H=M0[1],id='ar3m'+(++ar3N),g='x="'+(x-260*q).toFixed(1)+'" y="'+(y-(H-150)*q).toFixed(1)+'" width="'+(520*q).toFixed(1)+'" height="'+(H*q).toFixed(1)+'"',w=typeof c=='string'?c:c.w||c[0];
 return'<mask id="'+id+'" maskUnits="userSpaceOnUse" '+g+'><image href="'+u+'" '+g+' preserveAspectRatio="none"/></mask><rect '+g+' mask="url(#'+id+')" fill="'+w+'" style="mix-blend-mode:color" opacity=".85"/><rect '+g+' mask="url(#'+id+')" fill="'+w+'" style="mix-blend-mode:multiply" opacity=".55"/>'}
const ar3Top=o=>{const A=window.__AR3,m=A&&A.M[ar3Ad(o)];return m?187-(m[1]-150)*.7071:60};
function ar3Draw(A,o){const ad=ar3Ad(o),dolu=!!o.bld||/^is_|villa|market|park|sanayi|yakit|yamac|saha|kardeniz|harabe/.test(ad),b=o.own||{};let s='<g'+(o.bare?'':ar3Fl()?' filter="url(#ar3n)"':'')+'>'+ar3Im(A,ad,190,187,1)+(o.bld&&o.bld.co&&(o.bld.ph==null||o.bld.ph>=3)?ar3Boya(A,ad,o.bld,190,187,1):'')+'</g>'+ar3Kenar(o,dolu);
 if(b.boss||b.offer)s+=marks(Object.assign({},b,{st:b.st=='bos'?'yok':b.st}),b.boss);return s}
/* 25.12: boş arsanın sınırı (kartta): ince parlak çizgi + köşe kazıkları */
const ar3Sinir=()=>{const m=.075,q=[P(m,m),P(1-m,m),P(1-m,1-m),P(m,1-m)];return'<g><polygon points="'+pts(q)+'" fill="#fff" fill-opacity=".05" stroke="#0b1a16" stroke-opacity=".35" stroke-width="4.2" stroke-linejoin="round"/><polygon points="'+pts(q)+'" fill="none" stroke="#eafff6" stroke-width="1.7" stroke-dasharray="9 5" stroke-linejoin="round"/>'+q.map(c=>'<path d="M'+c[0].toFixed(1)+' '+c[1].toFixed(1)+'v-11" stroke="#f4f1e6" stroke-width="2.4" stroke-linecap="round"/><path d="M'+c[0].toFixed(1)+' '+(c[1]-11).toFixed(1)+'l8 2.6l-8 2.6z" fill="#2fe0a0"/>').join('')+'</g>'};
/* tek arsa resmi (kart, küçük resim): çevresinde kır hücreleri */
/* 27.12: yüksek bina (kule, gökdelen) uzaktan gösterilir → çevresinde daha çok hücre (arkada/önde) */
const UZK=[],YKN=[];for(let t=-7;t<=2;t++)for(let i=-6;i<=5;i++){const j=t-i;if((i||j)&&Math.abs(i-j)<=3)(t<0||t==0?UZK:YKN).push([i,j])}
function ar3Sahne(A,o){const f=ar3Fl(),h=hash('ks'+(o.id||'')),zn=NIGHT?'#18221f':SEA==3&&REG.snow?'#a9b4b8':'#46522e',N=(L)=>L.map(([i,j],n)=>ar3Im(A,(o.feat=='sea'||o.feat=='port')&&i>0&&A.U.deniz?'deniz':(i>0||j>0?(AR3B[o.reg]||[0,'park'])[1]:ar3Cev(o,hash('kc'+h+i+j),0,2,0)),190+(i-j)*180,187+(i+j)*90,1)).join('');
 const ex=o.bld&&(o.bld.t=='kule'||(o.bld.nf||0)>6)?90:o.bld?30:0,hv=!o.thumb?wxHtml(wxKinds(REG),o.id||o.seed||''):'',vb=o.thumb?(20-ex*.3)+' '+(66-ex)+' '+(340+ex*.6)+' '+(226+ex):(14-ex*.05)+' '+(34-ex)+' '+(VW-28+ex*.1)+' '+(259+ex);
 const yk=!!o.bld&&ar3Top(o)<-20;const g=ar3Draw(A,Object.assign({},o,{bare:true}))+(o.thumb||o.bld||o.isl||(o.own&&/benim|rakip|satilik/.test(o.own.st))?'':ar3Sinir()),sv='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" width="100%" role="img" style="display:block"><defs>'+f+'</defs><rect x="-200" y="-300" width="800" height="900" fill="'+zn+'"/><g'+(f?' filter="url(#ar3n)"':'')+'>'+N(yk?UZK:[[-2,-2],[-2,-1],[-1,-2],[-2,0],[0,-2],[-1,-1],[0,-1],[-1,0],[1,-1],[-1,1]])+g+N(yk?YKN:[[1,0],[0,1],[1,1]])+'</g>'+((PH==1||PH==3)?'<rect x="-200" y="-300" width="800" height="900" fill="'+(PH==1?'#ff7a2a':'#ff9ec4')+'" fill-opacity=".14"/>':'')+'</svg>';
 return hv?'<div class="isop" style="position:relative;line-height:0">'+sv+hv+'</div>':sv}
/* 27.12: 3D parçalar inerken eski düz çizim GÖRÜNMEZ: ülkenin bulanık manzarası durur, parça gelince `tazele()` yerine asıl resmi koyar (A.bek: iniyor ve hata yok) */
const BEKO={};let BEKN=0;const ar3Bek=o=>{const A=typeof window!='undefined'&&window.__AR3;return!!(A&&A.bek&&!o.bare&&!o.v2d&&!(o.bld&&o.bld.win&&!o.a3)&&A.bek(o.reg))};
const bekSvg=(vb,cls,ek)=>{const L=window.__MZL||{},v=vb.split(' '),cc=AR3CC(ek.reg),lq=L[cc]||L.TR,r='x="'+v[0]+'" y="'+v[1]+'" width="'+v[2]+'" height="'+v[3]+'"';return'<svg xmlns="http://www.w3.org/2000/svg" '+cls+' viewBox="'+vb+'" width="100%" role="img" style="display:block"><rect '+r+' fill="#46522e"/>'+((/isod/.test(cls)&&window.__MHL)||lq?'<image href="'+(/isod/.test(cls)&&window.__MHL||'data:image/webp;base64,'+lq)+'" '+r+' preserveAspectRatio="xMidYMid slice"/>':'')+(ek.night?'<rect '+r+' fill="#0a1424" fill-opacity=".62"/>':'')+'</svg>'};
function bekle(o){const k='b'+(++BEKN);BEKO[k]=o;const ex=o.bld?30:0;return bekSvg(o.thumb?(20-ex*.3)+' '+(66-ex)+' '+(340+ex*.6)+' '+(226+ex):'14 34 '+(VW-28)+' 259','data-arw="'+k+'"',o)}
function tazele(){document.querySelectorAll('svg[data-arw]').forEach(e=>{const o=BEKO[e.dataset.arw];if(!o||ar3Bek(o))return;delete BEKO[e.dataset.arw];const t=document.createElement('div');t.innerHTML=draw(o);const n=t.firstElementChild,s=n.tagName=='svg'?n:n.querySelector('svg');['style','preserveAspectRatio'].forEach(a=>{if(e.hasAttribute(a))s.setAttribute(a,e.getAttribute(a))});e.replaceWith(n)});const K=Object.keys(BEKO);if(K.length>400)K.forEach(k=>{if(!document.querySelector('[data-arw="'+k+'"]'))delete BEKO[k]})}
function draw(o){if(ar3Bek(o))return bekle(o);ANIM=!CALM()&&!o.thumb&&!o.calm;PH=o.night?2:(o.ph||0);WR=rng(hash('wr'+(o.id||'')));NOSEA=o.nosea!=null?!!o.nosea:(o.feat?o.feat!='sea':false);UUMIN=0;UVMIN=0;RF='';NIGHT=!!o.night;SEA=o.sea==null?1:o.sea;REG=REGS[o.reg]||REGS.ic;R=rng(hash(String(o.id||'1.1.1')+'|'+o.reg));PL=[];UMAX=1;TOPZ=0;O=[];F='';BK='';SKY='';
 const A3=!o.v2d&&!(o.bld&&o.bld.win&&!o.a3)&&AR3(o);if(A3)return o.bare?ar3Draw(A3,o):ar3Sahne(A3,o);
 const b=o.bld||null,own=o.own||{st:'bos'};DECOH=own.st=='yok';if(b)PL.push([.5,.5,.27,1]);else PL.push([.5,.5,.22,1]);if(b)exG(b);
 const g=grassOf(REG.g);feature(o.feat,b);if(!(FEATS[o.feat]&&!b))REG.f(b);life(o,b);seasonDeco(o,b);if(o.neglect&&!b&&!FEATS[o.feat])fNeglect(o);
 const TH=o.bare?6:7;
 let s=o.bare?'':sky(REG.sky)+BK+groundBase(g,REG,o.reg,o.id||o.seed,o.thumb)+el(X0,Y0+W/4+TH+3,W*.43,W*.12,'#000000',.28)+kerb(TH);
 s+=poly([P(0,1),P(1,1),P(1,1,-TH),P(0,1,-TH)],REG.side[0])+poly([P(1,0),P(1,1),P(1,1,-TH),P(1,0,-TH)],REG.side[1]);
 s+=poly([P(0,1),P(1,1),P(1,1,-3),P(0,1,-3)],sh(g,.85))+poly([P(1,0),P(1,1),P(1,1,-3),P(1,0,-3)],sh(g,.7));
 for(let i=1;i<3;i++){const z=-TH*i/3;s+=ln(P(0,1,z),P(1,1,z),'#000000',.5,.12)+ln(P(1,0,z),P(1,1,z),'#000000',.5,.12)}
 s+=poly([P(0,0),P(1,0),P(1,1),P(0,1)],g);grassTex(g,SEA==3&&REG.snow?0:(o.thumb||o.bare)?14:70);if(SEA==3&&REG.snow){const q=rng(5);for(let i=0;i<30;i++){const[x,y]=P(q(),q(),0);s+=el(x,y,3+q()*4,1+q(),'#ffffff',.5)}}
 s+=F+RF+border(own.st,own.c,o.hl);if(b)add(1.36,building(b));O.sort((a,c)=>a.k-c.k).forEach(x=>s+=x.s);
 s+=marks(own,own.boss)+(o.bare?'':SKY);
 if(o.bare)return s;
 const ex=Math.max(0,Math.ceil(TOPZ-(Y0+W/4-16)));
 if(NIGHT)s+='<rect width="'+VW+'" height="'+VH+'" fill="#0a1a33" fill-opacity=".12"/>';
 if(PH==1||PH==3)s+='<rect width="'+VW+'" height="'+VH+'" fill="'+(PH==1?'#ff7a2a':'#ff9ec4')+'" fill-opacity="'+(PH==1?.16:.12)+'" pointer-events="none"/>';
 const WXH=!o.thumb?wxHtml(wxKinds(REG),o.id||o.seed||''):'';
 if(ex)s='<rect y="'+(-ex)+'" width="'+VW+'" height="'+(ex+2)+'" fill="'+(NIGHT?'#060c16':REG.sky[0])+'"/>'+s;
 const vb=o.thumb&&!ex?'28 70 324 216':'0 '+(-ex)+' '+VW+' '+(VH+ex);
 const sv='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" width="100%" role="img" style="display:block">'+s+'</svg>';
 return WXH?'<div class="isop" style="position:relative;line-height:0">'+sv+WXH+'</div>':sv}
/* ---------- mahalle çevresi: bölgeye göre doğa (deniz / orman / dağ eteği / şehir silüeti) ---------- */
const NATR={
 akdeniz:{hl:['#7d9bb5','#6a89a4',50,28,1],tr:[['palm',3],['citrus',3],['pine',4]],dn:14},
 ege:{hl:['#9aa98a','#869676',34,22,0],tr:[['olive',7],['pine',3]],dn:14},
 marmara:{hl:['#7fa38a','#6a9076',32,20,0],tr:[['pine',4],['dec',6]],dn:13},
 karadeniz:{hl:['#3e7a4c','#2f6a3c',60,34,1],tr:[['spruce',5],['dec',3],['pine',2]],dn:24,mist:1},
 ic:{hl:['#c9b383','#b49d70',22,14,1],tr:[['poplar',6],['dec',4]],dn:6,field:1},
 kapadokya:{hl:['#d6b58a','#c19c70',40,26,1],tr:[['dec',10]],dn:4,fairy:10},
 dogu:{hl:['#8fa1b3','#7a8da0',68,38,2],tr:[['pine',8],['rock',3]],dn:12},
 guneydogu:{hl:['#c8a674','#b08f60',32,22,0],tr:[['pist',6],['rock',4]],dn:9},
 sehir:{sky:1,tr:[['dec',10]],dn:6},
 alfold:{hl:['#cdb985','#b9a472',14,10,0],tr:[['poplar',6],['dec',4]],dn:5,field:1},
 balaton:{hl:['#6f9a6a','#5e8a5c',36,22,0],tr:[['dec',6],['poplar',3]],dn:12},
 dunantul:{hl:['#86a872','#739962',30,20,0],tr:[['dec',8],['poplar',2]],dn:12},
 hegyvidek:{hl:['#557a5a','#46694c',62,36,1],tr:[['spruce',4],['dec',6]],dn:22,mist:1},
 budapest:{sky:1,tr:[['dec',10]],dn:6},
 step:{hl:['#d2bd82','#bda96f',14,10,0],tr:[['poplar',6],['dec',4]],dn:5,field:1},
 polissia:{hl:['#4f7a52','#3f6a45',30,18,0],tr:[['pine',5],['birch',4],['dec',1]],dn:22,mist:1},
 podillia:{hl:['#86a872','#739962',30,20,0],tr:[['dec',7],['birch',1],['poplar',2]],dn:12},
 karpaty:{hl:['#4a7050','#3a6044',70,40,2],tr:[['spruce',7],['dec',3]],dn:24,mist:1},
 chornomor:{hl:['#7d9bb5','#6a89a4',40,24,1],tr:[['poplar',4],['dec',4],['pine',2]],dn:12},
 kyiv:{sky:1,tr:[['dec',8],['birch',2]],dn:6},
 kueste:{hl:['#7d9bb5','#6a89a4',20,14,0],tr:[['pine',4],['birch',3],['dec',3]],dn:10},
 norddt:{hl:['#9ab878','#86a866',14,10,0],tr:[['dec',6],['birch',4]],dn:6,field:1},
 mitteldt:{hl:['#5a8a58','#4a7a4a',44,26,0],tr:[['spruce',5],['dec',5]],dn:20,mist:1},
 rhein:{hl:['#86a872','#739962',36,22,0],tr:[['dec',8],['poplar',2]],dn:12},
 alpen:{hl:['#6a8aa0','#56768c',86,44,2],tr:[['spruce',8],['dec',2]],dn:24,mist:1},
 deustadt:{sky:1,tr:[['dec',10]],dn:6},
 escosta:{hl:['#7d9bb5','#6a89a4',40,24,0],tr:[['palm',4],['pine',4],['citrus',2]],dn:12},
 esnorte:{hl:['#4c8a52','#3c7844',50,30,0],tr:[['dec',6],['pine',4]],dn:20,mist:1},
 esmeseta:{hl:['#cdb47a','#b89f66',16,10,0],tr:[['olive',4],['dec',3],['poplar',3]],dn:5,field:1},
 esandal:{hl:['#b7a56c','#a08e58',30,20,0],tr:[['olive',8],['pine',2]],dn:15},
 espirin:{hl:['#8291a0','#6b7a8a',84,42,2],tr:[['spruce',6],['pine',4]],dn:22,mist:1},
 escity:{sky:1,tr:[['dec',7],['palm',3]],dn:6},
 frmanche:{hl:['#7d9bb5','#6a89a4',18,12,0],tr:[['pine',5],['dec',5]],dn:10},
 frprov:{hl:['#b0a894','#98907c',38,24,0],tr:[['olive',4],['pine',5],['poplar',1]],dn:11},
 frvigne:{hl:['#86a872','#739962',26,18,0],tr:[['dec',7],['poplar',3]],dn:12},
 frplaine:{hl:['#a8bc78','#94aa66',14,10,0],tr:[['poplar',5],['dec',5]],dn:6,field:1},
 fralpes:{hl:['#7a92a8','#64809a',96,40,2],tr:[['spruce',8],['dec',2]],dn:24,mist:1},
 frcity:{sky:1,tr:[['dec',10]],dn:6},
 gbcoast:{hl:['#7d9bb5','#6a89a4',22,14,0],tr:[['dec',6],['pine',4]],dn:8},
 gbgreen:{hl:['#6fa65e','#5f9650',22,14,0],tr:[['dec',10]],dn:13},
 gbmoor:{hl:['#8a7f8c','#776c7a',34,20,0],tr:[['dec',5],['pine',4],['rock',1]],dn:8,mist:1},
 gbhigh:{hl:['#5f7f6a','#4c6c5a',74,36,1],tr:[['pine',6],['spruce',3],['rock',1]],dn:15,mist:1},
 gbcity:{sky:1,tr:[['dec',10]],dn:7},
 rucentral:{hl:['#6a9a5a','#5a8a4c',22,14,0],tr:[['birch',7],['spruce',3]],dn:18},
 rutaiga:{hl:['#3f6a4a','#32583c',48,30,0],tr:[['spruce',7],['birch',3]],dn:28,mist:1},
 rusouth:{hl:['#cdb97c','#b8a468',12,9,0],tr:[['poplar',7],['dec',3]],dn:5,field:1},
 rucauc:{hl:['#7d8ea2','#68798e',92,44,2],tr:[['pine',5],['dec',4],['rock',1]],dn:13},
 ruarctic:{hl:['#a2b4c4','#8da0b2',40,24,2],tr:[['spruce',7],['rock',3]],dn:6,mist:1},
 rucoast:{hl:['#6a8f72','#587d62',44,26,0],tr:[['pine',4],['dec',4],['poplar',2]],dn:14},
 rucity:{sky:1,tr:[['dec',6],['birch',4]],dn:6},
 prestij:{sky:1,tr:[['palm',6],['bush',4]],dn:8}};
/* 26.12: BAE, Meksika, ABD — 3D parçalar inene kadarki düz çizim; en yakın bölgeden türetilir */
for(const[n,k,o]of[['aecity','sehir',{snow:0}],['aecol','guneydogu',{snow:0,g:['#d8bd84','#dcc188','#d2b67c','#d6bb84'],side:['#b8935e','#97764a'],sky:['#8cc4e6','#f0e4c8']}],['aesahil','akdeniz',{snow:0,g:['#d6c08c','#dac48e','#cfb880','#d4bf8c']}],['aedag','guneydogu',{snow:0,g:['#b8a07c','#bca47e','#b09874','#b49c78']}],
 ['mxcity','sehir',{snow:0}],['mxcol','kapadokya',{snow:0,g:['#c8a868','#ccab6a','#c0a060','#c4a566']}],['mxkoloni','esmeseta',{snow:0}],['mxsahil','escosta',{snow:0}],['mxtropik','karadeniz',{snow:0}],
 ['uscity','sehir',{}],['usdogu','mitteldt',{}],['usova','norddt',{}],['usguney','gbgreen',{snow:0}],['uscol','kapadokya',{snow:0,g:['#c49a68','#c89e6a','#bc9260','#c09666']}],['usdag','espirin',{}],['uscali','escosta',{snow:0}],['uskuzey','rutaiga',{}]]){REGS[n]=Object.assign({},REGS[k],o);if(HS[k])HS[n]=HS[k];if(NATR[k])NATR[n]=NATR[k]}
/* ---------- mahalle çevresi: aynı ızgarada devam eden komşu sokaklar ---------- */
const TREEF={palm:(u,v,s)=>palm(u,v,s),citrus:(u,v,s)=>citrus(u,v,s),pine:(u,v,s)=>pine(u,v,s),olive:(u,v,s)=>olive(u,v,s),dec:(u,v,s)=>deciduous(u,v,s),spruce:(u,v,s)=>spruce(u,v,s),poplar:(u,v,s)=>poplar(u,v,s),pist:(u,v,s)=>pistachio(u,v,s),birch:(u,v,s)=>birch(u,v,s)};
function ringCell(city,NR,Rq,low,snow,kindPick){let s='';const pave=snow?'#e3e8ec':city?'#c3c7ca':'#b9b08f',lawn=snow?'#eef3f7':grassOf(REG.g);
 const tr=(u,v,sc)=>{const f=TREEF[kindPick()]||TREEF.dec;return f(u,v,sc)};const r=Rq(),items=[];
 s+=flat(0,0,1,1,pave)+flat(.06,.06,.94,.94,lawn);
 if(city){
  if(low||r<.3){ /* park */ s+=flat(.47,.06,.53,.94,pave)+flat(.06,.47,.94,.53,pave)+el(P(.5,.5)[0],P(.5,.5)[1],9,4.5,snow?'#cfd9e0':'#7fc4d8');for(let a=0;a<6;a++){const u=.15+(a%3)*.33,v=a<3?.22:.78;items.push([u+v,tr(u,v,.75+Rq()*.25)])}}
  else{ const n=2+Math.floor(Rq()*3),pal=['#e9e1d3','#d8cbb8','#cfd7dd','#e6d9c2','#c9d2da'];for(let q=0;q<n;q++){const bu=.1+(q%2)*.44,bv=.1+Math.floor(q/2)*.44,bw=.34,bd=.34,h=14+Rq()*30,w=pal[Math.floor(Rq()*5)],rf=Rq()<.5?sh(w,.82):'#9aa3ab';
    let b=box(bu,bv,bw,bd,h,sh(w,.95),sh(w,.8),rf);for(let z=5;z<h-2;z+=5)b+=ln(P(bu,bv+bd,z),P(bu+bw,bv+bd,z),sh(w,.62),.9,.55)+ln(P(bu+bw,bv,z),P(bu+bw,bv+bd,z),sh(w,.55),.9,.5);
    if(ONL())for(let z=5;z<h-2;z+=5)if(Rq()<.45)b+=ln(P(bu+bw*.2,bv+bd,z+1.5),P(bu+bw*.6,bv+bd,z+1.5),'!#ffd77a',1.2,.85);items.push([bu+bv+bw+bd,b])}}}
 else{
  const fc=snow?['#eef3f7','#dfe6ec']:[['#9fcf6a','#7fae4f'],['#e2c35a','#c6a23f'],['#a8804f','#8a6a40'],['#9fcf6a','#7fae4f']][SEA];
  if(r<.22&&!low){const c=fc[Math.floor(Rq()*2)];s+=flat(.06,.06,.94,.94,c);for(let q=1;q<8;q++)s+=ln(P(.06,.06+q*.11),P(.94,.06+q*.11),sh(c,.84),.8,.7)}
  else if(r<.7||low){for(let a=0;a<3;a++)for(let b=0;b<3;b++){const u=.2+a*.3+(Rq()-.5)*.06,v=.2+b*.3+(Rq()-.5)*.06;items.push([u+v,tr(u,v,.7+Rq()*.25)])}}
  else{s+=flat(.1,.1,.55,.5,snow?'#e3e8ec':'#c9b98d');items.push([.62,farHouse(.18,.18,Rq,['#e8dcc4','#e3b9a0','#d9c7a3'])]);for(let q=0;q<3;q++){const u=.65+Rq()*.25,v=.2+Rq()*.65;items.push([u+v,tr(u,v,.8)])}}}
 items.sort((a,b)=>a[0]-b[0]).forEach(x=>s+=x[1]);return s}
function ringLayer(o,X,NR,hasSea){const k=X.k,g=X.g,GP=X.GP,cols=X.cols,rows=X.rows,dz=T*k,city=!!NR.sky,snow=SEA==3&&REG.snow,Rq=rng(hash('ring|'+X.rk+'|'+(o.seed||'')+'|'+SEA+'|'+PH));
 const wt=NR.tr.reduce((a,b)=>a+b[1],0),kindPick=()=>{let r=Rq()*wt;for(const q of NR.tr){r-=q[1];if(r<=0)return q[0]}return NR.tr[0][0]};
 const iA=-2,iB=hasSea?cols-1:cols,jA=-2,jB=rows,S=1+g;
 const lane=snow?'#cfd6dc':city?'#4a4f57':'#6b6656';
 let B=poly([GP(iA*S-g/2,jA*S-g/2),GP((iB+1)*S-g/2,jA*S-g/2),GP((iB+1)*S-g/2,(jB+1)*S-g/2),GP(iA*S-g/2,(jB+1)*S-g/2)],lane),F='';
 const OV=poly([GP(iA*S-g/2,jA*S-g/2),GP((iB+1)*S-g/2,jA*S-g/2),GP((iB+1)*S-g/2,(jB+1)*S-g/2),GP(iA*S-g/2,(jB+1)*S-g/2)],'!'+X.haze,NIGHT?.3:.34);
 const cells=[];for(let i=iA;i<=iB;i++)for(let j=jA;j<=jB;j++){if(i>=0&&i<cols&&j>=0&&j<rows)continue;cells.push([i,j])}
 cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])).forEach(([i,j])=>{const front=i>=cols||j>=rows,low=front||(X.ent&&j>=rows&&Math.abs(i+.5-cols/2)<1.2);
  const x=(i-j)*150*S*k,y=(i+j)*75*S*k+dz,cell='<g transform="translate('+x.toFixed(1)+','+y.toFixed(1)+') scale('+k+')">'+ringCell(city,NR,Rq,low,snow,kindPick)+'</g>';
  if(front)F+=cell;else B+=cell});
 return{B:B+OV,F:F?'<g opacity=".72">'+F+'</g>':''}}
function nature(o,X){const k=X.k,rp=X.rp,su=X.su,sv=X.sv,cols=X.cols,rows=X.rows,e=.55,NR=NATR[X.rk]||NATR.ic;
 const mu=[su[0]*e,su[1]*e],mv=[sv[0]*e,sv[1]*e],ad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s],hs=k/.36*.85;
 const ent=X.ent,hasSea=(o.plots||[]).some(p=>p.feat=='sea'),Rn=rng(hash('nat|'+X.rk+'|'+(o.seed||'')+'|'+cols+'|'+rows+'|'+SEA));
 const E=[ad(ad(rp[0],mu,-1),mv,-1),ad(ad(rp[1],mu,1),mv,-1),ad(ad(rp[2],mu,1),mv,1),ad(ad(rp[3],mu,-1),mv,1)];
 let x0=Math.min(...E.map(p=>p[0])),x1=Math.max(...E.map(p=>p[0])),y1=Math.max(...E.map(p=>p[1])),y0=E[0][1]-((NR.hl?(NR.hl[2]+NR.hl[3])*hs:NR.sky?40*hs:20)+8);
 let W=null;if(hasSea){const a=ad(ad(rp[1],mv,-1.15),mu,.28),b=ad(ad(rp[2],mv,1.15),mu,.28);W=[a,b,ad(b,mu,2.3),ad(a,mu,2.3)];x1=Math.max(x1,W[2][0],W[3][0]);y1=Math.max(y1,W[2][1])}
 const g0=grassOf(REGS[X.rk]?REGS[X.rk].g:REGS.ic.g);
 const inner=NIGHT?mix(g0,'#070d17',.66):mix(g0,'#0c1716',.34),outer=NIGHT?'#070d17':'#0c1716';
 let back='',front='';const reg=REGS[X.rk]||REGS.ic;
 const fc=SEA==3?['#eef3f7','#d9e1e8']:[['#8fbf5a','#6f9f45'],['#dcb94f','#b8963a'],['#8a6a45','#6f5236'],['#eef3f7','#d9e1e8']][SEA];
 /* tarla şeritleri (iç anadolu) */
 const SD=[[rp[0],rp[1],mv,-1],[rp[0],rp[3],mu,-1],[rp[3],rp[2],mv,1],[rp[1],rp[2],mu,1]]; // [başlangıç, bitiş, dış yön, işaret]
 if(false&&NR.field){[0,1].forEach(si=>{const S=SD[si],n=5;for(let s=0;s<n;s++){const t0=s/n,t1=(s+1)/n,A=ad(S[0],[S[1][0]-S[0][0],S[1][1]-S[0][1]],t0),B=ad(S[0],[S[1][0]-S[0][0],S[1][1]-S[0][1]],t1);
  back+=poly([ad(A,S[2],S[3]*.22),ad(B,S[2],S[3]*.22),ad(B,S[2],S[3]*.98),ad(A,S[2],S[3]*.98)],s%2?fc[0]:fc[1])}})}
 /* dağ / tepe arkaplanı */
 if(NR.hl){const h=NR.hl,cap=h[4]==2||(h[4]==1&&SEA==3),n=11,H=[],sharp=h[4]==2;for(let i=0;i<n;i++){const t=(i+.5)/n,p=t<.5?ad(E[3],[E[0][0]-E[3][0],E[0][1]-E[3][1]],t*2):ad(E[0],[E[1][0]-E[0][0],E[1][1]-E[0][1]],t*2-1);
   if(hasSea&&t>.62){Rn();Rn();Rn();Rn();continue}H.push([p[0]+(Rn()-.5)*14*hs,p[1]+12*hs,(sharp?40+Rn()*24:(h[2]<40?54+Rn()*30:66+Rn()*44))*hs,(h[2]+Rn()*h[3])*hs*(1-Math.abs(t-.5)*.45)*(sharp?1:h[2]<40?1.5:.8)])}
  H.sort((a,b)=>a[1]-b[1]).forEach(q=>{back+=hill(q[0],q[1],q[2],q[3],h[0],h[1],cap)});
  if(NR.mist)for(let i=0;i<4;i++){const p=ad(E[0],[E[1][0]-E[3][0],E[1][1]-E[3][1]],(i-1.5)*.28);back+=el(p[0],p[1]-6*hs,50*hs,5*hs,'#ffffff',.2)}}
 /* deniz + kumsal (en sağ sütunda deniz kıyısı olan arsa varsa) */
 if(hasSea){const sa=ad(ad(rp[1],mv,-1.15),mu,.02),sb=ad(ad(rp[2],mv,1.15),mu,.02),gid='nw'+(++SKN),p0=ad(W[0],[W[1][0]-W[0][0],W[1][1]-W[0][1]],.5);
  back+='<defs><linearGradient id="'+gid+'" gradientUnits="userSpaceOnUse" x1="'+p0[0].toFixed(1)+'" y1="'+p0[1].toFixed(1)+'" x2="'+(p0[0]+mu[0]*2.3).toFixed(1)+'" y2="'+(p0[1]+mu[1]*2.3).toFixed(1)+'"><stop offset="0" stop-color="'+C('#58c3cf')+'"/><stop offset=".35" stop-color="'+C('#2f8cb4')+'"/><stop offset="1" stop-color="'+C('#16507c')+'"/></linearGradient></defs>'
   +poly([sa,sb,W[1],W[0]],'#dccfa6')+'<polygon points="'+pts(W)+'" fill="url(#'+gid+')"/>'+ln(W[0],W[1],'#ffffff',1.6,.55);
  const calm=CALM();for(let n=1;n<=3;n++){const d=.3+n*.5,A=ad(ad(rp[1],mv,-1.0),mu,d/e*e*0+d),B=ad(ad(rp[2],mv,1.0),mu,d);
   back+='<line x1="'+A[0].toFixed(1)+'" y1="'+A[1].toFixed(1)+'" x2="'+B[0].toFixed(1)+'" y2="'+B[1].toFixed(1)+'" stroke="'+C('#ffffff')+'" stroke-opacity="'+(.34-n*.04).toFixed(2)+'" stroke-width="1.3" stroke-dasharray="'+(9+n*2)+' '+(24+n*4)+'" stroke-linecap="round">'+(calm?'':'<animate attributeName="stroke-dashoffset" values="0;'+(-(33+n*6))+'" dur="'+(5+n)+'s" repeatCount="indefinite"/>')+'</line>'}
  [[.3,1.0,1,0],[.72,1.6,.8,1]].forEach(([a,d,s,y])=>{const p=ad(ad(rp[1],[rp[2][0]-rp[1][0],rp[2][1]-rp[1][1]],a),mu,d),kk=k*1.2*s;
   back+='<g transform="translate('+(p[0]-190*kk).toFixed(1)+','+(p[1]-187*kk).toFixed(1)+') scale('+kk.toFixed(3)+')"><g>'+boat(.5,.5,1,y)+(calm?'':'<animateTransform attributeName="transform" type="translate" values="0 0;0 -2.2;0 0" dur="'+(3.2+a*2).toFixed(1)+'s" repeatCount="indefinite"/>')+'</g></g>'})}
 /* ağaçlar / kayalar: dış halkada */
 const NTF={palm:s=>palm(.5,.5,s),citrus:s=>citrus(.5,.5,s),pine:s=>pine(.5,.5,s),olive:s=>olive(.5,.5,s),dec:s=>deciduous(.5,.5,s),spruce:s=>spruce(.5,.5,s),poplar:s=>poplar(.5,.5,s),pist:s=>pistachio(.5,.5,s),rock:s=>rock(.5,.5,s*1.7),bush:s=>bush(.5,.5,s*1.4,'#3f8f4a'),fairy:s=>fairy(.5,.5,s)};
 const wt=NR.tr.reduce((a,b)=>a+b[1],0),pick=()=>{let r=Rn()*wt;for(const q of NR.tr){r-=q[1];if(r<=0)return q[0]}return NR.tr[0][0]};
 const sw=[1.25,1.25,.55,hasSea?0:.55],sT=sw.reduce((a,b)=>a+b,0),items=[];const R0=R;R=Rn;
 const nT=NR.fairy||0;
 for(let i=0;i<nT;i++){let r=Rn()*sT,si=0;while(si<3&&r>sw[si]){r-=sw[si];si++}const S=SD[si],t=-.05+Rn()*1.1,d=.2+Rn()*.78,
   B=ad(S[0],[S[1][0]-S[0][0],S[1][1]-S[0][1]],Math.min(1,Math.max(0,t))),p=ad(B,S[2],S[3]*d),isF=NR.fairy&&i<NR.fairy;
   if(hasSea&&si==0&&t>.9)continue;if(ent&&Math.hypot(p[0]-ent[0],p[1]-ent[1])<1.5*(150*k*2.6))continue;
   const kind=isF?'fairy':pick(),sc=(.75+Rn()*.55)*(si>1?.8:1);items.push([p[0],p[1],kind,sc,si>1])}
 items.sort((a,b)=>a[1]-b[1]).forEach(q=>{const kk=k*1.5;const g='<g transform="translate('+(q[0]-190*kk).toFixed(1)+','+(q[1]-187*kk).toFixed(1)+') scale('+kk.toFixed(3)+')">'+NTF[q[2]](q[3])+'</g>';if(q[4])front+=g;else back+=g});
 R=R0;const RG=ringLayer(o,Object.assign({haze:NIGHT?'#0a1630':PH==1?'#ff8f4a':PH==3?'#ff9ec4':mix(reg.sky[1],'#0c1716',.25)},X),NR,hasSea);
 return{ringB:RG.B,ringF:RG.F,x0,x1,y0,y1,back,front,inner,outer,haze:NIGHT?'#0a1630':PH==1?'#ff8f4a':PH==3?'#ff9ec4':reg.sky[0],hasSea}}

/* ---------- mahalle girişi: yol + tabela, patron varsa heykel + bayrak ---------- */
const escT=t=>String(t||'').replace(/[&<>"]/g,'');
function statue(x,y,s,c){const f=(a,b)=>[x+a*s,y+b*s];let o=el(x+3*s,y+1.5*s,11*s,3.6*s,'#000000',.25)
 +poly([f(-8,0),f(0,4),f(0,-8),f(-8,-12)],'#b9b19f')+poly([f(0,4),f(8,0),f(8,-12),f(0,-8)],'#9a927f')+poly([f(-8,-12),f(0,-8),f(8,-12),f(0,-16)],'#d8d0bd')
 +poly([f(-7,-2.4),f(-1,.6),f(-1,-1.8),f(-7,-4.8)],'!'+c)+poly([f(-7,-5.6),f(-1,-2.6),f(-1,-3.4),f(-7,-6.4)],'!#f2c14e');
 const T=(a,b)=>f(a,b-12),G1='!#e6b84a',G2='!#b98a22';
 o+=poly([T(-3,0),T(-.4,.2),T(-.4,-9),T(-3,-9)],G2)+poly([T(.4,.2),T(3,0),T(3,-9),T(.4,-9)],G1)+poly([T(-3.7,-9),T(3.7,-9),T(3.1,-18),T(-3.1,-18)],G1)+poly([T(-3.7,-9),T(0,-9),T(0,-18),T(-3.1,-18)],G2,.55)
  +ln(T(3,-17),T(6.4,-24),G1,2*s*.9)+ln(T(-3,-17),T(-4.6,-10.5),G2,2*s*.9)+el(T(0,-21.4)[0],T(0,-21.4)[1],2.5*s,2.6*s,G1)+rc(T(5.2,-30)[0],T(5.2,-30)[1],3.6*s,4.4*s,'!#f2c14e')+poly([T(4.8,-30),T(7,-32.6),T(9.2,-30)],'!#d4a22a')
  +el(T(0,-21.4)[0],T(0,-21.4)[1]-2.7*s,2.6*s,1.2*s,'!#fff1c4',.5);
 return o+(NIGHT?el(x,y-18*s,18*s,22*s,'!#ffe7a8',.1):'')}
function gateFlag(x,y,s,c){const H=46*s,w=24*s,t=ANIM;let o=ln([x,y],[x,y-H],'#3a3f46',1.6*s)+el(x,y-H-1.2*s,1.8*s,1.8*s,'!#f2c14e');
 const A=[[0,0],[8,1.4],[16,-.6],[24,.6],[24,11],[16,10],[8,12],[0,10.6]],B=A.map(q=>[q[0],q[1]+(q[0]?(q[0]/8%2?-2.2:2.2):0)]),pt=a=>a.map(q=>(x+q[0]*s*w/(24*s)).toFixed(1)+','+(y-H+1+q[1]*s).toFixed(1)).join(' ');
 o+='<polygon points="'+pt(A)+'" fill="'+c+'">'+(t?'<animate attributeName="points" dur="1.6s" repeatCount="indefinite" values="'+pt(A)+';'+pt(B)+';'+pt(A)+'"/>':'')+'</polygon>';
 const cx=x+11*s,cy=y-H+6*s;o+=poly([[cx-4*s,cy+2*s],[cx-4*s,cy-1.4*s],[cx-2*s,cy+.4*s],[cx,cy-2.6*s],[cx+2*s,cy+.4*s],[cx+4*s,cy-1.4*s],[cx+4*s,cy+2*s]],'!#f2c14e');return o}
function gate(o,G){const k=G.k,GP=G.GP,g=G.g,sz=k/.36,ux=150*k,uy=75*k,B=GP(G.Uc,G.VM+.6),reg=REGS[o.reg]||REGS.ic,snow=SEA==3&&reg.snow;
 const a=[GP(G.Uc-g/2,G.VM-.1),GP(G.Uc+g/2,G.VM-.1),GP(G.Uc+g/2,G.VM+1.5),GP(G.Uc-g/2,G.VM+1.5)];
 const road=poly(a,snow?'#cfd6dc':'#4a4f57')+ln(GP(G.Uc,G.VM-.1),GP(G.Uc,G.VM+1.5),snow?'#9aa5ae':'#e9e3c9',1.1*sz,.5);
 const gw=.85,PLf=[B[0]-ux*gw,B[1]-uy*gw],PR=[B[0]+ux*gw,B[1]+uy*gw],H=30*sz,bh=21*sz,main=escT(o.name||'Mahalle').replace(/\s*mahallesi$/i,''),sub=/mahallesi$/i.test(o.name||'')?'MAHALLESİ':'',
  fs=Math.min(11.5,(2*ux*gw*.8)/(Math.max(4,main.length)*.6))*sz,cx=(PLf[0]+PR[0])/2,cy=(PLf[1]+PR[1])/2-H-bh/2;
 let s='';const post=P0=>rc(P0[0]-1.3*sz,P0[1]-H,2.6*sz,H,'#8a9096')+rc(P0[0]-.6*sz,P0[1]-H,1.2*sz,H,'#aab1b8',.7)+el(P0[0],P0[1],4*sz,1.6*sz,'#5d646a');
 s+=post(PLf)+post(PR);
 const bq=[[PLf[0],PLf[1]-H],[PR[0],PR[1]-H],[PR[0],PR[1]-H-bh],[PLf[0],PLf[1]-H-bh]];
 s+=poly([[bq[0][0],bq[0][1]+3*sz],[bq[1][0],bq[1][1]+3*sz],bq[1],bq[0]],'#5d646a')+poly(bq,'!#0f2b28')+'<polygon points="'+pts(bq)+'" fill="none" stroke="#2fe0a0" stroke-width="'+(1.4*sz).toFixed(2)+'" stroke-linejoin="round"/>';
 s+='<g transform="translate('+cx.toFixed(1)+' '+cy.toFixed(1)+') skewY(26.565)" font-family="system-ui,sans-serif" text-anchor="middle"><text y="'+(fs*.12-bh*.02).toFixed(1)+'" font-size="'+fs.toFixed(1)+'" font-weight="800" fill="#e8fff6">'+main+'</text>'+(sub?'<text y="'+(bh*.38).toFixed(1)+'" font-size="'+(5.2*sz).toFixed(1)+'" font-weight="700" fill="#7de3c4" letter-spacing="'+(1.3*sz).toFixed(1)+'">'+sub+'</text>':'')+'</g>';
 if(ONL())[PLf,PR].forEach(q=>{s+=el(q[0],q[1]-H-bh-2*sz,2.4*sz,1.6*sz,'!#ffe7a8')+el(q[0],q[1]-H-bh+8*sz,14*sz,9*sz,'!#ffe7a8',.14)});
 let L='',Rr='';const Sx=[B[0]-1.75*ux,B[1]-1.75*uy],Fx=[B[0]+1.75*ux,B[1]+1.75*uy];
 if(o.boss){const k2=sz*1.9;L=statue(Sx[0],Sx[1],k2/1.9*1.9,o.boss.c);Rr=gateFlag(Fx[0],Fx[1],sz*1.25,o.boss.c);
  const kx=cx,ky=cy-bh/2-9*sz,ks=1.6*sz;s+=el(kx,ky,12*ks,9*ks,'!#f2c14e',.16)+poly([[kx-6*ks,ky+4*ks],[kx-6*ks,ky-2*ks],[kx-3*ks,ky+1*ks],[kx,ky-4*ks],[kx+3*ks,ky+1*ks],[kx+6*ks,ky-2*ks],[kx+6*ks,ky+4*ks]],'!#f2c14e')+rc(kx-6*ks,ky+4*ks,12*ks,1.8*ks,'!#d4a22a')}
 else{[Sx,Fx].forEach(q=>{const[x,y]=q;L+=ln([x,y],[x,y-18*sz],'#3a4048',1.3*sz)+ln([x,y-18*sz],[x+4*sz,y-19*sz],'#3a4048',1.3*sz)+el(x+4*sz,y-18.5*sz,2*sz,1.3*sz,ONL()?'!#ffe7a8':'#c9ced4')+(ONL()?el(x+4*sz,y-6*sz,9*sz,4*sz,'!#ffe7a8',.18):'')})}
 return{road,gate:L+s+Rr}}
function district(o){if(ar3Bek(o))return'<div class="isow" style="position:relative">'+bekSvg('0 0 720 470','class="isod" data-vb="0 0 720 470"',o)+'</div>';const pl=(o.plots||[]).slice(),cols=o.cols||4,rows=Math.ceil(pl.length/cols),n0=pl.length,k=o.k||.36,g=.2,su=[150*(1+g)*k,75*(1+g)*k],sv=[-150*(1+g)*k,75*(1+g)*k];
 while(pl.length<cols*rows)pl.push({id:'park'+pl.length,own:{st:'yok'}});
 const pos=(i,j)=>[su[0]*i+sv[0]*j,su[1]*i+sv[1]*j];let minx=1e9,maxx=-1e9,maxy=-1e9;const cells=[];
 const slots=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)slots.push([i,j]);const right=slots.filter(x=>x[0]==cols-1),rest=slots.filter(x=>x[0]<cols-1);
 const order=pl.map((p,idx)=>idx).sort((a,b)=>((pl[b].feat=='sea')-(pl[a].feat=='sea'))||a-b);order.forEach((idx,n)=>{const p=pl[idx],sl=p.feat=='sea'&&right.length?right.shift():(rest.length?rest.shift():right.shift()),i=sl[0],j=sl[1],q=pos(i,j);cells.push({p,i,j,q});minx=Math.min(minx,q[0]+40*k);maxx=Math.max(maxx,q[0]+340*k);maxy=Math.max(maxy,q[1]+(262+T)*k)});
 const reg=REGS[o.reg]||REGS.ic;NIGHT=!!o.night;PH=o.night?2:(o.ph||0);SEA=o.sea==null?1:o.sea;REG=reg;
 const gk=g*k,dz=T*k,c0=pos(0,0),c1=pos(cols-1,0),c2=pos(cols-1,rows-1),c3=pos(0,rows-1);
 const rp=[[c0[0]+190*k,c0[1]+112*k-75*gk+dz],[c1[0]+340*k+150*gk,c1[1]+187*k+dz],[c2[0]+190*k,c2[1]+262*k+75*gk+dz],[c3[0]+40*k-150*gk,c3[1]+187*k+dz]];
 const bn=pl.slice(0,n0).filter(p=>p.bld).length,dev=n0?bn/n0:0;let inner='',tags='',HLS='';const TG=[],A30q=!!AR3(o);cells.sort((a,b)=>(a.i+a.j)-(b.i+b.j)).forEach(c=>{if(c.p.tag||(c.p.own&&c.p.own.n&&(c.p.own.st=='rakip'||c.p.own.st=='satilik')))TG.push([c.q[0]+190*k,c.q[1]+236*k,c.p]);const opt=Object.assign({reg:o.reg,sea:o.sea,night:o.night,ph:o.ph,dev:dev,bare:true,nosea:c.p.feat?c.p.feat!='sea':(o.coast?c.i<cols-1:true)},c.p,A30q?{hl:0}:{});if(A30q&&c.p.hl)HLS+='<g transform="translate('+c.q[0].toFixed(1)+','+c.q[1].toFixed(1)+') scale('+k+')" pointer-events="none"><polygon points="'+pts([P(.015,.015),P(.985,.015),P(.985,.985),P(.015,.985)])+'" fill="#fff" fill-opacity="'+(c.p.bld?.05:.13)+'" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></g>';inner+='<g transform="translate('+c.q[0].toFixed(1)+','+c.q[1].toFixed(1)+') scale('+k+')" data-cx="'+(c.q[0]+190*k).toFixed(1)+'" data-cy="'+(c.q[1]+150*k).toFixed(1)+'"'+(c.p.dim?' opacity=".38"':'')+' '+(pl.indexOf(c.p)<n0?'data-i="'+pl.indexOf(c.p)+'" style="cursor:pointer"':'')+'>'+draw(opt)+'</g>'});
 NIGHT=!!o.night;SEA=o.sea==null?1:o.sea;REG=reg;const GP0=(U,V)=>[190*k+(U-V)*150*k,112*k+(U+V)*75*k+dz],Uc=Math.floor(cols/2)*(1+g)-g/2,VM0=rows*(1+g)-g/2,A30=AR3(o),NT=A30?{x0:minx-60*k,x1:maxx+60*k,y0:-90*k,y1:maxy+60*k,back:'',ringB:'',ringF:'',front:'',inner:'#1b2a22',outer:'#0e1714',haze:'#0e1714'}:nature(o,{k,rp,su,sv,rk:o.reg,cols,rows,g,GP:GP0,ent:GP0(Uc,VM0+.6)}),pad=14,top=Math.min(-110*k,NT.y0),mx0=Math.min(minx,NT.x0),vbx=mx0-pad,vby=top,vw=Math.max(maxx,NT.x1)-mx0+pad*2,vh=Math.max(maxy,NT.y1)-top+pad;
 const u=Math.max(1,vw/(o.pxw||360));TG.forEach(([x,y,p])=>{const fs=8*u,h=fs*1.7,me=p.own&&p.own.st=='benim'&&p.tag,av=p.own&&p.own.n&&(p.own.st=='rakip'||p.own.st=='satilik')?badgeTx(p.own.n):'',ar=h*.7,tg=p.tag||'',w=tg?(tg.length*.6*fs*(me?1.12:1)+fs*1.3):0;if(av&&tg)x+=ar*.95;let g='<g class="tg" data-x="'+x.toFixed(1)+'" data-y="'+y.toFixed(1)+'"'+(p.dim?' opacity=".35"':'')+' pointer-events="none">';
 if(tg)g+='<rect x="'+(x-w/2).toFixed(1)+'" y="'+(y-h*.62).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(h/2).toFixed(1)+'" fill="'+(me?C('!#2fe0a0'):(p.tagc||'#0b1413'))+'" fill-opacity="'+(me?1:.9)+'" stroke="'+(me?'#ffffff':(p.tagb||'#2fe0a0'))+'" stroke-width="'+(u*(me?1.3:1)).toFixed(2)+'"/><text x="'+x.toFixed(1)+'" y="'+(y+fs*.3).toFixed(1)+'" text-anchor="middle" font-size="'+(fs*(me?1.12:1)).toFixed(1)+'" font-weight="'+(me?800:700)+'" fill="'+(me?'#06261c':(p.tagt||'#e8fff6'))+'" font-family="system-ui,sans-serif"'+(p.tagnt?' data-nt="1"':'')+'>'+tg+'</text>';
 if(av){const ax=tg?x-w/2-ar*.7:x,ay=y-h*.62+h/2,ac=C('!'+(p.own.c||'#e0604a'));g+='<circle cx="'+ax.toFixed(1)+'" cy="'+ay.toFixed(1)+'" r="'+ar.toFixed(1)+'" fill="'+ac+'" fill-opacity=".92" stroke="#0b1413" stroke-width="'+(u*1.2).toFixed(2)+'"/><text data-nt="1" x="'+ax.toFixed(1)+'" y="'+(ay+fs*.32).toFixed(1)+'" text-anchor="middle" font-size="'+(fs*(av.length>2?.72:.9)).toFixed(1)+'" font-weight="800" fill="#0c1517" font-family="system-ui,sans-serif">'+av+'</text>'}
 if(p.own&&p.own.tt){/* unvan bayrağı */const q=+p.own.tt[1],r=ar*.95,bx=(tg?x+w/2+r*.5:x+ar*1.05),by=y-h*.62-r*.7,cc=q==5?['#fff0b0','#d9981e']:q==4?['#e6d8ff','#8a5be0']:['#c6f6ff','#1f9ac0'];g+='<path d="M'+bx.toFixed(1)+' '+(by+r*2.1).toFixed(1)+'V'+(by-r*.9).toFixed(1)+'" stroke="#e8edf2" stroke-width="'+(u*1.4).toFixed(2)+'"/><path d="M'+bx.toFixed(1)+' '+(by-r*.9).toFixed(1)+'l'+(r*2).toFixed(1)+' '+(r*.62).toFixed(1)+'l'+(-r*2).toFixed(1)+' '+(r*.62).toFixed(1)+'z" fill="'+cc[0]+'" stroke="'+cc[1]+'" stroke-width="'+(u*1.3).toFixed(2)+'" stroke-linejoin="round"/>'}
 tags+=g+'</g>'});
 let pop='';if(o.pop){const c=cells.find(c=>pl.indexOf(c.p)===o.pop.i);if(c){const tx=c.q[0]+190*k,ty=c.q[1]+118*k,fs=8*u,nm=escT(o.pop.name),w=Math.max(11*fs,(nm.length*.62+5.2)*fs),h=3*fs,bx=tx-w/2,by=ty-h-.9*fs,col=o.pop.c||'#2fe0a0',an=CALM()?'':'<animateTransform attributeName="transform" type="scale" values="0;1.12;1" keyTimes="0;.6;1" dur=".38s" fill="freeze"/>';
  pop='<g class="tg" data-prof="1" data-x="'+tx.toFixed(1)+'" data-y="'+ty.toFixed(1)+'" style="cursor:pointer"><g transform="translate('+tx.toFixed(1)+' '+ty.toFixed(1)+')"><g>'+an+'<g transform="translate('+(-tx).toFixed(1)+' '+(-ty).toFixed(1)+')">'
  +'<ellipse cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" rx="'+(1.6*fs).toFixed(1)+'" ry="'+(.6*fs).toFixed(1)+'" fill="'+col+'" fill-opacity=".45"/>'
  +'<polygon points="'+(tx-.6*fs).toFixed(1)+','+(by+h-.4*fs).toFixed(1)+' '+(tx+.6*fs).toFixed(1)+','+(by+h-.4*fs).toFixed(1)+' '+tx.toFixed(1)+','+ty.toFixed(1)+'" fill="#0b1413" stroke="'+col+'" stroke-width="'+(.12*fs).toFixed(2)+'"/>'
  +'<rect x="'+bx.toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="'+(h/2).toFixed(1)+'" fill="#0b1413" fill-opacity=".96" stroke="'+col+'" stroke-width="'+(.14*fs).toFixed(2)+'"/>'
  +'<svg x="'+(bx+.3*fs).toFixed(1)+'" y="'+(by+.3*fs).toFixed(1)+'" width="'+(2.4*fs).toFixed(1)+'" height="'+(2.4*fs).toFixed(1)+'" viewBox="0 0 40 40" overflow="visible">'+avatar(o.pop.seed||nm,col,'100%').replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')+'</svg>'
  +'<text x="'+(bx+3.1*fs).toFixed(1)+'" y="'+(by+1.28*fs).toFixed(1)+'" font-size="'+fs.toFixed(1)+'" font-weight="800" fill="#e8fff6" font-family="system-ui,sans-serif" data-nt="1">'+nm+'</text>'
  +'<text x="'+(bx+3.1*fs).toFixed(1)+'" y="'+(by+2.32*fs).toFixed(1)+'" font-size="'+(.72*fs).toFixed(1)+'" font-weight="600" fill="#8fd6c0" font-family="system-ui,sans-serif">'+escT(o.pop.sub||'')+'</text>'
  +'<path d="M'+(bx+w-1.5*fs).toFixed(1)+' '+(by+1.05*fs).toFixed(1)+' l'+(.5*fs).toFixed(1)+' '+(.45*fs).toFixed(1)+' l'+(-.5*fs).toFixed(1)+' '+(.45*fs).toFixed(1)+'" stroke="#e8fff6" stroke-width="'+(.18*fs).toFixed(2)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
  +'</g></g></g></g>'}}
 let ground='<polygon points="'+pts([[rp[0][0],rp[0][1]+6],[rp[1][0],rp[1][1]+6],[rp[2][0],rp[2][1]+6],[rp[3][0],rp[3][1]+6]])+'" fill="#000" fill-opacity=".25"/><polygon points="'+pts(rp)+'" fill="'+C(SEA==3&&reg.snow?'#cfd6dc':(dev<.3?'#7f7058':'#4a4f57'))+'"/>';


 const gid='dg'+(++SKN);let bg='<defs><radialGradient id="'+gid+'" cx="50%" cy="58%" r="88%"><stop offset="0" stop-color="'+NT.inner+'"/><stop offset="1" stop-color="'+NT.outer+'"/></radialGradient><linearGradient id="'+gid+'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+NT.haze+'" stop-opacity=".5"/><stop offset=".5" stop-color="'+NT.haze+'" stop-opacity="0"/></linearGradient></defs><rect x="'+vbx+'" y="'+vby+'" width="'+vw+'" height="'+vh+'" fill="url(#'+gid+')"/><rect x="'+vbx+'" y="'+vby+'" width="'+vw+'" height="'+vh+'" fill="url(#'+gid+'h)"/>';
 /* yollar: orta çizgi, kavşak lambaları, hareketli arabalar */
 const GP=GP0,UL=-g/2,UM=cols*(1+g)-g/2,VM=rows*(1+g)-g/2,rl=[];
 for(let c=0;c<=cols;c++)rl.push([GP(c*(1+g)-g/2,UL),GP(c*(1+g)-g/2,VM),0]);for(let r=0;r<=rows;r++)rl.push([GP(UL,r*(1+g)-g/2),GP(UM,r*(1+g)-g/2),1]);
 const GT=o.nogate?{road:'',gate:''}:gate(o,{k,GP,g,Uc,VM});let life='';const cr=rng(cols*31+rows*7+pl.length),lr=rng(cols*13+rows*5+pl.length);
 rl.forEach(([a,b],n)=>{life+='<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+(SEA==3&&reg.snow?'#9aa5ae':'#e9e3c9')+'" stroke-opacity=".45" stroke-width="'+(1.2*k*3).toFixed(1)+'" stroke-dasharray="'+(8*k*3).toFixed(1)+' '+(8*k*3).toFixed(1)+'"/>'});
 const CC=['#d9534a','#3b82c4','#f2c14e','#e8ecef','#2fa37f','#7f77dd'],cw=10*k*3,ch=5*k*3;
 rl.forEach(([a,b,h],n)=>{if(o.nocars||A30)return;const m=Math.round(((n%2?1:0)+(cr()<.6?1:0))*(.35+1.1*dev));for(let q=0;q<m;q++){const fw=cr()<.5,P0=fw?a:b,P1=fw?b:a,dur=(9+cr()*9).toFixed(1),beg=(-cr()*18).toFixed(1),col=CC[Math.floor(cr()*CC.length)];
  const ang=Math.atan2(P1[1]-P0[1],P1[0]-P0[0])*57.3,off=2.2*k*3; /* 24.12 CeeZee: grup yöne göre dönüyor, işaret eklenince iki yön aynı şeride düşüyordu; hep kendi sağı */
  life+='<g><g transform="rotate('+ang.toFixed(1)+')"><rect x="'+(-cw/2)+'" y="'+(-ch/2+off)+'" width="'+cw+'" height="'+ch+'" rx="'+(ch*.3)+'" fill="'+C(col)+'"/><rect x="'+(cw*.02)+'" y="'+(-ch/2+off+ch*.15)+'" width="'+(cw*.3)+'" height="'+(ch*.7)+'" fill="'+C('#2a3542')+'"/>'+(ONL()?'<circle cx="'+(cw/2)+'" cy="'+off+'" r="'+(ch*.9)+'" fill="#ffe7a8" fill-opacity=".5"/>':'')+'</g><animateMotion dur="'+dur+'s" begin="'+beg+'s" repeatCount="indefinite" path="M'+P0[0].toFixed(1)+' '+P0[1].toFixed(1)+' L'+P1[0].toFixed(1)+' '+P1[1].toFixed(1)+'"/></g>'}});
 if(!A30)for(let c=0;c<=cols;c++)for(let r=0;r<=rows;r++){if(lr()>.3+.7*dev)continue;const [x,y]=GP(c*(1+g)-g/2,r*(1+g)-g/2),L=18*k*3;life+='<line x1="'+(x+6*k*3).toFixed(1)+'" y1="'+y.toFixed(1)+'" x2="'+(x+6*k*3).toFixed(1)+'" y2="'+(y-L).toFixed(1)+'" stroke="'+C('#3a4048')+'" stroke-width="'+(1.3*k*3).toFixed(1)+'"/><circle cx="'+(x+6*k*3).toFixed(1)+'" cy="'+(y-L).toFixed(1)+'" r="'+(2.2*k*3).toFixed(1)+'" fill="'+(ONL()?'#ffe7a8':C('#c9ced4'))+'"/>'+(ONL()?'<ellipse cx="'+(x+6*k*3).toFixed(1)+'" cy="'+(y+2).toFixed(1)+'" rx="'+(16*k*3).toFixed(1)+'" ry="'+(8*k*3).toFixed(1)+'" fill="#ffe7a8" fill-opacity=".16"/>':'')}
 const vg='vg'+(++SKN),VIG='<defs><radialGradient id="'+vg+'" cx="50%" cy="54%" r="62%"><stop offset=".55" stop-color="'+NT.outer+'" stop-opacity="0"/><stop offset="1" stop-color="'+NT.outer+'" stop-opacity=".92"/></radialGradient></defs><rect x="'+vbx.toFixed(1)+'" y="'+vby.toFixed(1)+'" width="'+vw.toFixed(1)+'" height="'+vh.toFixed(1)+'" fill="url(#'+vg+')" pointer-events="none"/>';
 const A3=AR3(o);let a3='';if(A3){const kiy=pl.some(p=>p.feat=='sea'||p.feat=='port'),cs=[];for(let i=-3;i<cols+3;i++)for(let j=-3;j<rows+3;j++)if(i<0||j<0||i>=cols||j>=rows)cs.push([i,j]);
  /* mahallede bir simge yapı (arkada) + iki meydan (arkada ve önde); yeri mahalleye göre sabit */
  const zh=hash('oz'+(o.seed||'')),zy=[[-1,zh%Math.max(1,rows-1)],[(zh>>>4)%Math.max(1,cols-1),-1]],zf=(zh>>>9)%2?[cols,(zh>>>10)%rows]:[(zh>>>10)%cols,rows],zs=(zh>>>14)&1,oz=(i,j)=>{const e=(a)=>a[0]===i&&a[1]===j;return e(zy[zs])?ar3Oz('sy',o.reg):e(zy[1-zs])||e(zf)?ar3Oz('sk',o.reg):null};
  const im=(L,op)=>L.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).map(([i,j])=>{const q=pos(i,j),h=hash('kr'+(o.seed||'')+i+'.'+j),d=Math.max(-i,-j,i-cols+1,j-rows+1),dz=kiy&&i>=cols&&A3.U.deniz;return ar3Im(A3,dz?'deniz':oz(i,j)||ar3Cev(o,h,i>=cols||j>=rows,d,dev),q[0]+190*k,q[1]+187*k,k)}).join('');
  const zn=NIGHT?'#18221f':SEA==3&&reg.snow?'#a9b4b8':'#46522e',f=ar3Fl(),dr='<rect x="'+vbx+'" y="'+vby+'" width="'+vw+'" height="'+vh+'" ';
  a3='<defs>'+f+'</defs>'+dr+'fill="'+zn+'"/><g'+(f?' filter="url(#ar3n)"':'')+'><g>'+im(cs.filter(c=>c[0]<0||c[1]<0))+'</g>'+dr+'fill="'+zn+'" fill-opacity=".22"/>'+inner+'<g>'+im(cs.filter(c=>c[0]>=0&&c[1]>=0))+'</g></g>'}
 const VB=vbx.toFixed(1)+' '+vby.toFixed(1)+' '+vw.toFixed(1)+' '+vh.toFixed(1),body=(A3?a3+(o.novig?'':VIG)+(o.nogate?'':GT.gate)+((PH==1||PH==3)?'<rect x="'+vbx+'" y="'+vby+'" width="'+vw+'" height="'+vh+'" fill="'+(PH==1?'#ff7a2a':'#ff9ec4')+'" fill-opacity=".14" pointer-events="none"/>':''):bg+NT.back+NT.ringB+ground+GT.road+life+inner+NT.ringF+NT.front+(o.novig?'':VIG)+GT.gate+((PH==1||PH==3)?'<rect x="'+vbx.toFixed(1)+'" y="'+vby.toFixed(1)+'" width="'+vw.toFixed(1)+'" height="'+vh.toFixed(1)+'" fill="'+(PH==1?'#ff7a2a':'#ff9ec4')+'" fill-opacity="'+(PH==1?.1:.085)+'" pointer-events="none"/>':'')).replace(STRIP,'');
 const ovc=CALM()?'':(NIGHT?'':cloudShade(vbx,vby,vw,vh,o.seed||o.reg))+'';const WXD=wxHtml(wxKinds(reg),o.seed||o.reg||'');
 const main='<svg xmlns="http://www.w3.org/2000/svg" class="isod" data-vb="'+[vbx,vby,vw,vh].map(v=>v.toFixed(1)).join(' ')+'" viewBox="'+VB+'" width="100%" role="img" style="display:block;position:relative">'+(A3?'<!--b-->'+body+'<!--/b-->'+HLS:body)+tags+pop+'</svg>';
 return '<div class="isow" style="position:relative">'+main+(ovc?'<svg xmlns="http://www.w3.org/2000/svg" class="isov" viewBox="'+VB+'" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none">'+ovc.replace(STRIP,'')+'<style>@media (prefers-reduced-motion:reduce){.isov{display:none}}</style></svg>':'')+WXD+(!NIGHT&&!CALM()&&window.__isoBalon?window.__isoBalon(o.reg,o.seed):'')+'</div>'}
/* ---------- hava durumu: kar / yağmur (SMIL, az eleman) + bulut gölgesi ---------- */
function wxKinds(reg){const a=[],k=wxKind(reg);if(k)a.push(k);if(!NIGHT&&SEA==2)a.push('leaf');else if(!NIGHT&&SEA==0&&PH!=2)a.push('petal');return a}
function wxKind(reg){return SEA==3?(reg&&reg.snow?'snow':'rain'):SEA==2?'rain':''}
/* CSS hava katmanı: desen döşeli HTML katmanı translateY ile kayar → SVG her karede yeniden çizilmez (eski SMIL telefonda takılıyordu) */
let WXS=0;const WXT={};
function wxTile(k){if(WXT[k])return WXT[k];const q=rng(hash('wxt'+k));let w,h,b='';
 if(k=='sf'||k=='sn'){w=h=k=='sf'?150:210;const n=k=='sf'?16:9;for(let i=0;i<n;i++){const r=k=='sf'?.8+q()*.9:1.6+q()*1.3;b+='<circle cx="'+(q()*w).toFixed(1)+'" cy="'+(q()*h).toFixed(1)+'" r="'+r.toFixed(2)+'" fill="#fff" fill-opacity="'+(.5+q()*.45).toFixed(2)+'"/>'}}
 else if(k=='ra'||k=='rb'){w=h=k=='ra'?110:150;const n=k=='ra'?11:7;for(let i=0;i<n;i++){const x=q()*w,y=q()*h,L=(k=='ra'?8:12)+q()*6;b+='<line x1="'+x.toFixed(1)+'" y1="'+y.toFixed(1)+'" x2="'+(x-L*.22).toFixed(1)+'" y2="'+(y+L).toFixed(1)+'" stroke="#cfe3f5" stroke-opacity="'+(.3+q()*.3).toFixed(2)+'" stroke-width="'+(k=='ra'?.9:1.2)+'" stroke-linecap="round"/>'}}
 else{w=h=240;const C=k=='leaf'?['#d9822b','#c4552a','#e0a93a','#a8632a']:['#ffd0e0','#ffffff','#ffb8d0'];for(let i=0;i<5;i++){const x=q()*w,y=q()*h,r=2.4+q()*1.8;b+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+r.toFixed(1)+'" ry="'+(r*.5).toFixed(1)+'" fill="'+C[Math.floor(q()*C.length)]+'" fill-opacity=".9" transform="rotate('+Math.floor(q()*180)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/>'}}
 return WXT[k]={w,h,u:'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+b+'</svg>')+'")'}}
const WXL={snow:[['sf',9],['sn',5.5]],rain:[['ra',.42],['rb',.62]],leaf:[['leaf',11]],petal:[['petal',13]]};
function wxCss(){if(WXS||typeof document=='undefined')return;WXS=1;let c='.wxo{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;contain:strict;border-radius:inherit}.wxo.rn{background:rgba(10,26,42,.1)}.wxo i{position:absolute;left:0;width:100%;will-change:transform;animation:wxf linear infinite;backface-visibility:hidden}@keyframes wxf{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,var(--t),0)}}@media (prefers-reduced-motion:reduce){.wxo{display:none}}';
 Object.values(WXL).forEach(L=>L.forEach(([k,d])=>{const t=wxTile(k);c+='.wxo i.w-'+k+'{--t:'+t.h+'px;top:-'+t.h+'px;height:calc(100% + '+t.h+'px);background-image:'+t.u+';background-size:'+t.w+'px '+t.h+'px;animation-duration:'+d+'s}'}));
 const st=document.createElement('style');st.id='wxcss';st.textContent=c;document.head.appendChild(st)}
/* 28.12: süzülen yağmur/kar/yaprak TAMAMEN kapalı (Bilal: FPS düşürüyor) */function wxHtml(kinds,seed){if(!window.__wxOn||!kinds.length||CALM())return'';wxCss();const q=rng(hash('wxh'+seed));let h='<div class="wxo'+(kinds.indexOf('rain')>=0?' rn':'')+'" aria-hidden="true">';
 kinds.forEach(k=>(WXL[k]||[]).forEach(([c,d])=>{h+='<i class="w-'+c+'" style="animation-delay:-'+(q()*d).toFixed(2)+'s;background-position:'+Math.floor(q()*200)+'px 0"></i>'}));return h+'</div>'}
function wxLayer(kind,w,h,seed){const q=rng(hash('wx'+seed+kind)),sc=w/390,n=kind=='snow'?30:kind=='leaf'||kind=='petal'?16:42;let s='';
 if(kind=='rain')s+='<rect width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'" fill="#0a1a2a" fill-opacity=".1"/>';
 for(let i=0;i<n;i++){const x=q()*w;
  if(kind=='leaf'||kind=='petal'){const r=(2.2+q()*1.6)*sc,dur=7+q()*7,dx=(20+q()*40)*sc*(q()<.5?-1:1),b=(q()*dur).toFixed(1),col=kind=='leaf'?['#d9822b','#c4552a','#e0a93a','#a8632a'][Math.floor(q()*4)]:['#ffd0e0','#ffffff','#ffb8d0'][Math.floor(q()*3)];
   s+='<g><animateTransform attributeName="transform" type="translate" values="'+x.toFixed(0)+' '+(-8*sc).toFixed(0)+';'+(x+dx).toFixed(0)+' '+(h*.5).toFixed(0)+';'+(x-dx*.4).toFixed(0)+' '+(h+8*sc).toFixed(0)+'" dur="'+dur.toFixed(1)+'s" begin="-'+b+'s" repeatCount="indefinite"/><ellipse rx="'+r.toFixed(2)+'" ry="'+(r*.5).toFixed(2)+'" fill="'+col+'" fill-opacity=".9"><animateTransform attributeName="transform" type="rotate" values="0;180;360" dur="'+(2+q()*2).toFixed(1)+'s" repeatCount="indefinite"/></ellipse></g>'}
  else if(kind=='snow'){const r=(.9+q()*1.5)*sc,dur=(6+q()*6)*(1.5-r/(3*sc)),dx=(q()-.5)*40*sc,b=(q()*dur).toFixed(1);
   s+='<circle r="'+r.toFixed(2)+'" fill="#ffffff" fill-opacity="'+(.5+q()*.45).toFixed(2)+'"><animateTransform attributeName="transform" type="translate" values="'+x.toFixed(0)+' '+(-6*sc).toFixed(0)+';'+(x+dx).toFixed(0)+' '+(h*.5).toFixed(0)+';'+(x-dx*.5).toFixed(0)+' '+(h+6*sc).toFixed(0)+'" dur="'+dur.toFixed(1)+'s" begin="-'+b+'s" repeatCount="indefinite"/></circle>'}
  else{const L=(7+q()*6)*sc,dur=.65+q()*.5,b=(q()*dur).toFixed(2);
   s+='<line x1="0" y1="0" x2="'+(-L*.22).toFixed(1)+'" y2="'+L.toFixed(1)+'" stroke="#cfe3f5" stroke-opacity="'+(.32+q()*.3).toFixed(2)+'" stroke-width="'+(.9*sc).toFixed(2)+'" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="'+x.toFixed(0)+' '+(-L).toFixed(0)+';'+(x-h*.22).toFixed(0)+' '+(h+L).toFixed(0)+'" dur="'+dur.toFixed(2)+'s" begin="-'+b+'s" repeatCount="indefinite"/></line>'}}
 return s}
function cloudShade(x0,y0,w,h,seed){const q=rng(hash('cs'+seed)),gid='cs'+(++SKN),a=SEA==2?.3:SEA==3?.16:.2;let s='<defs><radialGradient id="'+gid+'"><stop offset="0" stop-color="#050a10" stop-opacity="'+a+'"/><stop offset=".6" stop-color="#050a10" stop-opacity="'+(a*.55).toFixed(2)+'"/><stop offset="1" stop-color="#050a10" stop-opacity="0"/></radialGradient></defs><g class="cs" pointer-events="none">';
 for(let i=0;i<3;i++){const rx=(.16+q()*.12)*w,ry=rx*.5,y=y0+h*(.2+.3*i+q()*.1),dur=(70+q()*50).toFixed(0),b=(q()*dur).toFixed(0);
  s+='<ellipse rx="'+rx.toFixed(0)+'" ry="'+ry.toFixed(0)+'" fill="url(#'+gid+')"><animateTransform attributeName="transform" type="translate" values="'+(x0-rx).toFixed(0)+' '+y.toFixed(0)+';'+(x0+w+rx).toFixed(0)+' '+(y+w*.18).toFixed(0)+'" dur="'+dur+'s" begin="-'+b+'s" repeatCount="indefinite"/></ellipse>'}
 return s+'</g>'}
/* ---------- oyuncu avatarı (SVG, emoji yok): baret + yelek, tohumdan üretilir ---------- */
function avatar(seed,col,sz){const q=rng(hash('av'+seed)),sk=['#f1c9a5','#e0a97d','#c68863','#8d5a3b'][Math.floor(q()*4)],hr=['#2b1d14','#5a3a22','#1d1d22','#a0522d','#caa24a'][Math.floor(q()*5)],vs=['#f2c14e','#ff8a65','#4ad3ff','#7ee081','#c58cff'][Math.floor(q()*5)],hat=col||'#f2c14e',cid='avc'+(++SKN),sm=q()>.35;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="'+sz+'" height="'+sz+'"><defs><clipPath id="'+cid+'"><circle cx="20" cy="20" r="19.4"/></clipPath></defs><circle cx="20" cy="20" r="20" fill="'+mix(hat,'#0e1a19',.72)+'"/><g clip-path="url(#'+cid+')">'
 +'<path d="M4 42 Q5 28.5 20 28.5 Q35 28.5 36 42Z" fill="'+vs+'"/><path d="M12.5 42 L14.5 31 M27.5 42 L25.5 31" stroke="#ffffff" stroke-opacity=".85" stroke-width="1.7"/>'
 +'<rect x="17" y="23" width="6" height="6.4" rx="2" fill="'+sh(sk,.88)+'"/><ellipse cx="20" cy="18.2" rx="6.5" ry="7.3" fill="'+sk+'"/><ellipse cx="13.6" cy="18.8" rx="1.1" ry="1.8" fill="'+sh(sk,.9)+'"/><ellipse cx="26.4" cy="18.8" rx="1.1" ry="1.8" fill="'+sh(sk,.9)+'"/>'
 +'<path d="M13.6 16.4 Q14 12.4 20 12 Q26 12.4 26.4 16.4 Q24 14.6 20 14.6 Q16 14.6 13.6 16.4Z" fill="'+hr+'"/>'
 +'<circle cx="17.4" cy="18.8" r=".95" fill="#1d2430"/><circle cx="22.6" cy="18.8" r=".95" fill="#1d2430"/><path d="'+(sm?'M17.5 21.9 Q20 23.9 22.5 21.9':'M18 22.3 L22 22.3')+'" stroke="#7a3b2a" stroke-width="1" fill="none" stroke-linecap="round"/>'
 +'<path d="M11.6 15 Q11.8 6.8 20 6.4 Q28.2 6.8 28.4 15Z" fill="'+hat+'"/><path d="M20 6.4 Q22.4 6.6 23.4 15 L20 15Z" fill="'+sh(hat,.82)+'" fill-opacity=".55"/><rect x="9.4" y="14.2" width="21.2" height="2.8" rx="1.4" fill="'+sh(hat,.84)+'"/><rect x="18.7" y="5.4" width="2.6" height="5" rx="1" fill="'+sh(hat,1.25)+'"/></g><circle cx="20" cy="20" r="19.3" fill="none" stroke="'+hat+'" stroke-width="1.4"/></svg>'}
/* ---------- yakınlaşma: seçilen arsaya kayarak gider ---------- */
const CALM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const STRIP=/<(animate|animateTransform|animateMotion|set)\b[^>]*\/>/g;
function vbApply(sv,x,y,w,h,fw,ov){if(!ov){const o2=sv.parentElement&&sv.parentElement.querySelector('svg.isov');if(o2)vbApply(o2,x,y,w,h,fw,1)}sv.setAttribute('viewBox',x.toFixed(2)+' '+y.toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2));const s=w/fw;
 sv.querySelectorAll('.tg').forEach(g=>{const a=g.dataset.x,b=g.dataset.y;g.setAttribute('transform','translate('+a+' '+b+') scale('+s.toFixed(4)+') translate('+(-a)+' '+(-b)+')')});
 sv.querySelectorAll('.wx').forEach(g=>g.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+s.toFixed(4)+')'));if(!ov)sv.__vb=[x,y,w,h]}
function focus(sv,i,o){o=o||{};if(!sv||!sv.dataset.vb)return;if(sv.__raf)cancelAnimationFrame(sv.__raf);
 const F=sv.dataset.vb.split(' ').map(Number);let T=F.slice();
 if(i!=null&&i>=0){const g=sv.querySelector('g[data-i="'+i+'"]');if(g){const f=o.zoom||.42,w=F[2]*f,h=F[3]*f,cx=+g.dataset.cx,cy=+g.dataset.cy;
  T=[Math.min(Math.max(cx-w/2,F[0]),F[0]+F[2]-w),Math.min(Math.max(cy-h/2,F[1]),F[1]+F[3]-h),w,h]}}
 const A=sv.__vb||F.slice();if(o.instant||CALM()){vbApply(sv,T[0],T[1],T[2],T[3],F[2]);return}
 const t0=performance.now(),D=o.dur||650,ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 (function step(now){const t=Math.min(1,(now-t0)/D),e=ez(t);vbApply(sv,A[0]+(T[0]-A[0])*e,A[1]+(T[1]-A[1])*e,A[2]+(T[2]-A[2])*e,A[3]+(T[3]-A[3])*e,F[2]);if(t<1)sv.__raf=requestAnimationFrame(step);else sv.__raf=0})(t0)}
function view(sv,x,y,w,h){if(!sv||!sv.dataset.vb)return;if(sv.__raf){cancelAnimationFrame(sv.__raf);sv.__raf=0}vbApply(sv,x,y,w,h,+sv.dataset.vb.split(' ')[2])}
function tags(sv,k){if(!sv)return;sv.querySelectorAll('.tg').forEach(g=>{const a=g.dataset.x,b=g.dataset.y;g.setAttribute('transform','translate('+a+' '+b+') scale('+k.toFixed(4)+') translate('+(-a)+' '+(-b)+')')})}
window.ISO={tazele,bekSvg,ar3Top,ar3Ad,ar3Par,wx:(k,seed)=>wxHtml(k,seed),DP,draw,district,focus,view,tags,avatar,allowed,REGS:Object.keys(REGS),TYPES,LIM};
})();
