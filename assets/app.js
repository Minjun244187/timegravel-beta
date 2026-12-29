(function(){'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const {PI,sin,cos,min,max,abs,floor,round,hypot}=Math,TAU=PI*2,RAD=PI/180;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
const back=t=>{t=clamp(t);const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},rnd=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- language ---------- */
let lang='en';
function setLang(l,save){ if(!TEXT[l]) l='en'; lang=l; const t=TEXT[l]; document.documentElement.lang=l; document.title=t.title;
 $$('[data-t]').forEach(e=>{ if(t[e.dataset.t]!=null) e.textContent=t[e.dataset.t]; });
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));
 if(save){ try{ localStorage.setItem('lang',l) }catch(e){} } }
{ let l=new URLSearchParams(location.search).get('lang'); if(!l) try{ l=localStorage.getItem('lang') }catch(e){}
  if(!l) l=((navigator.languages||[navigator.language]).map(x=>(x||'').slice(0,2)).find(x=>TEXT[x]))||'en'; setLang(l); }
$$('[data-lang]').forEach(b=>b.onclick=()=>{ setLang(b.dataset.lang,true); measure(); });

/* ---------- notes for phones that can't sign up from here ---------- */
const ua=navigator.userAgent;
if(/iPhone|iPad|iPod/.test(ua)) $('#ios').hidden=false;
if(/Instagram|FBAN|FBAV|KAKAOTALK|Line\/|TikTok|musical_ly|BytedanceWebview|NAVER\(inapp/i.test(ua)) $('#inapp').hidden=false;
$('#copy').onclick=async()=>{ const u=location.href.split('#')[0]; let ok=false; try{ await navigator.clipboard.writeText(u); ok=true }catch(e){ const t=document.createElement('textarea'); t.value=u; document.body.append(t); t.select(); try{ ok=document.execCommand('copy') }catch(e){} t.remove(); }
 if(ok){ $('#copy').textContent=TEXT[lang].copied; setTimeout(()=>$('#copy').textContent=TEXT[lang].copy,1800); } };

/* ---------- pictures ---------- */
const load=s=>new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=s; });
const IM=[null,null]; const A={}; for(const k in TG.a) A[k]=[0,...TG.a[k]]; for(const k in TG.b) A[k]=[1,...TG.b[k]];
const back_=$('#back'),front=$('#front'),bx=back_.getContext('2d'),fx=front.getContext('2d');
function spr(c,k,x,y,rot,S){ const e=A[k],im=IM[e[0]]; if(!im) return; const q=S/e[7]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.drawImage(im,e[1],e[2],e[3],e[4],-e[5]*q,-e[6]*q,e[3]*q,e[4]*q); c.restore(); }
/* centred on its picture */
function mid(c,k,x,y,rot,S,sx=1,sy=1){ const e=A[k],im=IM[e[0]]; if(!im) return; const q=S/e[7]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); c.scale(sx,sy); c.drawImage(im,e[1],e[2],e[3],e[4],-e[3]*q/2,-e[4]*q/2,e[3]*q,e[4]*q); c.restore(); }
const size=(k,S)=>{ const e=A[k]; return [e[3]*S/e[7],e[4]*S/e[7]]; };
/* standing on y, optionally stretched as it pops up */
function stand(c,k,x,y,S,pop=1,rot=0){ if(pop<=0) return; const [w,h]=size(k,S); c.save(); c.translate(x,y+.03*S); if(rot) c.rotate(rot); c.scale(1+(1-pop)*.25,pop); mid(c,k,0,-h/2,0,S); c.restore(); }

/* a wind-up doll: the same ten parts and the same joints as in the game */
function doll(c,name,x,y,S,p={}){ const R=TG.rig[name],b=R.b,j=R.j; c.save(); c.translate(x,y); c.rotate(-(p.rot||0)*RAD); c.scale(p.flip?-S:S,S); if(p.cy) c.translate(0,-p.cy);
 const at=(i,k)=>{ const e=A[name+'.'+(k||i)],q=1/e[7]; c.drawImage(IM[0],e[1],e[2],e[3],e[4],b[i][0]-e[5]*q,-b[i][1]-e[6]*q,e[3]*q,e[4]*q); };
 const turn=(i,a)=>{ const v=j[i]; c.translate(v[0],-v[1]); c.rotate(-a*RAD); c.translate(-v[0],v[1]); };
 const limb=(u,l,a1,a2,first)=>{ c.save(); turn(u,a1); if(first){ at(u) } c.save(); turn(l,a2); at(l); c.restore(); if(!first) at(u); c.restore(); };
 limb(4,5,p.ll||0,p.lk||0); limb(8,9,p.rl||0,p.rk||0); at(0); limb(2,3,p.la||0,p.lb||0); limb(6,7,p.ra||0,p.rb||0); c.save(); turn(1,p.head||0); at(1,'1'+(p.face||'s')); c.restore(); c.restore(); }
const wave=(t,o,both)=>{ const s=calm?.4:sin(t*9+o*2.3),n=calm?0:sin(t*2.1+o); const q={ra:142+6*n,rb:22+30*s,head:5*n,rot:1.4*n,face:'g',la:-8-4*n}; if(both){ q.la=-(142-6*n); q.lb=-(22+30*sin(t*9+o*2.3+1.2)); } return q; };

/* ---------- size ---------- */
let W,H,L,D,S,G,vw,lastW=0; 
function measure(force){ const w=document.documentElement.clientWidth,h=innerHeight; if(force||w!==lastW||abs(h-H)>150){ lastW=w; W=w; H=h; document.documentElement.style.setProperty('--h',H+'px'); }
 L=max(back_.clientHeight,H); D=min(devicePixelRatio||1,W>1500?1.5:2); for(const c of[back_,front]){ const a=round(W*D),b=round(L*D); if(c.width!==a||c.height!==b){ c.width=a; c.height=b; } }
 S=clamp(min(H*.128,W*.165),40,150); G=max(64,H*.115); vw=W/S; heroLay(); }
