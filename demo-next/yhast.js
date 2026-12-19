/* עוזר YH — הדמות המאושרת (יהב 6.12, חבילת GPT "YH-Assistant-Animated"). רק מראה: מצויר מעל הכפתור הקיים #ast9lg, הלחיצה והפעולות לא משתנות.
   המקור yh-advisor (ללא שינוי) + שכבות תנועה מ-motion.js. מצב לפי מחלקות העוזר: ai-listen / ai-think / ai-talk, אחרת "מוכן". */
(function () {
'use strict';
var D = document; function boot() { var host = D.getElementById('ast9lg'); if (!host) return setTimeout(boot, 500); if (host.querySelector('.yhast')) return;
/* הבית נבנה מחדש לפעמים — מחזירים את אותו ציור לכפתור הנוכחי */
setInterval(function () { var h = D.getElementById('ast9lg'); if (h && !h.contains(cv)) { host = h; h.appendChild(cv); } }, 700);
const cv = D.createElement('canvas'); cv.className = 'yhast'; cv.width = 300; cv.height = 300; cv.setAttribute('aria-hidden', 'true'); host.appendChild(cv);
const g = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const img = new Image(); img.src = 'yh-advisor.webp?v=1';
const W = cv.width, H = cv.height, scene = { cx: 150, cy: 152, s: .218 };
const gold='#d6bd8c', hi='#f1dcb4';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t, smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const pulse=(t,start,len)=>{const x=(t-start)/len;return x<0||x>1?0:Math.sin(Math.PI*x)**1.15;};
// Gold follows the approved silhouette, not an independent ring.
const knots=[[169,725],[234,525],[357,386],[527,298],[680,228],[826,178],[914,200],[986,293],[1054,450],[1100,616],[1111,760],[1074,876],[975,967],[837,1032],[659,1060],[486,1065],[350,1043],[240,982],[178,886]];
const loop=[];
for(let k=0;k<knots.length;k++){const a=knots[(k-1+knots.length)%knots.length],b=knots[k],c=knots[(k+1)%knots.length],d=knots[(k+2)%knots.length];for(let j=0;j<16;j++){const t=j/16;loop.push([0,1].map(i=>.5*((2*b[i])+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(-a[i]+3*b[i]-3*c[i]+d[i])*t*t*t)));}}
const eyes=[{x:467,y:611},{x:797,y:611}]; let patches=[];
function prepare(){
 const src=document.createElement('canvas');src.width=img.width;src.height=img.height;const c=src.getContext('2d');c.drawImage(img,0,0);
 const raw=c.getImageData(0,0,src.width,src.height).data;
 patches=eyes.map(({x,y})=>{const w=218,h=301,x0=x-109,y0=y-150;const cn=document.createElement('canvas');cn.width=w;cn.height=h;const d=cn.getContext('2d'), a=d.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const j0=y0+j,u=i/(w-1),q=(j*w+i)*4;const L=(j0*src.width+x0-6)*4,R=(j0*src.width+x0+w+5)*4;
 for(let k=0;k<3;k++)a.data[q+k]=mix(raw[L+k],raw[R+k],u);
 a.data[q+3]=255*smooth((1-Math.pow(Math.abs((i-108.5)/111),8)-Math.pow(Math.abs((j-150)/154),8))*2.6);}
 d.putImageData(a,0,0);return cn;});
}
function line(points,stroke,width,alpha=1){if(points.length<2)return;g.save();g.globalAlpha=alpha;g.strokeStyle=stroke;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();}
function outline(m,t,level,still){if(m==='ready')return;const N=loop.length;const from=Math.floor(N*.79), arc=m==='thinking'?(still?40:Math.floor(t*N/1.13)):0;
 if(m==='thinking'){line(loop.concat([loop[0]]),'#aa8c5f',2.8,.38); const p=Array.from({length:46},(_,i)=>loop[(arc+i)%N]);line(p,hi,13,.07);line(p,hi,6.5,.86);line(p.slice(26,41),'#fff1d8',3,.9);return;}
 const count=still||m==='speaking'?N+1:Math.max(2,Math.floor(smooth(t/.34)*N));
 const p=Array.from({length:count},(_,i)=>loop[(from+i)%N]);const speaking=m==='speaking';
 line(p,gold,speaking?10:6,.05+level*.12);line(p,hi,m==='speaking'?5.5+level*3.1:3.6+level*2,.52+level*.41);
}
function eye(i,dx,dy,closure,blend){
 const {x,y}=eyes[i];g.save();g.globalAlpha=blend;g.drawImage(patches[i],x-109,y-150);
 const open=Math.max(.06,1-closure);
 g.translate(x,y+closure*16);
 if(closure>.93){g.beginPath();g.moveTo(-59,0);g.quadraticCurveTo(0,26,59,0);g.strokeStyle='#eaca9a';g.lineWidth=8;g.lineCap='round';g.stroke();g.restore();return;}
 g.scale(1,open);

 g.beginPath();g.ellipse(0,0,70.6,114.7,0,0,Math.PI*2);g.save();g.clip();
 const grad=g.createLinearGradient(0,-115,0,115);grad.addColorStop(0,'#b58b59');grad.addColorStop(.24,'#f5d3a6');grad.addColorStop(.72,'#ffebb7');grad.addColorStop(1,'#ffdfaa');g.fillStyle=grad;g.fillRect(-75,-117,150,234);
 g.save();g.translate((i===0?10:-6)+dx,8+dy);g.scale(1,1.32);const pg=g.createRadialGradient(-6,-8,3,0,0,37);pg.addColorStop(0,'#483526');pg.addColorStop(.72,'#644934');pg.addColorStop(1,'#a8794f');g.fillStyle=pg;g.beginPath();g.ellipse(0,0,31,33,0,0,Math.PI*2);g.fill();g.restore();
 g.fillStyle='#fff0d7';g.beginPath();g.arc(34,-69,10.7,0,Math.PI*2);g.fill();g.restore();g.restore();
}
function workBoard(open,t,still){if(open<.001)return;g.save();g.globalAlpha=open;g.translate(640,906+(1-open)*50);g.scale(.88+open*.12,.92+open*.08);
 const glass=g.createLinearGradient(0,-100,0,105);glass.addColorStop(0,'rgba(76,72,66,.94)');glass.addColorStop(.22,'rgba(40,39,36,.97)');glass.addColorStop(1,'rgba(23,23,25,.97)');
 g.beginPath();g.roundRect(-304,-106,608,216,29);g.fillStyle=glass;g.fill();g.strokeStyle='#cfb48b';g.lineWidth=3.5;g.stroke();
 for(const [x,y,sx,sy] of [[-277,-79,1,1],[277,-79,-1,1],[-277,83,1,-1],[277,83,-1,-1]])line([[x,y+sy*28],[x,y],[x+sx*28,y]],hi,4,.7);
 for(let i=0;i<3;i++){g.beginPath();g.arc(-106+i*36,4,8,0,Math.PI*2);g.fillStyle=hi;g.globalAlpha=open*(still?.8:.55+.4*Math.sin(t*7-i*1.2)**2);g.fill();}
 line(Array.from({length:63},(_,i)=>[35+i*2.5,6-Math.sin(i*.16+(still?0:t*4))*11*Math.sin(Math.PI*i/62)]),hi,4,.73);
 g.globalAlpha=open;
 for(const side of [-1,1]){const x=side*(265+49*open),y=47;const v=g.createRadialGradient(x-20,y-26,2,x,y,73);v.addColorStop(0,'#666565');v.addColorStop(.49,'#414143');v.addColorStop(1,'#252629');g.fillStyle=v;g.beginPath();g.ellipse(x,y,60,62,side*.12,0,Math.PI*2);g.fill();g.strokeStyle='#77706a';g.lineWidth=2;g.stroke();}
 g.restore();}
function render(m,t,still=false){if(!patches.length)return;
  g.clearRect(0,0,W,H);
 let look=0,down=0,wink=0,blink=0,b=0;
 if(m==='ready'&&!still){
   look=-21*smooth((t-.37)/.26)*(1-smooth((t-1.10)/.27))+17*smooth((t-1.10)/.27)*(1-smooth((t-1.71)/.25));
   wink=pulse(t,1.86,.34);blink=pulse(t,2.56,.19);b=clamp(Math.abs(look)/10+wink*2+blink*2);
 }else if(m==='thinking'){down=27*(still?1:smooth(t/.32));look=still?0:8*Math.sin(t*4)*smooth(t/.35);b=clamp(down/17);}
 else if(m==='listening'&&!still){look=-13*Math.sin(t*2.3)*smooth(t/.28);blink=pulse(t,1.15,.19);b=clamp(Math.abs(look)/9+blink*2);}
 else if(m==='speaking'&&!still){look=9*Math.sin(t*2.4)*smooth(t/.27);blink=pulse(t,1.42,.2);b=clamp(Math.abs(look)/9+blink*2);}
 const signal=still?.6:m==='listening'?.30+.55*(.5+.5*Math.sin(t*8))*Math.sin(t*16+.8)**2:.24+.73*(.5+.5*Math.sin(t*15+Math.sin(t*3)));
 const board=m==='thinking'?(still?1:smooth(t/.29)):(m==='speaking'&&!still?1-smooth(t/.23):0);
 const ox=scene.cx-639*scene.s,oy=scene.cy-625*scene.s+(still?0:Math.sin(t*2)*1.2);
 g.save();g.translate(ox,oy);g.scale(scene.s,scene.s);
 g.drawImage(img,0,0);if(b>.003){eye(0,look,down,blink,b);eye(1,look,down,Math.max(wink,blink),b);}
 outline(m,t,signal,still);workBoard(board,t,still);
 if(m==='speaking'){let pts=Array.from({length:125},(_,i)=>[402+i*3.85,1148+(Math.sin(i*.164-(still?0:t*16))*.7+Math.sin(i*.27+(still?0:t*11))*.25)*38*signal*Math.sin(Math.PI*i/124)**1.65]);line(pts,hi,11,.12);line(pts,hi,5.6,.85);}
 g.restore();
}

let mode = 'ready', t0 = performance.now(), winked = false, nextIdle = 2.2;
function cur() { var c = host.className + ' ' + (host.parentNode ? host.parentNode.className : ''); return /ai-listen/.test(c) ? 'listening' : /ai-think/.test(c) ? 'thinking' : /ai-talk/.test(c) ? 'speaking' : 'ready'; }
/* מוכן: קריצה פעם אחת אחרי הפתיחה, אחר כך רק מבט ומצמוץ מדי פעם (לא קריצה כל כמה שניות) */
function tick(ts) { const m = cur(); if (m !== mode) { mode = m; t0 = ts; } let t = (ts - t0) / 1000;
  if (mode === 'ready') { if (!winked && t > 3) winked = true;
    if (winked) { const p = t - nextIdle; if (p > 1.85) { t0 = ts; nextIdle = 2 + Math.random() * 4; t = 0; } else t = p < 0 ? 0 : p < 1.45 ? .3 + p : 2.45 + (p - 1.45); } }
  render(mode, t, reduce.matches); requestAnimationFrame(tick); }
img.decode().then(() => { prepare(); requestAnimationFrame(tick); });
} if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
