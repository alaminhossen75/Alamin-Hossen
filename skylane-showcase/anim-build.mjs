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
.burst{position:absolute;inset:0;background:#FF5A1F;z-index:15;display:grid;place-items:center;text-align:center;color:#fff}
.burst .ok{width:110px;height:110px;border-radius:50%;background:#fff;display:grid;place-items:center;margin:0 auto 26px}
.burst .ok svg{width:58px;height:58px}
.burst b{display:block;font-size:34px;font-weight:700;letter-spacing:-.04em}
.burst s{display:block;text-decoration:none;font-size:18px;opacity:.88;margin-top:8px}
.toast{position:absolute;left:50%;top:70px;z-index:16;display:flex;align-items:center;gap:10px;background:#fff;border-radius:99px;padding:14px 22px;font-size:18px;font-weight:600;white-space:nowrap;box-shadow:0 14px 30px rgba(0,0,0,.16)}
.toast svg{width:22px;height:22px}
.scan{position:absolute;width:5px;border-radius:3px;background:#FF5A1F;box-shadow:0 0 22px 8px rgba(255,90,31,.5);z-index:14}
.shine{position:absolute;overflow:hidden;z-index:12;pointer-events:none}
.shine i{position:absolute;top:0;bottom:0;width:120px;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))}
</style></head><body>
<h3 id="ttl"></h3><span class="cnt"><b id="num"></b>/8</span>
<div class="phone"><span class="side"></span><div class="scr" id="scr"></div></div>
<script>
const SCREENS=[
 {t:'Home',img:'01-home.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,106],[106,170],[172,322],[324,418],[420,490],[494,628],[630,744],[744,844,'up']],
  out:14.6,
  fx:[['spin',[178,229,215,266],1.9],['tap',[196.5,247.5],1.75],['tap',[195,454],3.1],['type',[64,440,330,468],'Dubai, next weekend',3.35],
      ['tap',[210,137],5.4],['screen','07-hotels.png',5.6],
      ['tap',[325,137],7.0],['screen','08-cars.png',7.2],
      ['tap',[82,137],8.6],['home',8.8]]},
 {t:'Hotels',img:'07-hotels.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,106],[106,168],[172,312],[314,410],[412,480],[484,744],[744,844,'up']],
  fx:[['spin',[174,223,214,263],1.9],['tap',[194,243],1.75],['tap',[195,444],3.3],['type',[64,430,330,458],'Dubai Marina, 2 guests',3.55],['tap',[140,600],5.0],['press',[20,529,264,744],'#EFEFEF',5.15]]},
 {t:'Cars',img:'08-cars.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,106],[106,168],[172,322],[324,420],[422,490],[494,744],[744,844,'up']],
  fx:[['spin',[175,227,215,267],1.9],['tap',[195,247],1.75],['tap',[195,454],3.3],['type',[64,440,330,468],'DXB Airport, 4 days',3.55],['tap',[140,610],5.0],['press',[20,539,264,744],'#EFEFEF',5.15]]},
 {t:'Flight options',img:'02-flight-options.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[112,178],[180,280],[284,438],[440,592],[594,744],[744,844,'up']],
  fx:[['tap',[195,362],1.9],['press',[20,291,370,434],'#EFEFEF',2.05],['tap',[195,788],3.45],['press',[20,760,370,816],'#EFEFEF',3.6],['shine',[20,760,370,816],4.1]]},
 {t:'Flight details',img:'03-flight-details.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[114,180],[184,228],[230,282],[290,358],[386,612],[618,844]],
  fx:[['cover',[16,186,222,228],'#EFEFEF','#CFCFCF',1.35,0.9],['cover',[40,540,330,568],'#F8F8F8','#EEEEEE',2.35,0.9],['tap',[195,324],3.9],['press',[20,297,370,352],'#EFEFEF',4.05]]},
 {t:'Choose seat',img:'04-choose-seat.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[112,244],[244,380],[380,600],[600,720],[720,844,'up']],
  fx:[['seat',[38,604,78,644],2.35],['tap',[58,624],2.2],['tap',[195,781],3.95],['press',[20,752,370,810],'#FFFFFF',4.1],['shine',[20,752,370,810],4.55]]},
 {t:'Review & pay',img:'05-review-pay.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,112],[118,322],[328,522],[528,652],[660,734],[744,844,'up']],
  fx:[['tap',[195,781],2.35],['press',[20,752,370,810],'#EFEFEF',2.5],['burst',[195,781],2.8]]},
 {t:'Boarding pass',img:'06-boarding-pass.png',bg:'#EFEFEF',
  rows:[[0,58,'s'],[58,110],[118,156],[166,616,'up'],[624,690]],
  fx:[['scan',[58,508,334,568],1.9],['tap',[104,656],3.65],['press',[20,632,189,681],'#EFEFEF',3.8],['toast',4.05]]},
];
const i=+(new URLSearchParams(location.search).get('s')||0);const S=SCREENS[i];
document.getElementById('ttl').textContent=S.t;document.getElementById('num').textContent=i+1;
const scr=document.getElementById('scr');scr.style.background=S.bg;
const K=492/390, src='screens/'+S.img, E='cubic-bezier(.2,.8,.2,1)';
const px=v=>v*K+'px';
const ROWS=[];
// interaction layers live inside the section row that contains them, so they build in with it
const host=(y0,y1)=>ROWS.find(h=>y0>=h.y0&&y1<=h.y1)||{el:scr,y0:0};
function crop(x0,y0,x1,y1,z=1,h=host(y0,y1)){const d=document.createElement('div');d.className='crop';Object.assign(d.style,{left:px(x0),top:px(y0-h.y0),width:px(x1-x0),height:px(y1-y0),zIndex:z});
  const im=document.createElement('img');im.src=src;Object.assign(im.style,{left:px(-x0),top:px(-y0),width:px(390),height:px(844)});d.appendChild(im);h.el.appendChild(d);return d;}
function patch(r,bg,z){const h=host(r[1],r[3]);const d=document.createElement('div');d.className='patch';Object.assign(d.style,{left:px(r[0]),top:px(r[1]-h.y0),width:px(r[2]-r[0]),height:px(r[3]-r[1]),background:bg,zIndex:z});h.el.appendChild(d);return d;}
const at=(el,kf,t,dur,ease=E)=>el.animate(kf,{delay:t*1000,duration:dur*1000,easing:ease,fill:'both'});
// 1. sections build in. Rows are made contiguous (each ends where the next begins) so no
// strip of bare background cuts through a card's shadow once everything has settled.
S.rows.forEach((r,n,a)=>{r[1]=n<a.length-1?a[n+1][0]:844;});
S.rows.forEach(([y0,y1,m],n)=>{const d=crop(0,y0,390,y1,m==='up'?3:1,{el:scr,y0:0});ROWS.push({el:d,y0,y1});if(m==='s')return;
  const t=0.25+n*0.085;
  if(m==='up')at(d,[{transform:'translateY(160px)',opacity:0},{transform:'none',opacity:1}],t+0.1,0.75);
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
   const s=patch([r[0],r[1],r[2],r[3]-4],'#FFFFFF',7);Object.assign(s.style,{border:'2px solid #CFCFCF',borderRadius:'15px',display:'grid',placeItems:'center',font:'600 16px Inter',color:'#141414'});s.textContent='14A';
   at(s,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.7)'}],t-0.05,0.25,'ease-in');}
 if(kind==='type'){const [,r,txt,t]=f;const d=patch(r,'linear-gradient(90deg,#FDFDFD,#FAFAFA)',6);Object.assign(d.style,{display:'flex',alignItems:'center',paddingLeft:'4px'});
   const sp=document.createElement('span');sp.textContent=txt;const fs=15*K;Object.assign(sp.style,{font:'500 '+fs+'px Inter',color:'#141414',letterSpacing:'-.01em',whiteSpace:'nowrap',overflow:'hidden',display:'inline-block',borderRight:'2px solid #FF5A1F',paddingRight:'2px',lineHeight:1.3});d.appendChild(sp);
   const cv=document.createElement('canvas').getContext('2d');cv.font='500 '+fs+'px Inter';const w=cv.measureText(txt).width+1;
   at(d,[{opacity:0},{opacity:1}],t,0.12,'linear');
   sp.animate([{width:'0px'},{width:w+'px'}],{delay:(t+0.2)*1000,duration:1300,easing:'steps('+txt.length+',end)',fill:'both'});}
 if(kind==='screen'){const [,img,t]=f;const o=document.createElement('div');o.className='ovl';Object.assign(o.style,{position:'absolute',inset:0,zIndex:10});
   const mk=(y0)=>{const c=document.createElement('div');Object.assign(c.style,{position:'absolute',left:0,top:px(y0),width:px(390),height:px(844-y0),overflow:'hidden'});
     const im=document.createElement('img');im.src='screens/'+img;Object.assign(im.style,{position:'absolute',left:0,top:px(-y0),width:px(390),height:px(844)});c.appendChild(im);o.appendChild(c);return c;};
   const base=mk(0),body=mk(170);scr.appendChild(o);
   at(base,[{opacity:0},{opacity:1}],t,0.28,'ease-out');
   at(body,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],t,0.5);}
 if(kind==='home'){const [,t]=f;scr.querySelectorAll('.ovl').forEach(o=>o.animate([{opacity:1},{opacity:0}],{delay:t*1000,duration:300,fill:'forwards',easing:'ease-out'}));
   ROWS.forEach((r,n)=>{if(n>0)r.el.animate([{transform:'translateY(22px)'},{transform:'none'}],{delay:t*1000,duration:500,fill:'forwards',easing:E,composite:'add'});});}
 if(kind==='shine'){const [,r,t]=f;const d=patch(r,'transparent',12);d.className='shine';d.style.borderRadius='40px';const b=document.createElement('i');d.appendChild(b);
   at(b,[{transform:'translateX(-140px)'},{transform:'translateX('+px(r[2]-r[0]+20)+')'}],t,0.85,'ease-in-out');}
 if(kind==='scan'){const [,r,t]=f;const d=document.createElement('div');d.className='scan';Object.assign(d.style,{left:px(r[0]),top:px(r[1]),height:px(r[3]-r[1])});scr.appendChild(d);
   d.animate([{opacity:0,transform:'translateX(0)'},{opacity:1,offset:.1},{opacity:1,transform:'translateX('+px(r[2]-r[0])+')',offset:.9},{opacity:0,transform:'translateX('+px(r[2]-r[0])+')'}],{delay:t*1000,duration:1300,fill:'both',easing:'ease-in-out'});}
 if(kind==='toast'){const [,t]=f;const d=document.createElement('div');d.className='toast';d.innerHTML=CHECK.replace('#FF5A1F','#1F9D55')+'Added to Wallet';scr.appendChild(d);
   d.animate([{transform:'translate(-50%,-120px)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{delay:t*1000,duration:550,fill:'both',easing:'cubic-bezier(.2,.9,.3,1.2)'});}
 if(kind==='burst'){const [,[x,y],t]=f;const d=document.createElement('div');d.className='burst';
   d.innerHTML='<div><span class="ok">'+CHECK+'</span><b>Booking confirmed</b><s>PNR 7KQ2LM · Seat 14A</s></div>';scr.appendChild(d);
   const c='at '+px(x)+' '+px(y);
   d.animate([{clipPath:'circle(0px '+c+')'},{clipPath:'circle(1300px '+c+')'}],{delay:t*1000,duration:700,fill:'both',easing:'cubic-bezier(.65,0,.35,1)'});
   const ok=d.querySelector('.ok'),tx=[...d.querySelectorAll('b,s')];
   at(ok,[{transform:'scale(0)'},{transform:'scale(1.15)',offset:.6},{transform:'scale(1)'}],t+0.55,0.5,'ease-out');
   tx.forEach((e,j)=>at(e,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],t+0.8+j*0.1,0.45));}
}
// 3. exit back to the opening state so the clip loops seamlessly
const OUT=S.out||10.5; // interactions finish, then the finished design holds for ~5-6s
scr.querySelectorAll('.toast').forEach(e=>e.animate([{opacity:1},{opacity:0}],{delay:(OUT-0.35)*1000,duration:350,fill:'forwards',easing:'ease-in'}));
S.rows.forEach(([y0,y1,m],n)=>{if(m==='s')return;const d=ROWS[n].el;
  d.animate([{opacity:1,transform:'none'},{opacity:0,transform:m==='up'?'translateY(160px)':'translateY(-26px)'}],{delay:(OUT+n*0.045)*1000,duration:420,fill:'forwards',easing:'cubic-bezier(.5,0,.75,0)'});});
// the payment confirmation fades away so the finished design is what holds on screen
scr.querySelectorAll('.burst').forEach(e=>e.animate([{opacity:1},{opacity:0}],{delay:5000,duration:500,fill:'forwards',easing:'ease-in-out'}));
window.__TOTAL=OUT+1;
</script></body></html>`;
fs.writeFileSync(here + 'anim.html', html);
console.log('built anim.html');