const wide=()=>W/H>1.05;
let lay={};
function heroLay(){ const one=wide(),lh=one?min(H*(H<780?.175:.27),W*.115):min(W*.265,H*.17); lay={one,lh,top:one?max(H<520?52:H<780?58:76,H<780?0:H*.12):max(78,H*.105)}; lay.y=one?lay.top+lh*1.12:lay.top+lh*2.08; document.documentElement.style.setProperty('--heroY',round(lay.y)+'px'); }

/* ---------- sky: a day that follows the scroll ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),SKY=[ // top, bottom, far hill, near hill, night
 ['#146a86','#8fd3cb','#5fa9a4','#2c6e5b',0],['#1669a8','#92d2ee','#6fb0c4','#2f7a58',0],['#46246a','#f2894a','#a4506a','#4a2a4c',.12],['#0c1636','#34508c','#26396c','#131f40',1],['#1f5c86','#f6bd62','#a07a6e','#3c4a56',.15]].map(r=>[...r.slice(0,4).map(hex),r[4]]);
function sky(d){ const i=clamp(floor(d),0,SKY.length-2),f=clamp(d-i),a=SKY[i],b=SKY[i+1]; const m=k=>'rgb('+a[k].map((v,n)=>round(mix(v,b[k][n],f))).join()+')'; return {t:m(0),b:m(1),f:m(2),n:m(3),k:mix(a[4],b[4],f)}; }
const INK='#26160c';
function gear(c,x,y,r,a,fill,n=8){ c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); for(let i=0;i<n;i++){ const s=TAU/n,q=i*s; c.arc(0,0,r*.76,q-s*.5,q-s*.27); c.lineTo(cos(q-s*.2)*r,sin(q-s*.2)*r); c.lineTo(cos(q+s*.2)*r,sin(q+s*.2)*r); c.lineTo(cos(q+s*.27)*r*.76,sin(q+s*.27)*r*.76); } c.closePath(); c.moveTo(r*.3,0); c.arc(0,0,r*.3,0,TAU,true); c.fillStyle=fill; c.fill('evenodd'); c.lineWidth=max(3,r*.05); c.strokeStyle=INK; c.lineJoin='round'; c.stroke(); c.restore(); }
function cloud(c,x,y,s,col){ c.lineWidth=2; c.strokeStyle='rgba(38,22,12,.55)'; c.beginPath(); c.moveTo(x-s*.45,-5); c.lineTo(x-s*.45,y); c.moveTo(x+s*.5,-5); c.lineTo(x+s*.5,y); c.stroke();
 c.beginPath(); c.arc(x-s*.62,y,s*.30,PI*.5,PI*1.45); c.arc(x-s*.2,y-s*.28,s*.36,PI*1.05,PI*1.8); c.arc(x+s*.34,y-s*.18,s*.30,PI*1.3,PI*1.95); c.arc(x+s*.72,y+s*.04,s*.26,PI*1.4,PI*.5); c.closePath(); c.fillStyle=col; c.fill(); c.lineWidth=max(3,s*.045); c.strokeStyle=INK; c.stroke(); }
function hills(c,off,base,amp,len,col,seed,trees){ const q=max(8,W/70); c.beginPath(); c.moveTo(-9,L+9); const h=x=>base-amp*(.5+.32*sin((x+off)/len+seed)+.2*sin((x+off)/len*2.3+seed*3)); for(let x=-9;x<=W+q;x+=q) c.lineTo(x,h(x)); c.lineTo(W+20,L+9); c.closePath(); c.fillStyle=col; c.fill(); c.lineWidth=3; c.strokeStyle='rgba(38,22,12,.5)'; c.stroke();
 if(trees){ const st=S*1.35; for(let i=floor((off-S)/st);i*st<off+W+S;i++){ if(rnd(i+seed)<.42) continue; const x=i*st-off+rnd(i*3)*S*.7,s=S*(.55+.7*rnd(i*7)),y=h(x)+S*.12; c.beginPath(); c.moveTo(x,y-s*1.5); c.lineTo(x+s*.27,y-s*.8); c.lineTo(x+s*.17,y-s*.8); c.lineTo(x+s*.4,y); c.lineTo(x-s*.4,y); c.lineTo(x-s*.17,y-s*.8); c.lineTo(x-s*.27,y-s*.8); c.closePath(); c.fill(); c.stroke(); } } }
function backdrop(c,d,cam,sy,t){ const s=sky(d),g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,s.t); g.addColorStop(1,s.b); c.fillStyle=g; c.fillRect(0,0,W,L);
 if(s.k>.3){ const n=W<600?14:28; for(let i=0;i<n;i++){ const x=(rnd(i+3)*1.1-.05)*W,y=(.08+rnd(i*5+1)*.5)*H*clamp((s.k-.3)*1.8)-10,r=5+rnd(i*9)*8,sw=calm?0:sin(t*.9+i)*3; c.strokeStyle='rgba(255,255,255,.25)'; c.lineWidth=1; c.beginPath(); c.moveTo(x,0); c.lineTo(x+sw,y); c.stroke(); c.fillStyle=i%3?'#fff3b8':'#ffcf1f'; c.beginPath(); for(let k=0;k<10;k++){ const a=k*PI/5-PI/2,q=k%2?r*.45:r; c.lineTo(x+sw+cos(a)*q,y+r+sin(a)*q); } c.closePath(); c.fill(); } }
 const w=wide(),at=q=>{ const i=clamp(floor(d),0,3); return mix(q[i],q[i+1],ease(0,1,d-i)); },ax=at(w?[.9,.74,.89,.32,.2]:[.91,.74,.62,.3,.24]),ay=at(w?[.62,.3,.32,.24,.42]:[.7,.42,.44,.2,.46]); gear(c,W*ax,H*ay,min(W*.17,H*.17),sy*.0032,s.k>.5?'#dfe7f2':'#ffcf1f');
 for(let i=0;i<4;i++){ const span=W+S*6,x=((i*.27+.06)*span-cam*S*(.10+.05*i)+(calm?0:t*(4+i*2)))%span; cloud(c,(x+span)%span-S*3,H*(.085+.045*((i*2)%3))+S*.1*(calm?0:sin(t*.8+i)),S*(.5+.18*(i%3)),s.k>.5?'#7485b4':'#e3f4f6'); }
 const y=H-G; hills(c,cam*S*.16,y-H*.10,H*.2,W*.35+130,s.f,1); hills(c,cam*S*.4,y-H*.01,H*.11,W*.2+90,s.n,4,true); return s; }
function ground(c,cam,y,to){ c.fillStyle='#2f231c'; c.fillRect(0,y,W,to-y); const bw=S*1.55,bh=max(26,G*.42),o=cam*S; for(let r=0;y+r*bh<to;r++) for(let i=floor((o-(r%2)*bw/2)/bw)-1;i*bw+(r%2)*bw/2-o<W;i++){ const x=i*bw+(r%2)*bw/2-o,v=rnd(i*13+r*7); c.fillStyle=`rgb(${round(66+v*24)},${round(47+v*17)},${round(36+v*12)})`; c.fillRect(x+2,y+r*bh+2,bw-4,bh-4); c.fillStyle='rgba(255,220,170,.10)'; c.fillRect(x+2,y+r*bh+2,bw-4,4); } c.fillStyle=INK; c.fillRect(0,y-3,W,5); }

/* ---------- the world you scroll through ---------- */
let XB,XW,OX,items=[],heroD=[],letters=[];
function world(){ XB=vw+1.6; XW=XB+max(vw*1.5,13); OX=XW-2.4;
 const n=W<560?4:H<520?8:W<1000?6:8,names=['tophat','wood','dress','camo','hanbok','doctor','copper','cap'].slice(0,n),gap=min(1.55,(vw-.6)/n); heroD=names.map((k,i)=>({k,x:(i-(n-1)/2)*gap,i,hop:-9}));
 const kinds=['Bookshelf','d:copper','Gramophone','Cannon','d:doctor','TeslaCoil','Boiler','FieldGun','d:dress','StandLamp','Bed','d:cap','Generator','Boat','d:steel']; const a=XB+3.4,b=OX-1.5; items=[]; let x=a; for(let i=0;x<b+18;i++){ const k=kinds[i%kinds.length]; const w=k[1]===':'?1.2:A[k][3]/A[k][7]; x+=w/2+.35; if(abs(x*1-(XW))>2.6) items.push({k,x,i,hop:-9}); x+=w/2+.35; }
 letters=[]; const {one,lh,top}=lay,rows=one?['TIMEGRAVEL']:['TIME','GRAVEL']; let li=0; rows.forEach((w,r)=>{ const ks=[...w].map(c=>'L'+c); let tot=0; const sc=lh/A.LT[4],wd=ks.map(k=>A[k][3]*sc*.985); tot=wd.reduce((a,b)=>a+b,0); const fit=min(1,(W*(one?.9:.93))/tot); let x0=W/2-tot*fit/2; ks.forEach((k,i)=>{ letters.push({k,x:x0+wd[i]*fit/2,y:top+lh*.5+r*lh*.98,s:sc*fit*100,i:li++}); x0+=wd[i]*fit; }); }); }

