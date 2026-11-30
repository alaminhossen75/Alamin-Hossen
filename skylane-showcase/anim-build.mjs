// Builds anim.html: one SkyLane screen per video (pick with ?s=0..5), animated inside the
// phone like an app-gallery reel: sections build in, then one key interaction plays.
// Every motion is a Web Animation so render.mjs can scrub it frame by frame.
import fs from 'fs';
const here = new URL('.', import.meta.url).pathname;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>SkyLane screen animation</title><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden;background:#FAFAFA;font-family:Inter,system-ui,sans-serif;color:#141414;-webkit-font-smoothing:antialiased}
h3{position:absolute;left:72px;top:70px;font-size:72px;font-weight:700;letter-spacing:-.05em;line-height:1}
.cnt{position:absolute;right:64px;top:62px;font-size:32px;color:#B8B8B8;background:#fff;border-radius:999px;padding:16px 26px;letter-spacing:-.03em;box-shadow:0 10px 26px rgba(0,0,0,.07),0 1px 2px rgba(0,0,0,.05)}
.cnt b{color:#141414;font-weight:600}
.phone{position:absolute;left:50%;top:196px;width:516px;height:1090px;margin-left:-258px;border-radius:80px;background:#0D0D0D;padding:12px;
  box-shadow:0 0 0 3px #EDEDED,0 0 0 6px #C9CACD,0 0 0 7px #B3B4B8,0 40px 70px rgba(0,0,0,.16),0 12px 24px rgba(0,0,0,.08)}
.phone:before,.phone:after{content:"";position:absolute;left:-9px;width:3px;border-radius:2px;background:#BDBEC2}
.phone:before{top:210px;height:70px}.phone:after{top:300px;height:70px}
.side{position:absolute;right:-9px;top:260px;width:3px;height:100px;border-radius:2px;background:#BDBEC2}
.scr{position:relative;width:492px;height:1066px;border-radius:68px;overflow:hidden;isolation:isolate}
.crop{position:absolute;overflow:hidden}
.crop img{position:absolute;display:block}
.patch{position:absolute}
.tap{position:absolute;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(20,20,20,.16);border:2.5px solid rgba(255,255,255,.95);box-shadow:0 4px 14px rgba(0,0,0,.18);z-index:20;opacity:0}
.burst{position:absolute;inset:0;border-radius:68px;overflow:hidden;background:#FF5A1F;z-index:15;display:grid;place-items:center;text-align:center;color:#fff}
.burst .stage{position:relative;width:300px;height:300px;margin:0 auto}
.burst .ring{position:absolute;left:50%;top:50%;border-radius:50%;transform:translate(-50%,-50%)}
.burst .core{position:absolute;left:50%;top:50%;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;background:#FFFFFF;display:grid;place-items:center;box-shadow:0 14px 30px rgba(120,30,0,.25)}
.burst .core svg{width:56px;height:56px}
.burst .glow{position:absolute;left:50%;top:44%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),rgba(255,255,255,0) 65%)}
.burst .wave{position:absolute;left:50%;top:50%;width:112px;height:112px;border-radius:50%;border:3px solid rgba(255,255,255,.7);transform:translate(-50%,-50%);opacity:0}
.burst .chip{display:inline-block;font-style:normal;font-size:15px;font-weight:600;color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:8px 16px;margin-top:16px}
.burst .stage{perspective:600px}
.burst .cf{position:absolute;left:50%;top:50%;width:14px;height:6px;border-radius:2px}
.burst b{display:block;font-size:30px;font-weight:700;letter-spacing:-.04em;margin-top:6px}
.burst s{display:block;text-decoration:none;font-size:17px;color:rgba(255,255,255,.85);margin-top:8px}
.toast{position:absolute;left:50%;top:70px;z-index:16;display:flex;align-items:center;gap:10px;background:#fff;border-radius:99px;padding:14px 22px;font-size:18px;font-weight:600;white-space:nowrap;box-shadow:0 14px 30px rgba(0,0,0,.16)}
.toast svg{width:22px;height:22px}
.scan{position:absolute;width:5px;border-radius:3px;background:#FF5A1F;box-shadow:0 0 22px 8px rgba(255,90,31,.5);z-index:14}
.shine{position:absolute;overflow:hidden;z-index:12;pointer-events:none}
.shine i{position:absolute;top:0;bottom:0;width:120px;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))}
</style></head><body>
<h3 id="ttl"></h3><span class="cnt"><b id="num"></b>/6</span>
<div class="phone"><span class="side"></span><div class="scr" id="scr"></div></div>
<script>
const SCREENS=[
 {t:'Home',img:'01-home.png',bg:'#EFEFEF',flow:true,
  rows:[[0,58,'s'],[58,106],[106,170,'tabs'],[170,327],[327,425],[425,497],[497,630],[630,744],[744,826,'nav'],[826,844]],
  out:14.6,
  fx:[['spin',[178,229,215,266],1.9],['tap',[196.5,247.5],1.75],['tap',[195,454],3.1],['type',[64,440,330,468],'Dubai, next weekend',3.35],
      ['tap',[207,137],5.35],['tab',1,5.5],['page','07-hotels.png',[[170,315],[315,414],[414,486],[486,844]],5.5,1],
      ['tap',[324,137],7.05],['tab',2,7.2],['page','08-cars.png',[[170,326],[326,425],[425,497],[497,844]],7.2,1],
      ['tap',[82,137],8.75],['tab',0,8.9],['back',8.9]]},
 {t:'Flight options',img:'02-flight-options.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[112,178],[180,282,'items'],[284,440,'card'],[440,594,'card'],[594,744,'card'],[744,844,'up']],
  items:[[16,185,62,271],[68,185,114,271],[120,185,166,271],[171,185,219,271,'pop'],[224,185,270,271],[276,185,322,271],[328,185,374,271]],
  fx:[['route',[96,375,298,403],'#FDFCFC',[183,376,209,402],1.35],['route',[86,528,298,556],'#F9F9F9',[179,529,205,555],1.5],['route',[96,681,298,709],'#F9F9F9',[183,682,209,708],1.65],
      ['count',[296,303,356,330],'#FEFDFC',[289,301,312,324,333,338],0.95],
      ['tap',[195,362],2.9],['press',[20,291,370,434],'#EFEFEF',3.05],['tap',[195,788],4.0],['press',[20,760,370,816],'#EFEFEF',4.15],['shine',[20,760,370,816],4.6]]},
 {t:'Flight details',img:'03-flight-details.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[114,180],[184,228],[230,282],[290,358],[386,612],[618,844]],
  fx:[['cover',[16,186,222,228],'#EFEFEF','#CFCFCF',1.35,0.9],['cover',[40,540,330,568],'#F8F8F8','#EEEEEE',2.35,0.9],['tap',[195,324],3.9],['press',[20,297,370,352],'#EFEFEF',4.05]]},
 {t:'Choose seat',img:'04-choose-seat.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[112,844,'plane']],
  fx:[['seat',[38,604,78,644],2.65],['tap',[58,624],2.5],['tap',[195,781],3.95],['press',[20,752,370,810],'#FFFFFF',4.1],['shine',[20,752,370,810],4.55]]},
 {t:'Review & pay',img:'05-review-pay.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,112],[118,331],[331,530],[530,661],[661,750],[750,844,'up']],
  out:11.3,
  fx:[['tap',[195,781],2.35],['press',[20,752,370,810],'#EFEFEF',2.5],['burst',[195,781],2.8]]},
 {t:'Boarding pass',img:'06-boarding-pass.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,116],[116,166,'pill'],[166,624,'ticket'],[624,844,'late']],
  fx:[['fly',[186,249,207,270],'#141414',1.3],['scan',[58,508,334,568],2.05],['tap',[104,656],3.65],['press',[20,632,189,681],'#EFEFEF',3.8],['toast',4.05]]},
 {t:'Hotels',img:'07-hotels.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,106],[106,168],[172,312],[314,410],[412,480],[484,744],[744,844,'up']],
  fx:[['spin',[174,223,214,263],1.9],['tap',[194,243],1.75],['tap',[195,444],3.3],['type',[64,430,330,458],'Dubai Marina, 2 guests',3.55],['tap',[140,600],5.0],['press',[20,529,264,744],'#EFEFEF',5.15]]},
 {t:'Cars',img:'08-cars.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,106],[106,168],[172,322],[324,420],[422,490],[494,744],[744,844,'up']],
  fx:[['spin',[175,227,215,267],1.9],['tap',[195,247],1.75],['tap',[195,454],3.3],['type',[64,440,330,468],'DXB Airport, 4 days',3.55],['tap',[140,610],5.0],['press',[20,539,264,744],'#EFEFEF',5.15]]},
];
const i=+(new URLSearchParams(location.search).get('s')||0);const S=SCREENS[i];
document.getElementById('ttl').textContent=S.t;document.getElementById('num').textContent=i+1;
const scr=document.getElementById('scr');scr.style.background=S.bg;
const K=492/390, src='screens/'+S.img, E='cubic-bezier(.2,.8,.2,1)';
const px=v=>v*K+'px';
const ROWS=[];
// interaction layers live inside the section row that contains them, so they build in with it
const STRIPS=[];
const host=(y0,y1)=>STRIPS.find(h=>y0>=h.y0&&y1<=h.y1)||ROWS.find(h=>y0>=h.y0&&y1<=h.y1)||{el:scr,y0:0};
function crop(x0,y0,x1,y1,z=1,h=host(y0,y1)){const d=document.createElement('div');d.className='crop';Object.assign(d.style,{left:px(x0-(h.x0||0)),top:px(y0-h.y0),width:px(x1-x0),height:px(y1-y0),zIndex:z});
  const im=document.createElement('img');im.src=src;Object.assign(im.style,{left:px(-x0),top:px(-y0),width:px(390),height:px(844)});d.appendChild(im);h.el.appendChild(d);return d;}
function patch(r,bg,z){const h=host(r[1],r[3]);const d=document.createElement('div');d.className='patch';Object.assign(d.style,{left:px(r[0]-(h.x0||0)),top:px(r[1]-h.y0),width:px(r[2]-r[0]),height:px(r[3]-r[1]),background:bg,zIndex:z});h.el.appendChild(d);return d;}
const at=(el,kf,t,dur,ease=E)=>el.animate(kf,{delay:t*1000,duration:dur*1000,easing:ease,fill:'both'});
// HTML tab bar so the active pill can slide between tabs (smart-animate style)
const SMOOTH='cubic-bezier(.65,0,.35,1)', OUTQ='cubic-bezier(.22,1,.36,1)';
const PLANE='M15.8667 3.7804C16.7931 3.03188 17.8307 2.98644 18.9644 3.00233C19.5508 3.01055 19.844 3.01467 20.0792 3.10588C20.4524 3.2506 20.7494 3.54764 20.8941 3.92081C20.9853 4.15601 20.9894 4.4492 20.9977 5.03557C21.0136 6.16926 20.9681 7.20686 20.2196 8.13326C19.5893 8.91337 18.5059 9.32101 17.9846 10.1821C17.5866 10.8395 17.772 11.5203 17.943 12.2209L19.2228 17.4662C19.4779 18.5115 19.2838 19.1815 18.5529 19.9124C18.164 20.3013 17.8405 20.2816 17.5251 19.779L13.6627 13.6249L11.8181 15.0911C11.1493 15.6228 10.8149 15.8886 10.6392 16.2627C10.2276 17.1388 10.4889 18.4547 10.5022 19.4046C10.5096 19.9296 10.0559 20.9644 9.41391 20.9993C9.01756 21.0209 8.88283 20.5468 8.75481 20.2558L7.52234 17.4544C7.2276 16.7845 7.21552 16.7724 6.54556 16.4777L3.74415 15.2452C3.45318 15.1172 2.97914 14.9824 3.00071 14.5861C3.03565 13.9441 4.07036 13.4904 4.59536 13.4978C5.54532 13.5111 6.86122 13.7724 7.73734 13.3608C8.11142 13.1851 8.37724 12.8507 8.90888 12.1819L10.3751 10.3373L4.22103 6.47489C3.71845 6.15946 3.69872 5.83597 4.08755 5.44715C4.8185 4.7162 5.48851 4.52214 6.53377 4.77718L11.7791 6.05703C12.4797 6.22798 13.1605 6.41343 13.8179 6.0154C14.679 5.49411 15.0866 4.41074 15.8667 3.7804Z';
const TABICON=[c=>'<path d="'+PLANE+'" fill="'+c+'" stroke="'+c+'" stroke-width="1.5" stroke-linejoin="round"/>',
 c=>'<path d="M16 10L18.15 10.64C19.52 11.06 20.21 11.26 20.6 11.79C21 12.33 21 13.04 21 14.48V22M8 9L11 9M8 13L11 13M12 22V19C12 18.06 12 17.59 11.71 17.29C11.41 17 10.94 17 10 17H9C8.06 17 7.59 17 7.29 17.29C7 17.59 7 18.06 7 19V22M2 22L22 22M3 22V6.72C3 4.21 3 2.95 3.79 2.33C4.58 1.71 5.75 2.04 8.08 2.72L13.08 4.17C14.48 4.58 15.19 4.78 15.59 5.34C16 5.9 16 6.65 16 8.17V22" stroke="'+c+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
 c=>'<path d="M2.5 12L4.5 13M21.5 12.5L19.5 13M8 17.5L8.25 16.89C8.61 15.97 8.79 15.52 9.17 15.26C9.56 15 10.05 15 11.03 15H12.97C13.95 15 14.44 15 14.83 15.26C15.21 15.52 15.39 15.97 15.75 16.89L16 17.5M2 17V19.88C2 20.26 2.24 20.61 2.62 20.78C2.87 20.89 3.11 21 3.39 21H5.11C5.39 21 5.63 20.89 5.88 20.78C6.26 20.61 6.5 20.26 6.5 19.88V18M17.5 18V19.88C17.5 20.26 17.74 20.61 18.12 20.78C18.37 20.89 18.61 21 18.89 21H20.61C20.89 21 21.13 20.89 21.38 20.78C21.76 20.61 22 20.26 22 19.88V17M4.5 9L5.59 5.74C6.03 4.42 6.25 3.76 6.77 3.38C7.3 3 7.99 3 9.38 3H14.62C16.01 3 16.7 3 17.23 3.38C17.75 3.76 17.97 4.42 18.41 5.74L19.5 9M4.5 9H19.5C20.46 10.01 22 11.42 22 13V16.47C22 17.04 21.62 17.52 21.12 17.59L18 18H6L2.88 17.59C2.38 17.52 2 17.04 2 16.47V13C2 11.42 3.54 10.01 4.5 9Z" stroke="'+c+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'];
const TABS=[['Flights',50,70,20,124],['Hotels',176,197,145,123],['Cars',302,323,270,108]];
let PILL=null;const TABLAB=[];
function tabRow(y0,y1){const r=document.createElement('div');Object.assign(r.style,{position:'absolute',left:0,top:px(y0),width:px(390),height:px(y1-y0),zIndex:11});scr.appendChild(r);
  PILL=document.createElement('div');Object.assign(PILL.style,{position:'absolute',top:px(112-y0),height:px(50),left:px(20),width:px(124),borderRadius:px(25),
    background:'linear-gradient(#FFFFFF,#F8F8F8)',border:'1.5px solid #fff',boxShadow:'0 10px 28px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04)'});r.appendChild(PILL);
  TABS.forEach(([name,ix,tx],k)=>{const g=document.createElement('div');Object.assign(g.style,{position:'absolute',left:px(ix-10),top:px(137-y0-12),height:px(24),display:'flex',alignItems:'center'});
    const mkv=(col,w)=>{const v=document.createElement('div');Object.assign(v.style,{position:'absolute',left:0,top:0,display:'flex',alignItems:'center',gap:px(tx-ix-10),whiteSpace:'nowrap',height:px(24)});
      v.innerHTML='<svg viewBox="0 0 24 24" fill="none" style="width:'+px(20)+';height:'+px(20)+'">'+TABICON[k](col)+'</svg><span style="font:'+w+' '+(16*K)+'px Inter;letter-spacing:-.01em;color:'+col+'">'+name+'</span>';g.appendChild(v);return v;};
    const off=mkv('#9B9B9B',400),on=mkv('#1A1A1A',600);on.style.opacity=k===0?1:0;off.style.opacity=k===0?0:1;TABLAB.push({on,off});r.appendChild(g);});
  return r;}
let curTab=0;
function goTab(k,t){const [,, ,l,w]=TABS[k];const [,, ,l0,w0]=TABS[curTab];
  PILL.animate([{left:px(l0),width:px(w0)},{left:px(l),width:px(w)}],{delay:t*1000,duration:650,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
  const a=TABLAB[curTab],b=TABLAB[k];
  a.on.animate([{opacity:1},{opacity:0}],{delay:t*1000,duration:300,fill:'forwards'});a.off.animate([{opacity:0},{opacity:1}],{delay:t*1000,duration:300,fill:'forwards'});
  b.on.animate([{opacity:0},{opacity:1}],{delay:(t+0.15)*1000,duration:350,fill:'forwards'});b.off.animate([{opacity:1},{opacity:0}],{delay:(t+0.15)*1000,duration:350,fill:'forwards'});
  curTab=k;}
// 1. sections build in. Rows are made contiguous (each ends where the next begins) so no
// strip of bare background cuts through a card's shadow once everything has settled.
S.rows.forEach((r,n,a)=>{r[1]=n<a.length-1?a[n+1][0]:844;});
let PG=null;const PAGES=[];const ITEMS=[];
if(S.flow){PG=document.createElement('div');Object.assign(PG.style,{position:'absolute',inset:0,zIndex:2});scr.appendChild(PG);PAGES.push(PG);}
// Feathered strips: neighbouring moving rows overlap by 2*FE px with opposite alpha ramps and
// are composited additively (plus-lighter) inside an isolated layer. When aligned they sum back
// to the exact screenshot; while moving there is never a hard edge through a card's shadow.
const FE=9;const RW=document.createElement('div');Object.assign(RW.style,{position:'absolute',inset:0,isolation:'isolate'});scr.appendChild(RW);
if(PG)PG.style.isolation='isolate';
const movable=r=>r&&!['s','tabs','nav'].includes(r[2]);
function feather(el,top,bot,h){const g=[];g.push(top?'transparent 0px':'#000 0px');if(top)g.push('#000 '+px(2*FE));if(bot)g.push('#000 calc(100% - '+px(2*FE)+')');g.push(bot?'transparent 100%':'#000 100%');
  if(top||bot){el.style.webkitMaskImage=el.style.maskImage='linear-gradient(to bottom,'+g.join(',')+')';}el.style.mixBlendMode='plus-lighter';}
S.rows.forEach(([y0,y1,m],n)=>{const inPage=PG&&y0>=170&&m!=='nav';
  const pr=S.rows[n-1],nx=S.rows[n+1],same=r=>(PG&&r[0]>=170&&r[2]!=='nav')===!!inPage;
  const fTop=movable([y0,y1,m])&&movable(pr)&&same(pr),fBot=movable([y0,y1,m])&&movable(nx)&&same(nx);
  const ey0=fTop?y0-FE:y0,ey1=fBot?y1+FE:y1;
  const box=(m==='tabs'||m==='nav'||m==='s')?scr:(inPage?PG:RW);
  const d=m==='tabs'?tabRow(y0,y1):crop(0,ey0,390,ey1,m==='up'?3:m==='nav'?12:1,{el:box,y0:0});
  if(box!==scr)feather(d,fTop,fBot);
  ROWS.push({el:d,y0:ey0,y1:ey1,inPage});if(m==='s')return;
  const t=0.25+n*0.085;
  if(m==='items'){d.style.visibility='hidden';S.items.forEach(([x0,y0,x1,y1,pop],k)=>{const c=crop(x0,y0,x1,y1,2,{el:scr,y0:0});c.style.borderRadius='24px';ITEMS.push(c);
      if(pop)at(c,[{transform:'scale(.6)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],0.75+k*0.06,0.6,'ease-out');
      else at(c,[{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}],0.45+k*0.06,0.6);});return;}
  if(m==='plane'){at(d,[{transform:'translateY('+px(760)+')'},{transform:'none'}],0.35,1.25,'cubic-bezier(.16,1,.3,1)');
    at(d,[{opacity:0},{opacity:1}],0.35,0.25,'linear');return;}
  if(m==='ticket'){d.style.transformOrigin='50% 100%';at(d,[{transform:'perspective(1400px) translateY('+px(360)+') rotateX(24deg) scale(.9)',opacity:0},{transform:'perspective(1400px) translateY(0) rotateX(0deg) scale(1)',opacity:1}],0.42,1.2,'cubic-bezier(.16,1,.3,1)');return;}
  if(m==='pill'){at(d,[{transform:'scale(.6)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.6},{transform:'none',opacity:1}],0.95,0.6,'cubic-bezier(.34,1.56,.64,1)');return;}
  if(m==='late'){at(d,[{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],1.15,0.7,'cubic-bezier(.16,1,.3,1)');return;}
  if(m==='card'){at(d,[{transform:'translateY(60px) scale(.94)',opacity:0},{transform:'none',opacity:1}],0.55+(n-4)*0.12,0.75,'cubic-bezier(.16,1,.3,1)');return;}
  if(m==='up'||m==='nav')at(d,[{transform:'translateY(160px)',opacity:0},{transform:'none',opacity:1}],S.rows.some(r=>r[2]==='plane')?1.35:t+0.1,0.75);
  else at(d,[{transform:'translateY(34px)',opacity:0},{transform:'none',opacity:1}],t,0.62);});
// 2. interaction
const CHECK='<svg viewBox="0 0 24 24" fill="none"><path d="M5 14L8.5 17.5L19 6.5" stroke="#FF5A1F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
for(const f of S.fx){const [kind]=f;
 if(kind==='tap'){const [,[x,y],t]=f;const d=document.createElement('div');d.className='tap';d.style.left=px(x);d.style.top=px(y);scr.appendChild(d);
   d.animate([{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(1)',offset:.35},{opacity:1,transform:'scale(.78)',offset:.55},{opacity:1,transform:'scale(1)',offset:.7},{opacity:0,transform:'scale(1.25)'}],{delay:t*1000,duration:900,fill:'both',easing:'ease-out'});}
 if(kind==='press'){const [,r,bg,t]=f;patch(r,bg,4);const c=crop(...r,5);at(c,[{transform:'scale(1)'},{transform:'scale(.95)',offset:.4},{transform:'scale(1)'}],t,0.42,'ease-in-out');}
 if(kind==='spin'){const [,r,t]=f;const c=crop(...r,5);c.style.borderRadius='50%';at(c,[{transform:'rotate(0)'},{transform:'scale(1.12) rotate(200deg)',offset:.55},{transform:'scale(1) rotate(360deg)'}],t,0.9,'cubic-bezier(.65,0,.35,1)');}
 if(kind==='cover'){const [,r,bg,line,t,dur]=f;const d=patch(r,bg,4);const l=document.createElement('div');Object.assign(l.style,{position:'absolute',left:0,right:0,top:'50%',height:'4px',marginTop:'-2px',background:line,borderRadius:'2px'});d.appendChild(l);
   at(d,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],t,dur,'cubic-bezier(.45,0,.2,1)');}
 if(kind==='seat'){const [,r,t]=f;const pick=crop(r[0],r[1],r[2],r[3]-4,6);pick.style.borderRadius='12px';
   at(pick,[{transform:'scale(.6)',opacity:0},{transform:'scale(1.18)',opacity:1,offset:.55},{transform:'scale(1)',opacity:1}],t,0.5,'ease-out');
   const s=patch([r[0]-1,r[1]-1,r[2]+1,r[3]+2],'#FFFFFF',7);Object.assign(s.style,{border:'2px solid #CFCFCF',borderRadius:'15px',display:'grid',placeItems:'center',font:'600 16px Inter',color:'#141414'});s.textContent='14A';
   at(s,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.7)'}],t-0.05,0.25,'ease-in');}
 if(kind==='type'){const [,r,txt,t]=f;const d=patch(r,'linear-gradient(90deg,#FDFDFD,#FAFAFA)',6);Object.assign(d.style,{display:'flex',alignItems:'center',paddingLeft:'4px'});
   const sp=document.createElement('span');sp.textContent=txt;const fs=15*K;Object.assign(sp.style,{font:'500 '+fs+'px Inter',color:'#141414',letterSpacing:'-.01em',whiteSpace:'nowrap',overflow:'hidden',display:'inline-block',borderRight:'2px solid #FF5A1F',paddingRight:'2px',lineHeight:1.3});d.appendChild(sp);
   const cv=document.createElement('canvas').getContext('2d');cv.font='500 '+fs+'px Inter';const w=cv.measureText(txt).width+1;
   at(d,[{opacity:0},{opacity:1}],t,0.12,'linear');
   sp.animate([{width:'0px'},{width:w+'px'}],{delay:(t+0.2)*1000,duration:1300,easing:'steps('+txt.length+',end)',fill:'both'});}
 if(kind==='tab'){const [,k,t]=f;goTab(k,t);}
 if(kind==='page'){const [,img,rows,t,dir]=f;const pg=document.createElement('div');Object.assign(pg.style,{position:'absolute',inset:0,zIndex:3+PAGES.length});scr.appendChild(pg);
   const prev=PAGES[PAGES.length-1];
   prev.animate([{transform:'none',opacity:1},{transform:'translateX('+px(-dir*36)+')',opacity:0}],{delay:t*1000,duration:340,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
   pg.animate([{opacity:0},{opacity:1}],{delay:(t+0.16)*1000,duration:420,easing:'cubic-bezier(.33,0,.2,1)',fill:'both'});
   pg.style.isolation='isolate';
   rows.forEach(([r0,r1],j)=>{const fT=j>0,fB=j<rows.length-1,y0=fT?r0-FE:r0,y1=fB?r1+FE:r1;const c=document.createElement('div');Object.assign(c.style,{position:'absolute',left:0,top:px(y0),width:px(390),height:px(y1-y0),overflow:'hidden'});feather(c,fT,fB);
     const im=document.createElement('img');im.src='screens/'+img;Object.assign(im.style,{position:'absolute',left:0,top:px(-y0),width:px(390),height:px(844)});c.appendChild(im);pg.appendChild(c);
     c.animate([{transform:'translateX('+px(dir*44)+')'},{transform:'none'}],{delay:(t+0.16+j*0.045)*1000,duration:780,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});});
   PAGES.push(pg);}
 if(kind==='back'){const [,t]=f;const cur=PAGES[PAGES.length-1];
   cur.animate([{transform:'none',opacity:1},{transform:'translateX('+px(36)+')',opacity:0}],{delay:t*1000,duration:340,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
   PAGES.slice(1,-1).forEach(p=>p.animate([{opacity:0},{opacity:0}],{delay:t*1000,duration:10,fill:'forwards'}));
   PG.animate([{transform:'none',opacity:0},{transform:'none',opacity:1}],{delay:(t+0.16)*1000,duration:420,easing:'cubic-bezier(.33,0,.2,1)',fill:'forwards'});
   ROWS.filter(r=>r.inPage).forEach((r,j)=>r.el.animate([{transform:'translateX('+px(-44)+')'},{transform:'translateX(0px)'}],{delay:(t+0.16+j*0.045)*1000,duration:780,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards',composite:'add'}));}
 if(kind==='route'){const [,r,bg,pl,t]=f;const d=patch(r,bg,4);
   at(d,[{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],t,0.75,'cubic-bezier(.45,0,.2,1)');
   const c=crop(...pl,5);c.style.borderRadius='50%';at(c,[{transform:'scale(0) rotate(-40deg)',opacity:0},{transform:'scale(1.3) rotate(8deg)',opacity:1,offset:.6},{transform:'none',opacity:1}],t+0.32,0.55,'ease-out');}
 if(kind==='count'){const [,r,bg,vals,t]=f;const d=patch(r,bg,6);Object.assign(d.style,{display:'flex',alignItems:'center',justifyContent:'flex-end'});
   const box=document.createElement('div');Object.assign(box.style,{position:'relative',width:'100%',height:'100%'});d.appendChild(box);
   const step=0.11;vals.forEach((v,k)=>{const sp=document.createElement('span');sp.textContent='$'+v;Object.assign(sp.style,{position:'absolute',right:px(356-350),top:'50%',transform:'translateY(-52%)',font:'700 '+(23*K)+'px Inter',letterSpacing:'-.03em',color:'#141414',opacity:0});box.appendChild(sp);
     const on=t+k*step,last=k===vals.length-1;sp.animate(last?[{opacity:0},{opacity:1}]:[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],{delay:on*1000,duration:(last?0.05:step)*1000,fill:last?'forwards':'none'});});
   d.animate([{opacity:1},{opacity:0}],{delay:(t+vals.length*step+0.35)*1000,duration:200,fill:'forwards'});}
 if(kind==='lift'){const [,r,bg,t]=f;const p=patch(r,'linear-gradient(rgba(255,255,255,.96),#FFFFFF)',4);
   const c=crop(...r,6,{el:scr,y0:0});STRIPS.unshift({el:c,x0:r[0],y0:r[1],y1:r[3]});
   at(c,[{transform:'translateY('+px(140)+')',opacity:0},{transform:'none',opacity:1}],t,0.8,'cubic-bezier(.16,1,.3,1)');
   c.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY('+px(140)+')'}],{delay:(S.out||10.5)*1000,duration:420,fill:'forwards',easing:'cubic-bezier(.5,0,.75,0)'});}
 if(kind==='fly'){const [,r,bg,t]=f;patch(r,bg,4);const c=crop(...r,5);
   at(c,[{transform:'translateX('+px(-95)+') scale(.7)',opacity:0},{transform:'translateX('+px(-30)+') scale(1)',opacity:1,offset:.45},{transform:'none',opacity:1}],t,0.9,'cubic-bezier(.22,1,.36,1)');}
 if(kind==='rise'){const [,r,rows,t]=f;patch(r,'#FFFFFF',2);
   rows.forEach(([y0,y1],k)=>{const c=crop(r[0]+4,y0,r[2]-4,y1,3);STRIPS.push({el:c,x0:r[0]+4,y0,y1});at(c,[{transform:'translateY('+px(110)+')',opacity:0},{transform:'none',opacity:1}],t+k*0.09,0.85,'cubic-bezier(.16,1,.3,1)');});}
 if(kind==='shine'){const [,r,t]=f;const d=patch(r,'transparent',12);d.className='shine';d.style.borderRadius='40px';const b=document.createElement('i');d.appendChild(b);
   at(b,[{transform:'translateX(-140px)'},{transform:'translateX('+px(r[2]-r[0]+20)+')'}],t,0.85,'ease-in-out');}
 if(kind==='scan'){const [,r,t]=f;const d=document.createElement('div');d.className='scan';Object.assign(d.style,{left:px(r[0]),top:px(r[1]),height:px(r[3]-r[1])});scr.appendChild(d);
   d.animate([{opacity:0,transform:'translateX(0)'},{opacity:1,offset:.1},{opacity:1,transform:'translateX('+px(r[2]-r[0])+')',offset:.9},{opacity:0,transform:'translateX('+px(r[2]-r[0])+')'}],{delay:t*1000,duration:1300,fill:'both',easing:'ease-in-out'});}
 if(kind==='toast'){const [,t]=f;const d=document.createElement('div');d.className='toast';d.innerHTML=CHECK.replace('#FF5A1F','#1F9D55')+'Added to Wallet';scr.appendChild(d);
   d.animate([{transform:'translate(-50%,-120px) scale(.85)',opacity:0},{transform:'translate(-50%,6px) scale(1.02)',opacity:1,offset:.65},{transform:'translate(-50%,0) scale(1)',opacity:1}],{delay:t*1000,duration:700,fill:'both',easing:'cubic-bezier(.22,1,.36,1)'});}
 if(kind==='burst'){const [,[x,y],t]=f;const d=document.createElement('div');d.className='burst';
   d.innerHTML='<div class="glow"></div><div><div class="stage"><span class="ring r1"></span><span class="ring r2"></span><span class="wave w1"></span><span class="wave w2"></span><span class="core"><svg viewBox="0 0 24 24" fill="none"><path d="M5.5 12.5L10 17L18.5 7.5" stroke="#FF5A1F" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></span></div><b>Booking confirmed</b><s>PNR 7KQ2LM · Seat 14A</s><em class="chip">Boarding 09:05 · Gate B12</em></div>';scr.appendChild(d);
   const c='at '+px(x)+' '+px(y);
   d.animate([{clipPath:'circle(0px '+c+')'},{clipPath:'circle(1300px '+c+')'}],{delay:t*1000,duration:650,fill:'both',easing:'cubic-bezier(.65,0,.35,1)'});
   const Q=q=>d.querySelector(q);const r1=Q('.r1'),r2=Q('.r2'),core=Q('.core'),chk=Q('path'),glow=Q('.glow');
   Object.assign(r1.style,{width:'290px',height:'290px',background:'rgba(255,255,255,.12)'});Object.assign(r2.style,{width:'200px',height:'200px',background:'rgba(255,255,255,.2)'});
   const T0=t+0.5;
   at(glow,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],T0-0.1,0.9,'ease-out');
   at(core,[{transform:'scale(0) rotate(-25deg)'},{transform:'scale(1.2) rotate(6deg)',offset:.6},{transform:'scale(1) rotate(0)'}],T0,0.6,'cubic-bezier(.34,1.56,.64,1)');
   core.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{delay:(T0+0.85)*1000,duration:420,easing:'ease-in-out',composite:'add'});
   [Q('.w1'),Q('.w2')].forEach((w,k)=>w.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:.9},{transform:'translate(-50%,-50%) scale(3.4)',opacity:0}],{delay:(T0+0.08+k*0.32)*1000,duration:1100,fill:'both',easing:'cubic-bezier(.16,1,.3,1)'}));
   at(r2,[{transform:'translate(-50%,-50%) scale(0)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],T0+0.12,0.75,'cubic-bezier(.16,1,.3,1)');
   at(r1,[{transform:'translate(-50%,-50%) scale(0)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],T0+0.24,0.85,'cubic-bezier(.16,1,.3,1)');
   [r1,r2].forEach((r,k)=>r.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{delay:(T0+1.2+k*0.18)*1000,duration:1300,iterations:2,easing:'ease-in-out',composite:'add'}));
   chk.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{delay:(T0+0.4)*1000,duration:440,fill:'both',easing:'cubic-bezier(.65,0,.35,1)'});
   const st=Q('.stage');const COLS=['#FFFFFF','#FFE8DE','#141414','#FFD2BF','#FFFFFF','#FFF4EC','#2A2A2A','#FFFFFF'];let seed=11;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
   const piece=()=>{const p=document.createElement('i');p.className='cf';const k=rnd();let w,h,r;
     if(k<0.45){w=5+rnd()*4;h=14+rnd()*10;r='2px';}else if(k<0.8){w=h=7+rnd()*5;r='2px';}else{w=h=7+rnd()*4;r='50%';}
     Object.assign(p.style,{width:w+'px',height:h+'px',margin:(-h/2)+'px 0 0 '+(-w/2)+'px',borderRadius:r,background:COLS[Math.floor(rnd()*COLS.length)],opacity:0});st.appendChild(p);return p;};
   // wave 1: radial burst from the check
   for(let n=0;n<54;n++){const p=piece();const ang=rnd()*Math.PI*2,rad=140+rnd()*190,dx=Math.cos(ang)*rad,dy=Math.sin(ang)*rad*0.8,rot=(rnd()*2-1)*720,fall=80+rnd()*120,del=T0+0.3+rnd()*0.1,flip=(rnd()<.5?1:-1)*(360+rnd()*540);
     p.animate([{transform:'translate(0,0) rotate(0deg) rotateX(0deg) scale(.3)',opacity:0},{transform:'translate('+dx*0.6+'px,'+dy*0.6+'px) rotate('+rot*0.35+'deg) rotateX('+flip*0.3+'deg) scale(1)',opacity:1,offset:.2},
       {transform:'translate('+dx+'px,'+dy+'px) rotate('+rot*0.7+'deg) rotateX('+flip*0.7+'deg) scale(1)',opacity:1,offset:.55},{transform:'translate('+(dx*1.06+(rnd()*2-1)*20)+'px,'+(dy+fall)+'px) rotate('+rot+'deg) rotateX('+flip+'deg) scale(.9)',opacity:.9}],
       {delay:del*1000,duration:2400,fill:'both',easing:'cubic-bezier(.15,.85,.3,1)'});}
   // wave 2: confetti rain drifting down from the top with a sway
   for(let n=0;n<36;n++){const p=piece();const x0=(rnd()*2-1)*250,sway=18+rnd()*26,rot=(rnd()*2-1)*600,flip=360+rnd()*720,del=T0+0.75+rnd()*1.1,dur=2.2+rnd()*0.9;
     const kf=[];for(let k=0;k<=6;k++){const q=k/6;kf.push({transform:'translate('+(x0+Math.sin(q*Math.PI*2+n)*sway)+'px,'+(-460+q*900)+'px) rotate('+rot*q+'deg) rotateY('+flip*q+'deg)',opacity:k===0?0:1,offset:q});}
     p.animate(kf,{delay:del*1000,duration:dur*1000,fill:'both',easing:'linear'});}
   const tx=[...d.querySelectorAll('b,s,.chip')];
   tx.forEach((e,j)=>at(e,[{opacity:0,transform:'translateY(18px)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],T0+0.6+j*0.12,0.6,'cubic-bezier(.16,1,.3,1)'));}
}
// 3. exit back to the opening state so the clip loops seamlessly
const OUT=S.out||10.5; // interactions finish, then the finished design holds for ~5-6s
scr.querySelectorAll('.toast').forEach(e=>e.animate([{opacity:1},{opacity:0}],{delay:(OUT-0.35)*1000,duration:350,fill:'forwards',easing:'ease-in'}));
S.rows.forEach(([y0,y1,m],n)=>{if(m==='s')return;const d=ROWS[n].el;
  d.animate([{opacity:1,transform:'none'},{opacity:0,transform:(m==='up'||m==='nav')?'translateY(160px)':'translateY(-26px)'}],{delay:(OUT+n*0.045)*1000,duration:420,fill:'forwards',easing:'cubic-bezier(.5,0,.75,0)'});});
ITEMS.forEach((c,k)=>c.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-40px)'}],{delay:(OUT+k*0.03)*1000,duration:380,fill:'forwards',easing:'cubic-bezier(.5,0,.75,0)'}));
// the payment confirmation fades away so the finished design is what holds on screen
scr.querySelectorAll('.burst').forEach(e=>e.animate([{opacity:1},{opacity:0}],{delay:5800,duration:500,fill:'forwards',easing:'ease-in-out'}));
window.__TOTAL=OUT+1;window.__HOLD=OUT-0.6;
</script></body></html>`;
fs.writeFileSync(here + 'anim.html', html);
console.log('built anim.html');