/* things that leap past the viewer. a,b = when; x0,x1 = across; h = how high; z = how close */
const LEAP=[['Apple',.35,1.05,.12,.02,.62,1.5],['SwingRecord',.45,1.2,.9,1.04,.7,1.9],['Banana',.6,1.35,.7,.5,.86,1.6],['Crate',.8,1.5,.2,-.1,.5,1.7],['TopHat',1.1,1.9,.95,.72,.55,1.8],['Watermelon',1.5,2.25,.04,.26,.42,1.7],['Extinguisher',2.0,2.7,.9,1.05,.62,2],['Cheese',2.35,3.0,.1,-.05,.52,1.9],['WoodWheel',2.6,3.4,.98,.7,.5,1.8],['Book',2.95,3.6,.2,.05,.62,2],['Tube',3.3,4.1,.85,1.1,.6,1.8],['Bread',4.7,5.4,.05,.2,.46,1.8],['WaltzRecord',5.3,6.1,.9,.76,.62,2],['Anchor',5.8,6.6,.12,-.06,.55,1.6]];
const ORDER=[0,1,2,3,4,5,10,11,6,9,8,7];
const FR=TG.crash.f,NF=FR.length,K=TG.crash.k; const REL=(()=>{ const b=TG.rig.car; return b.map(q=>[q[0]-b[0][0],q[1],0]); })();
function frame(f){ const i=clamp(floor(f),0,NF-1),n=min(i+1,NF-1),u=clamp(f-i),a=FR[i],b=FR[n],o=[]; for(let k=0;k<K.length;k++){ const q=k*3; if(a[q]==null){ o.push(null); continue; } if(b[q]==null){ o.push([a[q]/100,a[q+1]/100,a[q+2]]); continue; } o.push([mix(a[q],b[q],u)/100,mix(a[q+1],b[q+1],u)/100,mix(a[q+2],b[q+2],u)]); } return o; }
const KEY={Brick:'Brick',Pineapple:'Pineapple',Crate:'Crate'};
function belt(c,P,cam,gy){ const q=(i,r)=>{ const p=P[i]; return [(p[0]-cam)*S+W/2,gy-p[1]*S,r*S]; }; const a=q(5,.13),b=q(1,.16); c.strokeStyle='#17110d'; c.lineWidth=max(2,S*.045); c.beginPath(); const an=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2; for(const s of[1,-1]){ c.moveTo(a[0]+cos(an)*a[2]*s,a[1]+sin(an)*a[2]*s); c.lineTo(b[0]+cos(an)*b[2]*s,b[1]+sin(an)*b[2]*s); } c.stroke(); }
/* driver: stands on the plank, flung off by the crash, back again when time turns */
function driver(c,P,f,cam,gy,t){ const p=P[0],r=p[2]; let x,y,rot=r,q; const J=9.2; if(f<J){ const lx=-.86,ly=.16; x=p[0]+lx*cos(r*RAD)-ly*sin(r*RAD); y=p[1]+lx*sin(r*RAD)+ly*cos(r*RAD); q=f>5?{ra:158,la:-158,rb:14*sin(t*16),lb:-14*sin(t*16+1),face:'o'}:wave(t,1); }
 else { const s=(f-J)/15,T=1.75,k=min(s,T); const p0=frame(J)[0]; x=p0[0]+OX-.86+7.0*k; y=p0[1]+.2+6.6*k-4.05*k*k; y=max(y,.16); const sp=clamp(k/T); rot=-360*ease(0,1,sp)-0; q={ra:120+60*sin(s*9),la:-120-60*sin(s*9+2),rb:30*sin(s*13),lb:30*sin(s*12+1),ll:-22*sin(s*8),rl:22*sin(s*8+1),face:s>T+.12?'g':'o'}; if(s>T){ const u=clamp((s-T)/.35); y=.0; q=u<1?{ra:mix(120,150,u),la:-mix(120,150,u),ll:-14*(1-u),rl:14*(1-u),face:'g'}:wave(t,3,true); rot=0; } }
 const cy=1.05; c.save(); const X=(x-cam)*S+W/2,Y=gy-y*S; if(f>=J){ c.translate(X,Y-cy*S); c.rotate(-rot*RAD); doll(c,'tophat',0,cy*S,S,q); } else doll(c,'tophat',X,Y,S,{...q,rot:rot+(q.rot||0)}); c.restore(); }

let taps=[]; // where dolls were drawn this frame, for pokes
const hopY=(o,t)=>{ const u=(t-o.hop)/.62; return u>0&&u<1?1.15*4*u*(1-u):0; };
function person(c,o,k,x,y,s,t,both,tilt=0){ const h=hopY(o,t); let q=wave(t,o.i,both||h>0); if(h>0) q={...q,face:'o',ll:-16,rl:16}; doll(c,k,x,y-h*s,s,{...q,rot:(q.rot||0)+tilt}); taps.push({o,x,y:y-h*s-1.1*s,r:s*.9}); }

let sparks=[]; function spark(x,y,n){ for(let i=0;i<n;i++) sparks.push({x,y,vx:(Math.random()-.5)*S*9,vy:-Math.random()*S*8-S,l:1,r:S*(.05+Math.random()*.08),g:Math.random()<.45}); }
const soft=document.createElement('canvas'); soft.width=soft.height=64; { const q=soft.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32); g.addColorStop(0,'rgba(236,218,194,1)'); g.addColorStop(.55,'rgba(226,204,176,.6)'); g.addColorStop(1,'rgba(214,190,160,0)'); q.fillStyle=g; q.fillRect(0,0,64,64); }
function puff(c,x,y,r,a){ c.globalAlpha=a; c.drawImage(soft,x-r*1.5,y-r*1.5,r*3,r*3); c.globalAlpha=1; }

let t0=0,P=0,mood=0,seen=false,rewOn=0,camS=0;
function camAt(p){ // camera in world units
 let c=mix(0,XB,ease(.12,1.15,p)); if(p>2.3){ const x=carAt(p); c=x+mix(0,W<700?.9:vw*.16,ease(2.3,2.8,p)); if(p>3.3) c=mix(c,min(c,OX+7.6),ease(3.3,3.6,p)); } return c; }
const crashF=p=>{ if(p<3.3) return 0; if(p<4.85){ const q=(p-3.3)/1.55,k=[[0,0],[.17,7],[.62,19],[1,NF-1]]; for(let i=1;i<4;i++) if(q<=k[i][0]) return mix(k[i-1][1],k[i][1],(q-k[i-1][0])/(k[i][0]-k[i-1][0])); return NF-1; } if(p<5.0) return NF-1; return mix(NF-1,2.2,ease(5.0,6.25,p)); };
const carAt=p=>{ if(p<2.3) return XB; if(p<3.3){ const u=(p-2.3); return mix(XB,OX-5.92,u*u*(1.6-.6*u)); } return OX+frame(crashF(p))[0][0]; };

function stage(p,t){ const gy=H-G,cam=camS=camAt(p),sx=x=>(x-cam)*S+W/2,c=fx; const live=t-t0;
 // far-off props stand behind the words
 for(const o of items){ const px=(o.x-cam*1)*S*.82+W/2+ (o.x>XW-3?0:0); if(px<-S*4||px>W+S*4) continue; const enter=clamp((W*1.02-px)/(W*.2)); const pop=back(enter); if(p<1.9) continue; const y=gy-S*.02,s=S*.82; if(o.k[1]===':'){ bx.save(); bx.beginPath(); bx.rect(0,0,W,gy); bx.clip(); person(bx,o,o.k.slice(2),px,y+(1-pop)*S*2.4,s,t,o.i%2); bx.restore(); } else { bx.save(); bx.beginPath(); bx.rect(-9,0,W+18,gy); bx.clip(); stand(bx,o.k,px,y,s,pop,(1-enter)*.3); bx.restore(); } }
 ground(bx,cam,gy,L);
 // title: drops in letter by letter, tumbles away as time moves on
 if(p<1.3) for(const l of letters){ const d=.12+l.i*.085,u=clamp((live-d)/.42),b=(live-d-.42); if(u<=0&&!calm) continue; let y=l.y-(calm?0:(1-u*u)*H*.95),r=0,sq=1; if(b>0&&b<.5&&!calm){ const w=Math.exp(-b*9); y-=abs(sin(b*13))*lay.lh*.16*w; sq=1-.13*w*cos(b*26); } const f=clamp((p-.16-rnd(l.i*3)*.22)/.62); if(f>0){ y+=f*f*H*1.15-f*H*.16; r=f*(rnd(l.i+9)-.5)*5; } const h=hopY(l,t); y-=h*lay.lh*.45; mid(c,l.k,l.x-cam*S*.35,y,r,l.s,2-sq,sq); if(p<.1) taps.push({o:l,x:l.x,y,r:lay.lh*.42}); if(!l.hit&&live>d+.42){ l.hit=1; if(!calm){ sparkle(l); } } }
 // hero line-up
 if(sx(vw*.7)>-S*3) for(const o of heroD){ const d=1.05+o.i*.09,u=calm?1:back(clamp((live-d)/.5)); if(u<=0) continue; const x=sx(o.x); if(x<-S*2||x>W+S*2||(H<520&&abs(o.x*S)<150)) continue; c.save(); c.beginPath(); c.rect(0,-H,W,H+gy); c.clip(); person(c,o,o.k,x,gy+(1-u)*S*2.6,S,t,o.i%3===1); c.restore(); }
 // the car: parts fly in, then it drives, then the real crash is played back and forth
 const f=crashF(p); let Pn; if(p<3.3){ const x=carAt(p),roll=-(x-XB)/.4/RAD,fr=FR[0]; Pn=REL.map((r,i)=>[x+r[0],r[1],i===1||i===2?roll:i===4||i===5?roll*2:0]); } else Pn=frame(f).map(q=>q&&[q[0]+OX,q[1],q[2]]);
 const shake=p>3.55&&p<4.3&&!calm?sin(p*190)*S*.05*(1-ease(3.55,4.3,p)):0; c.save(); c.translate(0,shake);
 if(p>.5){ const put=i=>{ const q=Pn[i]; let [x,y,r]=q,s=S,X=sx(x),Y=gy-y*S,al=1; const n=ORDER.indexOf(i),e=clamp((p-(1.0+n*.088))/.30); if(e<=0) return; if(e<1){ const b=back(e),w=1-b,a=rnd(i*5+2)*TAU; X+=cos(a)*W*.62*w; Y-=(abs(sin(a))*.8+.35)*H*.75*w-sin(e*PI)*0; r+=w*(rnd(i)*700-350); s*=1+max(0,w)*2.6; } spr(c,'car.'+i,X,Y,-r*RAD,s); };
  if(p>2.12){ const e=back(clamp((p-2.12)/.2)); if(p<3.3){ const x=carAt(p); c.save(); if(e<1) c.translate(0,-(1-e)*H*.9); driver(c,[[x,REL[0][1],0]],0,cam,gy,t); c.restore(); } else driver(c,Pn,f,cam,gy,t); }
  if(p>2.1) belt(c,Pn,cam,gy); for(const i of[10,11,8,9,7,6,3,4,5,0,1,2]) if(A['car.'+i]) put(i);
  if(p>2.3&&(p<3.55)&&!calm){ const x=Pn[8][0],y=Pn[8][1]; for(let i=0;i<5;i++){ const u=(t*1.4+i/5)%1; puff(c,sx(x-.4-u*1.4),gy-(y+.1+u*.7)*S,S*(.08+u*.24),.5*(1-u)); } } }
 // the wall
 if(p>2.2&&p<7.7){ const q=p<3.3?frame(0).map(q=>q&&[q[0]+OX,q[1],q[2]]):Pn; for(let i=12;i<K.length;i++){ const e=q[i]; if(!e) continue; const X=sx(e[0]); if(X<-S||X>W+S) continue; spr(c,KEY[K[i]],X,gy-e[1]*S,-e[2]*RAD,S); }
  if(f>8&&f<26) for(let i=0;i<16;i++){ const u=(f-8-rnd(i)*3)/15; if(u>0&&u<1) puff(c,sx(OX+2.2+rnd(i*3)*1.6+u*(rnd(i*7)*5-1)),gy-(.2+rnd(i*11)*2.4+u*1.1)*S,S*(.12+u*.7),.75*(1-u)); } }
 c.restore();
 for(const [k,a,b,x0,x1,h,z] of LEAP){ const u=(p-a)/(b-a); if(u<=0||u>=1) continue; const s=S*z*(W<600?1.0:1.12),m=size(k,s)[1]; mid(c,k,mix(x0,x1,u)*W,H+m*.6-4*u*(1-u)*(h*H*(W<600?.62:.8)+m*.6),(u-.5)*(rnd(a*9)>.5?5:-5),s); }
 // hero words ride away with the camera
 $h.hint.style.opacity=p<.25?1:0; const he=$h.hero; const off=-cam*S; if(p<1.2){ he.style.visibility='visible'; he.style.transform=`translate3d(${off}px,0,0)`; he.style.opacity=calm?1:ease(1.15,1.5,live); } else he.style.visibility='hidden'; }
function sparkle(l){ if(rnd(l.i*7)>.2) sparks.push(...Array.from({length:5},()=>({x:l.x+(Math.random()-.5)*lay.lh*.6,y:l.y+lay.lh*.4,vx:(Math.random()-.5)*S*5,vy:-Math.random()*S*3,l:.7,r:S*.035,g:true}))); }

/* ---------- things to throw ---------- */
const M=window.Matter; const toy={on:false,b:[],hist:[],hold:false}; const play=$('#play');
const DROP=[['Crate','b'],['Ball','c'],['Watermelon','o'],['Keg','b'],['Apple','c'],['WoodWheel','c'],['Bookshelf','b'],['Pineapple','b'],['Tube','c'],['Crate','b'],['Cheese','b'],['Extinguisher','b'],['Cannon','b'],['Bread','b'],['SwingRecord','c'],['Gramophone','b'],['Boiler','b'],['Anchor','b'],['Bucket','b'],['Brick','b'],['Brick','b'],['Brick','b'],['Crate','b'],['Desk','b']];
function toyStart(){ if(toy.on||!M) return; toy.on=true; toy.S=S*.92; toy.e=M.Engine.create({positionIterations:8,velocityIterations:6,constraintIterations:4}); toy.e.gravity.y=1; const g=H-G*1.55,st={isStatic:true,friction:.7}; toy.g=g; toy.w=W; M.Composite.add(toy.e.world,[M.Bodies.rectangle(W/2,g+300,W*4,600,st),M.Bodies.rectangle(-150,g-3000,300,8000,st),M.Bodies.rectangle(W+150,g-3000,300,8000,st)]);
 const n=W<560?11:W<1000?16:24; for(let i=0;i<n;i++) add(DROP[i],W*(.1+.8*rnd(i*3+1)),-S*(1+i*.95)); rag('wood',W*.34,-S*2.5); if(W>760){ rag('dress',W*.68,-S*6); rag('steel',W*.5,-S*10); } }
function add([k,s],x,y){ const [w,h]=size(k,toy.S),o={restitution:k==='Ball'?.75:.22,friction:.55,frictionAir:.006,density:.0012}; const b=s==='c'?M.Bodies.circle(x,y,min(w,h)/2*.93,o):s==='o'?M.Bodies.rectangle(x,y,w*.9,h*.9,{...o,chamfer:{radius:h*.4}}):M.Bodies.rectangle(x,y,w*.93,h*.95,o); M.Body.setAngle(b,(Math.random()-.5)*1.6); toy.b.push({b,k}); M.Composite.add(toy.e.world,b); }
let grp=-1; function rag(name,x,y){ const s=toy.S,R=TG.rig[name],g=grp--,bs=[]; const sz=[[.6,.86],[.54,.54],[.24,.52],[.22,.5],[.27,.54],[.25,.5],[.24,.52],[.22,.5],[.27,.54],[.25,.5]]; for(let i=0;i<10;i++){ const p=R.b[i],o={collisionFilter:{group:g},friction:.6,frictionAir:.012,density:.0011,restitution:.1},X=x+p[0]*s,Y=y-p[1]*s; const b=i===1?M.Bodies.circle(X,Y,.27*s,o):M.Bodies.rectangle(X,Y,sz[i][0]*s,sz[i][1]*s,{...o,chamfer:{radius:.1*s}}); bs.push(b); toy.b.push({b,k:name+'.'+i,d:name,i}); }
 M.Composite.add(toy.e.world,bs); const par={1:0,2:0,3:2,4:0,5:4,6:0,7:6,8:0,9:8}; for(const c in par){ const a=bs[par[c]],b=bs[c],v=R.j[c],px=x+v[0]*s,py=y-v[1]*s; M.Composite.add(toy.e.world,M.Constraint.create({bodyA:a,pointA:{x:px-a.position.x,y:py-a.position.y},bodyB:b,pointB:{x:px-b.position.x,y:py-b.position.y},length:0,stiffness:.75,damping:.1})); }
 bs.forEach((b,i)=>{ b.home=i; b.mate=bs[i<2?0:i%2?i-1:0]; }); }
function limits(){ // joints only bend so far, like the real ones
 for(const o of toy.b) if(o.d&&o.i){ const a=o.b.angle-o.b.mate.angle,lim=o.i===1?.5:o.i===2||o.i===6?2.9:o.i%2?1.5:1.0; if(abs(a)>lim){ const d=(abs(a)-lim)*(a>0?1:-1)*.12; M.Body.setAngularVelocity(o.b,o.b.angularVelocity*.8-d); M.Body.setAngularVelocity(o.b.mate,o.b.mate.angularVelocity*.9+d*.4); } } }
function toyStep(){ if(!toy.on) return; if(toy.w!==W&&toy.w){ toyReset(); return; }
 if(toy.hold){ if(toy.pick) drop(); for(let q=0;q<3&&toy.hist.length>1;q++) toy.hist.pop(); const s=toy.hist[toy.hist.length-1]; if(s){ while(toy.b.length>s.n){ const o=toy.b.pop(); M.Composite.remove(toy.e.world,o.b); } toy.b.forEach((o,i)=>{ const k=i*3; M.Body.setPosition(o.b,{x:s.p[k],y:s.p[k+1]}); M.Body.setAngle(o.b,s.p[k+2]); M.Body.setVelocity(o.b,{x:0,y:0}); M.Body.setAngularVelocity(o.b,0); }); } toy.undone=true; return; }
 if(toy.undone){ toy.undone=false; const n=toy.hist.length,a=toy.hist[n-1],b=toy.hist[n-2]; if(a&&b&&a.n===b.n) toy.b.forEach((o,i)=>{ const k=i*3; M.Body.setVelocity(o.b,{x:a.p[k]-b.p[k],y:a.p[k+1]-b.p[k+1]}); M.Body.setAngularVelocity(o.b,a.p[k+2]-b.p[k+2]); }); }
 for(let q=0;q<2;q++){ limits(); M.Engine.update(toy.e,1000/120); } const p=new Float32Array(toy.b.length*3); toy.b.forEach((o,i)=>{ const v=o.b.velocity,m=24,hi=o.b.position.y<20&&v.y<0; if(abs(v.x)>m||abs(v.y)>m||hi) M.Body.setVelocity(o.b,{x:clamp(v.x,-m,m),y:clamp(v.y,-m,m)*(hi?.82:1)}); p[i*3]=o.b.position.x; p[i*3+1]=o.b.position.y; p[i*3+2]=o.b.angle; }); toy.hist.push({n:toy.b.length,p}); if(toy.hist.length>1500) toy.hist.shift(); }
function toyReset(){ toy.on=false; toy.b=[]; toy.hist=[]; toy.pick=null; toyStart(); }
const DORD=[5,4,9,8,0,3,2,7,6,1];
function toyDraw(c,top){ if(!toy.on) return; c.save(); c.translate(0,top); const dolls={}; for(const o of toy.b){ if(o.d){ const k=o.b.collisionFilter.group; (dolls[k]=dolls[k]||[])[o.i]=o; } else mid(c,o.k,o.b.position.x,o.b.position.y,o.b.angle,toy.S); }
 for(const k in dolls) for(const i of DORD){ const o=dolls[k][i]; if(!o) continue; const v=hypot(o.b.velocity.x,o.b.velocity.y); spr(c,i===1?o.d+'.1'+(toy.hold||v>5||(toy.pick&&toy.pick.d===o.b.collisionFilter.group)?'o':'g'):o.k,o.b.position.x,o.b.position.y,o.b.angle,toy.S); } c.restore(); }
const pos=e=>{ const r=play.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; };
function hitToy(p,pad){ if(!toy.on||toy.hold) return null; const all=toy.b.map(o=>o.b); let h=M.Query.point(all,p); if(!h.length&&pad) for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){ h=M.Query.point(all,{x:p.x+a*pad,y:p.y+b*pad}); if(h.length) break; } return h.length?h[h.length-1]:null; }
function grab(p,pad){ const b=hitToy(p,pad); if(!b) return false; const k=M.Constraint.create({pointA:{...p},bodyB:b,pointB:M.Vector.rotate({x:p.x-b.position.x,y:p.y-b.position.y},0),length:.01,stiffness:.14,damping:.08}); toy.pick={k,b,d:b.collisionFilter.group<0?b.collisionFilter.group:0}; M.Composite.add(toy.e.world,k); play.classList.add('grabbing'); return true; }
function drag(p){ if(toy.pick){ toy.pick.k.pointA.x=clamp(p.x,4,W-4); toy.pick.k.pointA.y=min(p.y,toy.g-4); } }
function drop(){ if(toy.pick){ M.Composite.remove(toy.e.world,toy.pick.k); toy.pick=null; play.classList.remove('grabbing'); } }
const onUi=e=>e.target.closest('a,button');
play.addEventListener('touchstart',e=>{ if(onUi(e)||e.touches.length>1) return; if(grab(pos(e.touches[0]),16)) e.preventDefault(); },{passive:false});
play.addEventListener('touchmove',e=>{ if(toy.pick){ e.preventDefault(); drag(pos(e.touches[0])); } },{passive:false});
addEventListener('touchend',drop); addEventListener('touchcancel',drop);
play.addEventListener('mousedown',e=>{ if(!onUi(e)&&grab(pos(e))) e.preventDefault(); }); addEventListener('mousemove',e=>{ if(toy.pick) drag(pos(e)); else if(e.target===play||play.contains(e.target)) play.classList.toggle('grab',!!hitToy(pos(e))); }); addEventListener('mouseup',drop);
const hold=$('#hold'),setHold=v=>{ toy.hold=v; hold.classList.toggle('down',v); };
hold.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ hold.setPointerCapture(e.pointerId) }catch(_){} setHold(true); }); for(const n of['pointerup','pointercancel','lostpointercapture']) hold.addEventListener(n,()=>setHold(false)); hold.addEventListener('contextmenu',e=>e.preventDefault());
hold.addEventListener('keydown',e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); setHold(true); } }); hold.addEventListener('keyup',()=>setHold(false)); hold.addEventListener('blur',()=>setHold(false));
$('#more').onclick=()=>{ toyStart(); if(toy.b.length>(W<560?44:90)) return; for(let i=0;i<5;i++) add(DROP[floor(Math.random()*DROP.length)],W*(.12+Math.random()*.76),-S*(.8+i*.9)); };

/* ---------- pokes ---------- */
addEventListener('pointerdown',e=>{ if(e.target.closest('a,button')) return; for(let i=taps.length-1;i>=0;i--){ const q=taps[i]; if(hypot(e.clientX-q.x,e.clientY-q.y)<q.r){ q.o.hop=now; if(!calm) spark(q.x,q.y-S*.3,9); break; } } });

/* ---------- main loop ---------- */
const $h={hero:$('#hero'),hint:$('#hint'),stage:$('#stage'),play,join:$('#join'),sheet:$('#sheet'),bye:$('#bye'),rew:$('#rew'),bar:$('#barcta'),says:$$('#stage .say')};
const PEEK=[['hanbok',.10],['armor',.27],['copper',.46],['doctor',.65],['camo',.85]].map((q,i)=>({k:q[0],x:q[1],i:i+3,hop:-9})),SIDE=[['Gramophone',.14,-1],['FieldGun',.28,1],['Boiler',.42,-1],['Cannon',.55,1],['TeslaCoil',.68,-1],['Bomb',.80,1],['Generator',.92,-1]];
const LAST=['camo','wood','tophat','dress','hanbok','copper','steel','doctor','cap','armor'].map((k,i)=>({k,i,hop:-9}));
let now=0,lastY=scrollY,prev=0,ready=false,acc=0;
function tick(ms){ requestAnimationFrame(tick); if(!ready) return; now=ms/1000; const dt=min(.05,now-prev); prev=now; const y=scrollY; const vy=y-lastY; lastY=y;
 bx.setTransform(D,0,0,D,0,0); fx.setTransform(D,0,0,D,0,0); fx.clearRect(0,0,W,L); taps=[];
 const top=e=>e.offsetTop-y; const stT=top($h.stage),raw=clamp(-stT/H,0,6.6); P=calm||abs(raw-P)>2.5?raw:P+(raw-P)*(1-Math.exp(-dt*13)); if(abs(raw-P)<.0005) P=raw;
 const pT=top(play),jT=top($h.join),bT=top($h.bye),jH=$h.join.offsetHeight; let d; // time of day
 if(P<6.4) d=P<5?mix(0,1,ease(0,2.2,P))+mix(0,.95,ease(3.0,4.85,P)):mix(1.95,.9,ease(5,6.25,P)); else d=.9; const u=clamp((H-pT)/H); d=mix(d,2,u); d=mix(d,3,clamp((H-jT)/(H*1.1))); d=mix(d,4,clamp((H*.9-bT)/(H*.8)));
 const inStage=stT+$h.stage.offsetHeight>0; backdrop(bx,d,camS+(inStage?0:0),y,now);
 fx.save(); const lift=min(0,stT+$h.stage.offsetHeight-H); if(inStage){ bx.save(); bx.translate(0,lift); fx.translate(0,lift); stage(P,now); bx.restore(); } else camS=camAt(6.6); fx.restore();
 for(const s of $h.says){ const a=+s.dataset.a,b=+s.dataset.b,on=P>a&&P<b; if(s.on!==on){ s.on=on; s.classList.toggle('on',on); } if(on){ const e=clamp((P-a)/.16),o=clamp((P-b+.14)/.14); s.style.transform=`translate3d(${(1-back(e))*W*.5-o*o*W*1.1}px,0,0)`; s.style.opacity=min(1,e*2.5); } }
 // playground
 if(pT<H*.75&&pT>-H){ if(!toy.on&&pT<H*.6) toyStart(); acc=min(acc+dt,.05); while(acc>=1/60){ toyStep(); acc-=1/60; } }
 if(pT<L&&pT>-H-200&&(toy.on||pT<L)){ { const e=pT+H+G*.7; ground(bx,0,pT+H-G*1.55,min(L,e)); bx.fillStyle=INK; bx.fillRect(0,e-3,W,6); } toyDraw(fx,pT); }
 // sign-up sheet: everyone peeks over it
 if(jT<L&&jT+jH>-H){ const r=$h.sheet.getBoundingClientRect(),s=min(S*1.12,r.width/5.6),up=back(clamp((H*.96-r.top)/(H*.34))); for(const [k,f,dir] of SIDE){ const Y=r.top+r.height*f; if(Y<-300||Y>H+300) continue; const e=back(clamp((H*.98-Y)/(H*.22))),q=S*(W<700?1.25:1.5),[w]=size(k,q),X=dir<0?r.left-(e*(W<700?.32:.5)-.5)*w:r.right+(e*(W<700?.32:.5)-.5)*w; mid(bx,k,X,Y,dir*.16*e+(calm?0:sin(now*1.7+f*9)*.03),q); }
  bx.save(); bx.beginPath(); bx.rect(0,-9,W,r.top+30); bx.clip(); PEEK.forEach((o,i)=>{ if(W<480&&(i===1||i===3)) return; person(bx,o,o.k,r.left+r.width*(W<480?[.16,0,.5,0,.84][i]:o.x),r.top+s*(3.0-2.05*up),s,now,i%2===0); }); bx.restore(); }
 // goodbye
 if(bT<L){ const g=bT+$h.bye.offsetHeight-G*1.1; const n=W<560?5:W<1000?7:10,s=min(S*1.15,W/(n*1.5)); ground(bx,0,g,max(L,g+G*2)); fx.save(); fx.beginPath(); fx.rect(0,-9,W,g+9); fx.clip(); const up=(H*1.02-g+S*2.2)/(H*.35); LAST.slice(0,n).forEach((o,i)=>{ const e=back(clamp(up*1.6-abs(i-(n-1)/2)*.14)); person(fx,o,o.k,W*(i+.5)/n,g+(1-e)*s*2.7,s,now,i%2===1); }); fx.restore(); }
 // sparks
 if(sparks.length){ for(const q of sparks){ q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=S*24*dt; q.l-=dt*1.5; if(q.g) gear(fx,q.x,q.y,q.r*1.7,q.x*.05,'#ffcf1f',6); else { fx.fillStyle='#fff3b8'; fx.fillRect(q.x-q.r/2,q.y-q.r/2,q.r,q.r); } } sparks=sparks.filter(q=>q.l>0); }
 // rewinding: by the story, by the thumb, or by the button
 if(vy<-1.5&&inStage&&y>30) rewOn=now+.25; const r=toy.hold||now<rewOn||(inStage&&P>5.03&&P<6.2&&raw>=P-.002&&vy>=0); if(r!==$h.rew.v){ $h.rew.v=r; $h.rew.classList.toggle('on',r); }
 if(r&&!calm){ fx.fillStyle='rgba(255,255,255,.10)'; for(let i=0;i<7;i++){ const Y=((i/7+now*(.35+.1*(i%3)))%1)*L; fx.fillRect(0,Y,W,2+(i%3)*5); } }
 const bar=P>.75&&!(jT<H*.4); if(bar!==$h.bar.v){ $h.bar.v=bar; $h.bar.classList.toggle('on',bar); } }
measure(true); world(); addEventListener('resize',()=>{ const a=W,b=H; measure(); if(a!==W||b!==H) world(); });
Promise.all([load('assets/dolls.webp'),load('assets/props.webp')]).then(r=>{ IM[0]=r[0]; IM[1]=r[1]; t0=performance.now()/1000+.05; prev=t0; ready=!!r[0]&&!!r[1]; if(!ready) $('#hero').style.opacity=1; });
window.TGdbg={toy,get P(){return P}}; requestAnimationFrame(tick);
})();
