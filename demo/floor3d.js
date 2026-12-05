/* floor3d.js — אב-טיפוס (יהב 30.11 "לראות את הדירות והלובי בתלת־ממד"):
   1. הקומה בתלת־ממד (בית בובות חתוך) במקום הפאנל הדו־ממדי: הלובי באמצע עם המעליות, 5 הדירות מסביב במקום שלהן בתוכנית.
      בבניין 1 בקומה טיפוסית — הקירות האמיתיים של כל דירה (אותם קירות ש-apt.html בונה, floor3d-data.js), מסובבים ומוזזים
      כך שדלת הכניסה של הדירה יושבת על דלת הלובי בתוכנית קומה 9 (plans/arch/b1-floor9-arch.pdf = fcd-b1-plan.jpg).
   2. "כניסה ללובי": מבט מבפנים בגובה עיניים 1.6 מ' — נגיעה ברצפה = הליכה, חצים, גרירה = הסתכלות.
   3. נגיעה בדלת דירה בלובי ← הדלת נפתחת, המצלמה עוברת דרכה ← הדמיית הדירה (מבט פנים).
   4. נגיעה בדירה בקומה ← ישר להדמיית הדירה.
   קואורדינטות: X ימינה, Z למטה בדף התוכנית (0..25.14 / 0..24.54 מ', ראש הדף = החזית לרחוב). */
(function(){'use strict';
const W=25.14,D=24.54,HC=1.15 /* גובה החיתוך בבית הבובות */,HL=2.75 /* גובה הלובי */,EYE=1.6;
/* מיקום כל טיפוס בקומה של בניין 1: [סיבובים של 90°, שיקוף, X, Z] — מותאם כך שדלת הכניסה = דלת הלובי בתוכנית קומה 9 */
const TF={pA:[0,1,18.44,5.49],pA2:[0,1,18.37,5.49],p108:[3,1,18.79,5.45],p104:[1,1,21.05,14.23],p105:[3,1,19.11,20.62],pD:[2,1,6.75,18.71],pE:[0,1,6.5,6.37]};
const STD=['pA2','p104','p105','pD','pE'];
const TYPL={pA:'A',pA2:'A',p108:'A',p104:'B',p105:'C',pD:'D',pE:'E'};
const u2=(r)=>[r[0]*W,r[1]*W,r[2]*D,r[3]*D];
/* ---------- הלובי לפי התוכניות ---------- */
/* בניין 1, קומה טיפוסית (קומה 9): לובי בצורת H — מבואה מערבית, אולם המעליות (3 מעליות בקיר הצפוני), מבואה מזרחית.
   משמאל (מערב) 147 למעלה ו-146 למטה; מימין (מזרח) 143 למעלה, 144 בקיר, 145 למטה. */
const B1T={rects:[[7.9,9.45,7.02,15.71],[9.45,15.44,10.66,12.05],[15.44,17.12,7.04,17.25]],
 doors:[[16.14,7.04],[17.12,11.53],[15.86,17.25],[8.57,15.71],[8.92,7.02]],
 el:[[10.7,10.66,1.1],[12.47,10.66,1.0],[14.49,10.66,1.0]],
 core:[[9.45,15.44,7.0,10.66,'el'],[9.45,15.44,12.05,17.4,'st']],
 cab:[[15.44,15.95,8.6,10.5],[16.62,17.12,12.7,16.4]],
 start:[10.0,11.36,-Math.PI/2]} /* יוצאים מהמעלית אל האולם, מול דלת 144 בקצה */;
/* בניין 2, קומה טיפוסית (תוכנית קומה 8, plans/arch/b2-floor8-arch.pdf): המדרגות למעלה, אולם, 2 מעליות בקיר הדרומי.
   240 משמאל למעלה, 239 משמאל למטה; 236 מימין למעלה, 237 בקיר, 238 מימין למטה. הטיפוסים F–J — בלי קירות פנים (אין להם מודל). */
const B2T={rects:[u2([.325,.40,.30,.605]),u2([.40,.60,.48,.52]),u2([.60,.665,.30,.625])],
 doors:[[.62*W,.30*D],[.665*W,.465*D],[.635*W,.625*D],[.35*W,.605*D],[.37*W,.30*D]],
 el:[[.445*W,.52*D,1.0],[.52*W,.52*D,1.0]],
 core:[[.40*W,.60*W,.33*D,.48*D,'st'],[.40*W,.62*W,.52*D,.625*D,'el']],
 cab:[[.40*W,.60*W,.44*D,.48*D]],
 zones:[[[.465,1,0,.30],[.665,1,.30,.37]],[[.665,1,.37,.70]],[[.48,.80,.625,1],[.80,1,.70,1]],[[0,.48,.605,1]],[[0,.465,0,.30],[0,.325,.30,.605]]].map(z=>z.map(u2)),
 start:[10.6,12.27,-Math.PI/2]};
/* ---------- עזרים ---------- */
let T;const C=h=>new T.Color(h).convertSRGBToLinear();
function GB(){this.p=[];this.n=[];this.c=[];this.i=[];this.u=[]}
GB.prototype.quad=function(a,b,c,d,N,col){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 if(cr[0]*N[0]+cr[1]*N[1]+cr[2]*N[2]<0){const t=b;b=d;d=t}const k=this.p.length/3;for(const q of [a,b,c,d]){this.p.push(q[0],q[1],q[2]);this.n.push(N[0],N[1],N[2]);this.c.push(col.r,col.g,col.b);if(N[1])this.u.push(q[0]/.8,q[2]/.8);else this.u.push((q[0]+q[2])/.8,q[1]/.8)}this.i.push(k,k+1,k+2,k,k+2,k+3)};
GB.prototype.box=function(x0,x1,y0,y1,z0,z1,cs,ct,bot){if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];ct=ct||cs;
 this.quad([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[0,1,0],ct);if(bot)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],cs);
 this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],cs);this.quad([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],[1,0,0],cs);
 this.quad([x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[0,0,-1],cs);this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],cs)};
GB.prototype.mesh=function(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i);return new T.Mesh(g,mat)};
const X3=X=>X-W/2,Z3=Z=>Z-D/2;
function tex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function card(t1,t2,gold){return tex((g,w,h)=>{g.fillStyle='rgba(255,253,248,.96)';rr(g,8,8,w-16,h-16,44);g.fill();g.lineWidth=5;g.strokeStyle=gold?'#B8935C':'#d9d2c3';g.stroke();
 g.fillStyle='#B8935C';g.fillRect(w/2-70,h-46,140,8);g.direction='rtl';g.textAlign='center';g.fillStyle='#1e1f21';g.font='800 92px Heebo, Arial, sans-serif';g.fillText(t1,w/2,t2?112:140);
 if(t2){g.font='600 46px Heebo, Arial, sans-serif';g.fillStyle='#6b5f50';g.fillText(t2,w/2,170)}},512,220)}
function plate(t,big){return tex((g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d8bd8a');gr.addColorStop(1,'#a8844c');g.fillStyle=gr;rr(g,4,4,w-8,h-8,18);g.fill();g.strokeStyle='#7d6234';g.lineWidth=4;g.stroke();
 g.fillStyle='#2b2218';g.textAlign='center';g.textBaseline='middle';g.font=(big?'800 120px':'800 110px')+' Heebo, Arial, sans-serif';g.fillText(t,w/2,h/2+6)},256,big?150:140)}
/* גבולות איחוד מלבנים (צלעות שלא נוגעות במלבן אחר); כל צלע עם כיוון החוצה */
function boundary(rects){const S=[];rects.forEach((r,i)=>{const [x0,x1,z0,z1]=r;
  [['x',z0,x0,x1,-1],['x',z1,x0,x1,1],['z',x0,z0,z1,-1],['z',x1,z0,z1,1]].forEach(([ax,c,a,b,o])=>{let segs=[[a,b]];
   rects.forEach((q,j)=>{if(j==i)return;const [qa,qb,qc]=ax=='x'?[q[0],q[1],o<0?q[3]:q[2]]:[q[2],q[3],o<0?q[1]:q[0]];if(Math.abs(qc-c)>.03)return;
    segs=segs.flatMap(([s,e])=>{const L=Math.max(s,qa),R=Math.min(e,qb);if(R<=L)return[[s,e]];const o2=[];if(L>s)o2.push([s,L]);if(R<e)o2.push([R,e]);return o2})});
   segs.forEach(([s,e])=>{if(e-s>.02)S.push({ax,c,a:s,b:e,o})})})});return S}
const inR=(rs,X,Z,m)=>rs.some(r=>X>r[0]+m&&X<r[1]-m&&Z>r[2]+m&&Z<r[3]-m);
/* ---------- מצב ---------- */
let S=null;const K={};
function css(){if(document.getElementById('fl3dCss'))return;const s=document.createElement('style');s.id='fl3dCss';s.textContent=`
.fl3d{position:fixed;inset:0;z-index:80;background:#f4efe4;font-family:Heebo,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#1e1f21;direction:rtl;touch-action:none;-webkit-user-select:none;user-select:none;overflow:hidden}
.fl3d canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;touch-action:none}
.fl3d .fl-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;right:10px;display:flex;align-items:center;gap:8px;z-index:2;pointer-events:none}
.fl3d .fl-ttl{flex:1;min-width:0;background:rgba(255,253,248,.94);border:1px solid #e3d9c6;border-radius:16px;padding:6px 14px;pointer-events:auto;box-shadow:0 2px 10px rgba(60,45,20,.08)}
.fl3d .fl-ttl b{display:block;font-weight:800;font-size:16px;line-height:1.3}.fl3d .fl-ttl small{display:block;font-weight:600;font-size:12.5px;line-height:1.3;color:#6b5f50}
.fl3d button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.fl3d .fl-ib{pointer-events:auto;flex:none;min-width:44px;height:44px;border-radius:14px;border:1px solid #e3d9c6;background:rgba(255,253,248,.96);color:#1e1f21;font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center;padding:0 10px;box-shadow:0 2px 10px rgba(60,45,20,.08)}
.fl3d .fl-ib:disabled{opacity:.35}
.fl3d .fl-bot{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:2;display:flex;flex-direction:column;gap:8px;max-width:520px;margin:0 auto}
.fl3d .fl-hint{align-self:center;background:rgba(30,31,33,.72);color:#fff;border-radius:999px;padding:6px 14px;font-weight:600;font-size:12.5px;pointer-events:none;text-align:center}
.fl3d .fl-row{display:flex;gap:8px}
.fl3d .fl-b{flex:1;min-height:48px;border-radius:14px;border:1px solid #e3d9c6;background:#fffdf8;color:#1e1f21;font-weight:700;font-size:14.5px;padding:0 12px;box-shadow:0 2px 10px rgba(60,45,20,.08)}
.fl3d .fl-b.pri{background:#B8935C;border-color:#a8844c;color:#fff;font-weight:800}
.fl3d .fl-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px}.fl3d .fl-chips::-webkit-scrollbar{display:none}
.fl3d .fl-chips button{flex:none;min-width:58px;min-height:44px;border-radius:12px;border:1px solid #e3d9c6;background:#fffdf8;font-weight:700;font-size:13.5px;color:#1e1f21}
.fl3d .fl-pad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.fl3d .fl-pad button{min-height:52px;border-radius:14px;border:1px solid #e3d9c6;background:#fffdf8;font-weight:800;font-size:20px;color:#1e1f21;touch-action:none}
.fl3d .fl-pad button:active,.fl3d .fl-chips button:active,.fl3d .fl-b:active{background:#f1e6cf}
.fl3d .fl-fade{position:absolute;inset:0;background:#fbf7ee;opacity:0;pointer-events:none;transition:opacity .45s;z-index:3;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;color:#6b5f50}
.fl3d[data-m="lobby"] .fl-dh,.fl3d[data-m="doll"] .fl-lb{display:none!important}
@media (prefers-reduced-motion:reduce){.fl3d .fl-fade{transition:none}}`;document.head.appendChild(s)}
/* ---------- בניית הקומה ---------- */
function layout(b,f){const A=FCD.flA(b,f),typ=f>0&&A.length==5;
 if(typ&&b==1)return {kind:'b1',L:B1T,A,el:3};
 if(typ&&b==2)return {kind:'b2',L:B2T,A,el:2};
 /* קומות לא טיפוסיות (קרקע, פנטהאוז, בניין 2 קומה 1): האזורים של fcd.js, לובי מלבני */
 const Z=FCD.zonesOf(b,f),Lz=Z.find(z=>z.i=='L'),lr=u2(Lz.r[0]),el=b==1?3:2,doors=[],apZ=[];
 Z.forEach(z=>{if(z.i=='L'||z.i=='S'||A[z.i]==null)return;const r=u2(z.r[0]),cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2,lc=[(lr[0]+lr[1])/2,(lr[2]+lr[3])/2];
  const dx=(cx-lc[0])/(lr[1]-lr[0]),dz=(cz-lc[1])/(lr[3]-lr[2]),cl=(v,a,b2)=>Math.max(a+1,Math.min(b2-1,v));
  doors[z.i]=Math.abs(dz)>=Math.abs(dx)?[cl(cx,lr[0],lr[1]),dz<0?lr[2]:lr[3]]:[dx<0?lr[0]:lr[1],cl(cz,lr[2],lr[3])];apZ[z.i]=z.r.map(u2)});
 /* המעליות על קיר פנוי: בקרקע — הקיר הדרומי, אחרת — הקיר המערבי */
 const E=[];if(f==0){for(let i=0;i<el;i++)E.push([(lr[0]+lr[1])/2+(i-(el-1)/2)*1.6,lr[3],1.0])}else{for(let i=0;i<el;i++)E.push([lr[0],(lr[2]+lr[3])/2+(i-(el-1)/2)*1.45,1.0])}
 const lc=[(lr[0]+lr[1])/2,(lr[2]+lr[3])/2],st=doors.find(Boolean)||[lc[0],lr[2]];
 return {kind:'gen',L:{rects:[lr],doors,el:E,core:[],cab:[],zones:apZ,start:[lc[0],lc[1],Math.atan2(-(st[0]-lc[0]),-(st[1]-lc[1]))]},A,el,shops:Z.find(z=>z.i=='S')}}
const yt=(b,n)=>{try{return S&&S.opts.typ?S.opts.typ(n):typeof yhTyp=='function'?yhTyp(b,n):null}catch(e){return null}};
const roomCol=n=>/מרפסת|מסתור/.test(n)?'#d8d2c6':/אמבטיה|מקלחת|רחצה|שירותים|כביסה/.test(n)?'#e4e8ea':/ממ"ד/.test(n)?'#e2ddd3':'#f4f2ed' /* 1052: גוון עדין מעל אריח 80×80 */;
function build(){const {b,f}=S,LY=layout(b,f);S.LY=LY;const sc=new T.Scene();S.sc=sc;sc.background=C('#f4efe4');
 const hm=new T.HemisphereLight(0xffffff,0xcfc4ae,.95);sc.add(hm);const dl=new T.DirectionalLight(0xffffff,.55);dl.position.set(-8,20,14);sc.add(dl);S.dlL=[hm,dl] /* 1052: בלובי מבפנים — רק האור של הלובי */;S.amb=new T.AmbientLight(0xffffff,0);sc.add(S.amb);
 const lam=new T.MeshLambertMaterial({vertexColors:true}),glass=new T.MeshLambertMaterial({color:0xbcd6e0,transparent:true,opacity:.5});
 const tTile=tex((g,w,h)=>{g.fillStyle='#f1efea';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){const v=Math.random()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*.04})`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}g.strokeStyle='rgba(150,140,125,.55)';g.lineWidth=3;g.strokeRect(0,0,w,h)},256,256);tTile.wrapS=tTile.wrapT=T.RepeatWrapping;S.tTile=tTile;
 const DH=new T.Group(),LB=new T.Group(),LC=new T.Group();S.DH=DH;S.LB=LB;S.LC=LC;sc.add(DH,LB,LC);LB.visible=false;
 /* רצפת הבניין */
 {const g=new GB();g.box(X3(-.15),X3(W+.15),-.35,-.02,Z3(-.15),Z3(D+.15),C('#cdc5b6'),C('#e7e0d2'));const m=g.mesh(lam);DH.add(m)}
 const L=LY.L;S.apts=[];
 /* ---- דירות ---- */
 LY.A.forEach((n,i)=>{const ap={n,i,typ:''};S.apts.push(ap);const gw=new GB(),gf=new GB(),gg=new GB();let rects=[];
  const t0=LY.kind=='b1'?(TF[yt(b,n)]&&FL3D_DATA[yt(b,n)]?yt(b,n):STD[i]):null;
  if(t0){const tf=TF[t0],dat=FL3D_DATA[t0],P=(x,z)=>{x*=tf[1];for(let k=0;k<tf[0];k++){const q=x;x=-z;z=q}return [x+tf[2],z+tf[3]]};ap.typ=TYPL[yt(b,n)]||TYPL[t0];ap.approx=!TF[yt(b,n)];
   dat.R.forEach(([nm,I])=>{const a=P(I[0],I[2]),c=P(I[1],I[3]),r=[Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[1],c[1])];rects.push(r);
    gf.box(X3(r[0]),X3(r[1]),-.02,.03,Z3(r[2]),Z3(r[3]),C(roomCol(nm)));if(nm=='סלון'&&!ap.anc)ap.anc=[(r[0]+r[1])/2,(r[2]+r[3])/2]});
   dat.W.forEach(([ax,c,f0,t1,th,ty,ops])=>{const a0=Math.min(f0,t1)-th/2,a1=Math.max(f0,t1)+th/2,seg=(a,b2,y0,y1,k)=>{const p=ax=='x'?[[a,c],[b2,c]]:[[c,a],[c,b2]],q=p.map(v=>P(v[0],v[1])),alongX=Math.abs(q[0][0]-q[1][0])>Math.abs(q[0][1]-q[1][1]),hw=k=='r'?.03:th/2;
     const x0=alongX?Math.min(q[0][0],q[1][0]):q[0][0]-hw,x1=alongX?Math.max(q[0][0],q[1][0]):q[0][0]+hw,z0=alongX?q[0][1]-hw:Math.min(q[0][1],q[1][1]),z1=alongX?q[0][1]+hw:Math.max(q[0][1],q[1][1]);
     if(k=='g')gg.box(X3(x0),X3(x1),y0,y1,Z3(z0+(alongX?.06:0)),Z3(z1-(alongX?.06:0)),C('#bcd6e0'));else gw.box(X3(x0),X3(x1),y0,y1,Z3(z0),Z3(z1),C(k=='r'?'#2a2a2a':ty=='ext'?'#ece4d3':ty=='mmd'?'#bdb8ae':'#f6f3ec'),C(k=='r'?'#2a2a2a':'#5d5245'))};
    if(ty=='rail'){seg(a0,a1,0,1.0,'r');return}
    let cur=a0;ops.slice().sort((p,q)=>p[0]-q[0]).forEach(([at,w,s])=>{const p=at-w/2,q=at+w/2;if(p>cur)seg(cur,p,0,HC,'w');if(s>0){seg(p,q,0,Math.min(s,HC),'w');if(s<HC)seg(p,q,s,HC,'g')}cur=Math.max(cur,q)});if(cur<a1)seg(cur,a1,0,HC,'w')})}
  else{const Z0=(L.zones&&L.zones[i])||[];ap.typ=TYPL[yt(b,n)]||(/^pP/.test(yt(b,n)||'')?'פנטהאוז':/^p(101|102|201)$/.test(yt(b,n)||'')?'דירת גן':'');rects=Z0.map(r=>r.slice());
   rects.forEach(r=>gf.box(X3(r[0]+.1),X3(r[1]-.1),-.02,.03,Z3(r[2]+.1),Z3(r[3]-.1),C('#e3d6bd')));
   boundary(rects).forEach(s=>{const th=.2,inn=-s.o;if(s.ax=='x')gw.box(X3(s.a),X3(s.b),0,HC*.8,Z3(s.c),Z3(s.c+inn*th),C('#ece4d3'),C('#5d5245'));else gw.box(X3(s.c),X3(s.c+inn*th),0,HC*.8,Z3(s.a),Z3(s.b),C('#ece4d3'),C('#5d5245'))})}
  ap.rects=rects;if(!ap.anc){let best=null,ba=0;rects.forEach(r=>{const a=(r[1]-r[0])*(r[3]-r[2]);if(a>ba){ba=a;best=r}});ap.anc=best?[(best[0]+best[1])/2,(best[2]+best[3])/2]:[W/2,D/2]}
  const grp=new T.Group();grp.userData.n=n;const fm=gf.mesh(new T.MeshLambertMaterial({vertexColors:true,map:tTile}));fm.userData.n=n;ap.floor=fm;grp.add(fm);if(gw.p.length)grp.add(gw.mesh(lam));if(gg.p.length)grp.add(gg.mesh(glass));
  const sp=new T.Sprite(new T.SpriteMaterial({map:card(String(n),ap.typ?(ap.typ.length==1?'טיפוס '+ap.typ:ap.typ)+(ap.approx?' ≈':''):'',false),depthTest:false,transparent:true}));sp.scale.set(5.4,2.32,1);sp.position.set(X3(ap.anc[0]),2.3,Z3(ap.anc[1]));sp.renderOrder=20;sp.userData.n=n;ap.spr=sp;grp.add(sp);
  DH.add(grp);ap.grp=grp});
 /* ---- לובי ---- */
 const R=L.rects;S.walk=R;const doors=[];
 LY.A.forEach((n,i)=>{const d=L.doors[i];if(!d)return;const [X,Z]=d,ins=(dx,dz)=>inR(R,X+dx,Z+dz,0);const nrm=ins(0,.3)?[0,1]:ins(0,-.3)?[0,-1]:ins(.3,0)?[1,0]:[-1,0];doors.push({n,X,Z,w:1.0,nrm})});
 const els=L.el.map(([X,Z,w])=>{const ins=(dx,dz)=>inR(R,X+dx,Z+dz,0);return {X,Z,w,nrm:ins(0,.3)?[0,1]:ins(0,-.3)?[0,-1]:ins(.3,0)?[1,0]:[-1,0]}});S.doors=doors;S.els=els;
 const B=boundary(R),cutAt=(s)=>{const holes=[];doors.concat(els).forEach(d=>{const onX=s.ax=='x'&&Math.abs(d.Z-s.c)<.05&&d.X>s.a-.01&&d.X<s.b+.01,onZ=s.ax=='z'&&Math.abs(d.X-s.c)<.05&&d.Z>s.a-.01&&d.Z<s.b+.01;if(onX)holes.push([d.X-d.w/2,d.X+d.w/2]);if(onZ)holes.push([d.Z-d.w/2,d.Z+d.w/2])});
  holes.sort((p,q)=>p[0]-q[0]);const out=[];let cur=s.a;holes.forEach(([p,q])=>{if(p>cur)out.push([cur,p]);cur=Math.max(cur,q)});if(cur<s.b)out.push([cur,s.b]);return out};
 const wallBox=(g,s,a,b2,y0,y1,cs,ct)=>{const th=.2;if(s.ax=='x')g.box(X3(a),X3(b2),y0,y1,Z3(s.c),Z3(s.c+s.o*th),cs,ct);else g.box(X3(s.c),X3(s.c+s.o*th),y0,y1,Z3(a),Z3(b2),cs,ct)};
 {const gc=new GB(),gF=new GB();
  R.forEach(r=>gF.box(X3(r[0]),X3(r[1]),-.02,.035,Z3(r[2]),Z3(r[3]),C('#efe9dc')));
  B.forEach(s=>cutAt(s).forEach(([a,b2])=>wallBox(gc,s,a,b2,0,HC,C('#f3eee4'),C('#5d5245'))));
  /* הגרעין: פירי המעליות והמדרגות (בית בובות) */
  L.core.forEach(([x0,x1,z0,z1,k])=>gc.box(X3(x0+.05),X3(x1-.05),0,k=='el'?HC+.5:HC,Z3(z0+.05),Z3(z1-.05),C(k=='el'?'#8d9196':'#c9c3b8'),C(k=='el'?'#5b6066':'#a9a294')));
  els.forEach(e=>{const al=e.nrm[0]==0;gc.box(X3(al?e.X-e.w/2:e.X-.02),X3(al?e.X+e.w/2:e.X+.02),0,HC+.3,Z3(al?e.Z-.02:e.Z-e.w/2),Z3(al?e.Z+.02:e.Z+e.w/2),C('#b8bdc3'),C('#6d737a'))});
  L.cab.forEach(([x0,x1,z0,z1])=>gc.box(X3(x0),X3(x1),0,HC,Z3(z0),Z3(z1),C('#e2ddd2'),C('#8a8173')));
  doors.forEach(d=>{const al=d.nrm[0]==0;gc.box(X3(al?d.X-d.w/2:d.X-.06),X3(al?d.X+d.w/2:d.X+.06),0,.06,Z3(al?d.Z-.06:d.Z-d.w/2),Z3(al?d.Z+.06:d.Z+d.w/2),C('#B8935C'))});
  const fm=gF.mesh(new T.MeshLambertMaterial({vertexColors:true}));fm.userData.lobby=1;S.lobFloorD=fm;fm.visible=false;const gcm=gc.mesh(lam);gcm.visible=false /* 1052: במבט על רואים את הלובי המלובש (LB, חתוך בגובה החיתוך) */;LC.add(fm,gcm);
  const lx=(R[0][0]+R[R.length-1][1])/2,lz=R.length>1?(R[1][2]+R[1][3])/2:(R[0][2]+R[0][3])/2;
  const sp=new T.Sprite(new T.SpriteMaterial({map:card(f==0?'לובי ראשי':'לובי',LY.el+' מעליות',true),depthTest:false,transparent:true}));sp.scale.set(3.6,1.55,1);sp.position.set(X3(lx),2.0,Z3(lz));sp.renderOrder=21;sp.userData.lobby=1;LC.add(sp);S.lobSpr=sp}
 /* ---- הלובי מבפנים — 1052 (יהב 3.12 "להלביש את הגימור"): אותו גימור כמו lobby.html — פורצלן אפור עם עורקים ברצפה ובקירות (60×120),
    פס שחור ב-1.1 מ', פס אור בתקרה, נקודות מאור, מתזים כמו בדירות, גלאים, שלט יציאה, ארונות הפירים, דלתות כניסה אפורות. הגיאומטריה — מהתוכנית, כמו קודם. ---- */
 {const MS=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o||{}));
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const porc=base=>{const t=tex((g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rnd()*.05})`;g.fillRect(rnd()*w,rnd()*h,1.5,1.5)}
    for(let k=0;k<5;k++){g.strokeStyle=`rgba(235,233,228,${.25+rnd()*.3})`;g.lineWidth=1+rnd()*2.5;g.beginPath();let x=rnd()*w,y=0;g.moveTo(x,y);while(y<h){x+=(rnd()-.5)*40;y+=20+rnd()*30;g.lineTo(x,y)}g.stroke()}
    g.strokeStyle='rgba(60,60,58,.35)';g.lineWidth=2;g.strokeRect(0,0,w,h)},512,512);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
  const tWall=porc('#9c9a95'),tFloor=porc('#7b7d7d'),tBand=porc('#c9c7c0');S.lbTex={tWall,tFloor,tBand};
  const mWall=MS(0xffffff,{map:tWall,roughness:.5}),mFloor=MS(0xffffff,{map:tFloor,roughness:.35}),mBand=MS(0xffffff,{map:tBand,roughness:.4}),mCeil=MS(0xf6f6f3,{roughness:.9}),mBlk=MS(0x111111,{roughness:.3});
  /* תיבה עם UV בקנה מידה של העולם (אריח tu×tv מטר) */
  const tbox=(x0,x1,y0,y1,z0,z1,m,tu,tv,par)=>{if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];const w=x1-x0,h=y1-y0,d=z1-z0,g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
   const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;uv.setXY(i,uv.getX(i)*dims[f][0]/(tu||1),uv.getY(i)*dims[f][1]/(tv||1))}
   const me=new T.Mesh(g,m);me.position.set(X3((x0+x1)/2),(y0+y1)/2,Z3((z0+z1)/2));(par||LB).add(me);return me};
  const th=.2,wseg=(s,a,b2,y0,y1)=>{if(b2-a<.01)return;if(s.ax=='x')tbox(a,b2,y0,y1,s.c,s.c+s.o*th,mWall,.6,1.2);else tbox(s.c,s.c+s.o*th,y0,y1,a,b2,mWall,.6,1.2);
   /* פס שחור ב-1.1 מ' */if(y0<1.1&&y1>1.12){if(s.ax=='x')tbox(a,b2,1.094,1.106,s.c-s.o*.012,s.c,mBlk);else tbox(s.c-s.o*.012,s.c,1.094,1.106,a,b2,mBlk)}};
  B.forEach(s=>{const parts=cutAt(s);parts.forEach(([a,b2])=>wseg(s,a,b2,0,HL));let cur=s.a;parts.forEach(([a,b2])=>{if(a>cur)wseg(s,cur,a,2.2,HL);cur=b2});if(cur<s.b)wseg(s,cur,s.b,2.2,HL)});
  /* רצפה: פורצלן 120×120 + פס בהיר לאורך הקירות */
  const fg=new T.Group();R.forEach(r=>{const pg=new T.PlaneGeometry(r[1]-r[0],r[3]-r[2]);pg.rotateX(-Math.PI/2);const uv=pg.attributes.uv,P=pg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(P.getX(i)+(r[0]+r[1])/2)/1.2,(P.getZ(i)+(r[2]+r[3])/2)/1.2);
   const m=new T.Mesh(pg,mFloor);m.position.set(X3((r[0]+r[1])/2),.012,Z3((r[2]+r[3])/2));m.userData.walk=1;fg.add(m)});LB.add(fg);S.walkM=fg.children;
  B.forEach(s=>{const o=-s.o;if(s.ax=='x')tbox(s.a,s.b,.012,.016,s.c,s.c+o*.2,mBand,.6,.6);else tbox(s.c,s.c+o*.2,.012,.016,s.a,s.b,mBand,.6,.6)});
  /* תקרה, פס אור, נקודות מאור, מתזים, גלאים */
  const led=new T.MeshBasicMaterial({color:0xfffbea}),dl=new T.MeshBasicMaterial({color:0xfff6d8}),br=MS(0xd9dcde,{metalness:.45,roughness:.3}),ro=MS(0xffffff,{roughness:.3}),bu=MS(0xe02020,{transparent:true,opacity:.85,roughness:.05,emissive:0x400000}),
   det=MS(0xe8e8e2),detR=MS(0xc0302a),cyl=(r,h,x,y,z,m,seg)=>{const me=new T.Mesh(new T.CylinderGeometry(r,r,h,seg||18),m);me.position.set(X3(x),y,Z3(z));LB.add(me);return me};
  const spr=(x,z)=>{const y=HL;cyl(.045,.008,x,y-.004,z,ro,24);cyl(.011,.03,x,y-.02,z,br);[-1,1].forEach(q=>tbox(x+q*.014-.0025,x+q*.014+.0025,y-.065,y-.025,z-.0025,z+.0025,br));cyl(.0045,.018,x,y-.045,z,bu);cyl(.026,.004,x,y-.068,z,br,24)};
  R.forEach((r,ri)=>{tbox(r[0]-.2,r[1]+.2,HL,HL+.04,r[2]-.2,r[3]+.2,mCeil);const al=(r[1]-r[0])>(r[3]-r[2]),L=al?r[1]-r[0]:r[3]-r[2],cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2,w=al?r[3]-r[2]:r[1]-r[0];
   const at=(t,off)=>al?[r[0]+t,cz+off]:[cx+off,r[2]+t];
   {const [a,b2]=[.6,L-.6];if(b2>a){const p0=at(a,w*.16),p1=at(b2,w*.16);tbox(Math.min(p0[0],p1[0])-(al?0:.025),Math.max(p0[0],p1[0])+(al?0:.025),HL-.012,HL-.002,Math.min(p0[1],p1[1])-(al?.025:0),Math.max(p0[1],p1[1])+(al?.025:0),led)}}
   const n=Math.max(1,Math.round(L/1.4));for(let k=0;k<n;k++){const p=at((k+.5)*L/n,-w*.14);cyl(.05,.01,p[0],HL-.008,p[1],dl)}
   const ns=Math.max(1,Math.round(L/2.6));for(let k=0;k<ns;k++){const p=at((k+.5)*L/ns,0);spr(p[0],p[1])}
   {const p=at(L*.5+.7,-w*.14);cyl(.05,.03,p[0],HL-.015,p[1],det);cyl(.025,.012,p[0],HL-.035,p[1],detR)}});
  /* הגרעין במבט על: פירי המעליות (כהה) וחדר המדרגות (מדרגות) — מאחורי קירות הלובי, רואים אותו רק בבית הבובות */
  {const mEl=MS(0x5b6066,{roughness:.6}),mSt=MS(0xffffff,{map:tex((g,w,h)=>{g.fillStyle='#cfcac0';g.fillRect(0,0,w,h);g.fillStyle='#b4ad9f';for(let i=0;i<8;i++)g.fillRect(0,i*h/8,w,3)},128,128),roughness:.8});
   L.core.forEach(([x0,x1,z0,z1,k])=>tbox(x0+.05,x1-.05,0,k=='el'?HC+.02:.9,z0+.05,z1-.05,k=='el'?mEl:mSt,k=='el'?1:x1-x0,k=='el'?1:z1-z0))}
  /* שלט יציאה — בקיר הארוך של האולם (מול המדרגות) */
  {const r=R[Math.min(1,R.length-1)],sg=new T.Mesh(new T.PlaneGeometry(.32,.16),new T.MeshBasicMaterial({map:tex((g,w,h)=>{g.fillStyle='#1a9b46';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='800 56px Heebo,Arial';g.textAlign='center';g.direction='rtl';g.fillText('יציאה',w/2,h*.65)},256,128)}));
   const al=(r[1]-r[0])>=(r[3]-r[2]);if(al){sg.position.set(X3((r[0]+r[1])/2+1.2),HL-.2,Z3(r[3]-.01));sg.rotation.y=Math.PI}else{sg.position.set(X3(r[1]-.01),HL-.2,Z3((r[2]+r[3])/2));sg.rotation.y=-Math.PI/2}LB.add(sg)}
  /* ארונות הפירים — דלתות בצבע הארונות, ידית, שלט שחור; נגיעה ← הלובי המפורט (lobby.html) */
  const CABC=S.opts.cabC||'#b9bcbd',MET=MS(new T.Color(CABC).getHex(),{metalness:.25,roughness:.45}),GAL=MS(0xa9adb0,{metalness:.7,roughness:.35}),NAMES=['מיזוג אוויר','חשמל','תקשורת','מוני גז','מונה מים · גלגלון','דודים'];let ci=0;
  L.cab.forEach(([x0,x1,z0,z1])=>{const alX=(x1-x0)>(z1-z0),Lc=alX?x1-x0:z1-z0,cxx=(x0+x1)/2,czz=(z0+z1)/2;
   /* הצד שפונה ללובי */let sgn;if(alX)sgn=inR(R,cxx,z1+.3,0)?1:-1;else sgn=inR(R,x1+.3,czz,0)?1:-1;
   const face=alX?(sgn>0?z1:z0):(sgn>0?x1:x0);
   tbox(x0,x1,0,HL,z0,z1,mWall,.6,1.2);
   const nd=Math.max(1,Math.round(Lc/.85)),dw=Lc/nd;for(let k=0;k<nd;k++){const a=(alX?x0:z0)+k*dw+.01,b2=a+dw-.02,nm=NAMES[ci++%NAMES.length];
    const dr=alX?tbox(a,b2,.02,2.25,face,face+sgn*.025,MET):tbox(face,face+sgn*.025,.02,2.25,a,b2,MET);dr.userData.cab=1;
    const hx=k%2?a+.08:b2-.08;if(alX)tbox(hx-.015,hx+.015,.96,1.04,face+sgn*.025,face+sgn*.04,GAL);else tbox(face+sgn*.025,face+sgn*.04,.96,1.04,hx-.015,hx+.015,GAL);
    const pl=new T.Mesh(new T.PlaneGeometry(.13,.2),new T.MeshBasicMaterial({map:tex((g,w,h)=>{g.fillStyle='#141414';g.fillRect(0,0,w,h);g.fillStyle='#f2f0e8';g.textAlign='center';g.direction='rtl';g.font='700 '+Math.round(h*.13)+'px Heebo,Arial';const ws=nm.split(' · ');ws.forEach((t,i)=>g.fillText(t,w/2,h*(.5+(i-(ws.length-1)/2)*.18)))},130,200)}));
    const mid=(a+b2)/2;pl.userData.cab=1;if(alX){pl.position.set(X3(mid),1.62,Z3(face+sgn*.027));pl.rotation.y=sgn>0?0:Math.PI}else{pl.position.set(X3(face+sgn*.027),1.62,Z3(mid));pl.rotation.y=sgn>0?Math.PI/2:-Math.PI/2}LB.add(pl)}});
  /* מעליות — כמו בלובי המפורט: מסגרת כהה, דלתות נירוסטה, לוח כפתורים */
  const efr=MS(0x1b1c1e,{roughness:.4}),edr=MS(0x4a5054,{metalness:.5,roughness:.35}),egap=MS(0x202224),epan=MS(0x9da2a5,{metalness:.8,roughness:.25});
  els.forEach((e,k)=>{const gr=new T.Group(),[nx,nz]=e.nrm;gr.position.set(X3(e.X),0,Z3(e.Z));gr.rotation.y=Math.atan2(nx,nz);
   const bx=(w,h,d,x,y,z,m)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y,z);gr.add(me);return me};
   bx(e.w+.24,2.25,.06,0,1.125,.02,efr);bx(e.w/2-.005,2.1,.03,-e.w/4,1.05,.05,edr);bx(e.w/2-.005,2.1,.03,e.w/4,1.05,.05,edr);bx(.006,2.1,.032,0,1.05,.052,egap);
   const ds=new T.Mesh(new T.PlaneGeometry(.36,.16),new T.MeshBasicMaterial({map:tex((c,w,h)=>{c.fillStyle='#14110c';c.fillRect(0,0,w,h);c.fillStyle='#f2c46b';c.font='800 70px Heebo, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(f==0?'ק':String(f),w/2,h/2+4)},128,64)}));ds.position.set(0,2.36,.03);gr.add(ds);
   bx(.1,.38,.012,-(e.w/2+.32),1.25,.02,epan);const bt=bx(.06,.1,.013,-(e.w/2+.32),1.38,.028,new T.MeshBasicMaterial({color:0x111111}));bt.userData.btn=1;
   gr.traverse(o=>{o.userData.el=k+1});LB.add(gr)});
  /* דלתות הדירות — דלת כניסה אפורה כהה עם פסי ניקל (כמו בלובי המפורט), משקוף כהה, ידית, עינית; שלט מספר זהב מעל */
  const dgr=MS(0x3b3f43,{roughness:.45}),frame=MS(0x2a2c2f,{roughness:.5}),chrome=MS(0xc8ccce,{metalness:.8,roughness:.2});
  doors.forEach(d=>{const gr=new T.Group(),[nx,nz]=d.nrm;gr.position.set(X3(d.X),0,Z3(d.Z));gr.rotation.y=Math.atan2(nx,nz);gr.userData.door=d.n;
   const bx=(w,h,dd,x,y,z,m,par)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,dd),m);me.position.set(x,y,z);(par||gr).add(me);return me};
   bx(.07,2.17,.22,-(d.w/2),1.085,-.1,frame);bx(.07,2.17,.22,(d.w/2),1.085,-.1,frame);bx(d.w+.14,.07,.22,0,2.17,-.1,frame);
   const hinge=new T.Group();hinge.position.set(-d.w/2+.04,0,-.1);gr.add(hinge);const lw=d.w-.08;
   bx(lw,2.1,.06,lw/2,1.05,0,dgr,hinge);[.5,.9,1.3,1.6].forEach((y,k)=>bx(.35+k%2*.2,.012,.008,lw/2-.1+k%2*.1,y,.034,chrome,hinge));
   bx(.03,.03,.07,lw-.1,1.05,.06,chrome,hinge);bx(.16,.025,.025,lw-.17,1.05,.09,chrome,hinge);bx(.025,.025,.08,lw/2,1.5,.03,chrome,hinge);
   const pl=new T.Mesh(new T.PlaneGeometry(.24,.14),new T.MeshStandardMaterial({map:plate(String(d.n)),roughness:.4,metalness:.3}));pl.position.set(lw/2,1.75,.035);hinge.add(pl);
   const sg=new T.Mesh(new T.PlaneGeometry(.5,.29),new T.MeshStandardMaterial({map:plate(String(d.n),1),roughness:.4,metalness:.3}));sg.position.set(0,2.45,.005);gr.add(sg);
   gr.traverse(o=>{o.userData.door=d.n});d.hinge=hinge;d.grp=gr;LB.add(gr)});
  /* אור: כמו בלובי המפורט — שמיים חלשים + נקודות אור לאורך כל מבואה (רק כשהלובי מוצג) */
  S.lbL=[];{const h2=new T.HemisphereLight(0xffffff,0x8a8a86,.75),d2=new T.DirectionalLight(0xffffff,.35);d2.position.set(2,4,3);LB.add(h2,d2);S.lbL.push(h2,d2)}R.forEach(r=>{const al=(r[1]-r[0])>(r[3]-r[2]),L=al?r[1]-r[0]:r[3]-r[2],n=Math.max(1,Math.round(L/3.2));for(let k=0;k<n;k++){const t=(k+.5)/n,p=new T.PointLight(0xfff4e2,.35,8);p.position.set(X3(al?r[0]+t*(r[1]-r[0]):(r[0]+r[1])/2),HL-.3,Z3(al?(r[2]+r[3])/2:r[2]+t*(r[3]-r[2])));LB.add(p);S.lbL.push(p)}});
  /* חיתוך בגובה החיתוך במבט על (בית בובות) */S.clip=new T.Plane(new T.Vector3(0,-1,0),1e3);LB.traverse(o=>{const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{x.clippingPlanes=[S.clip]})});
  const pl=new T.PointLight(0xfff3dc,.2,6);S.pl=pl;LB.add(pl);S.lbL.push(pl)}
}
/* ---------- מצלמות ---------- */
function fitDoll(){const a=S.w/S.h,vf=48*Math.PI/360,hf=Math.atan(Math.tan(vf)*a);S.orb.r=Math.min(110,Math.max(13.4/Math.tan(hf),15/Math.tan(vf)))}
function camDoll(){const o=S.orb,cam=S.cam;cam.fov=48;cam.near=1;cam.far=500;cam.updateProjectionMatrix();const p=Math.max(.35,Math.min(1.45,o.ph));
 cam.position.set(o.t[0]+o.r*Math.cos(p)*Math.sin(o.th),o.r*Math.sin(p),o.t[1]+o.r*Math.cos(p)*Math.cos(o.th));cam.up.set(0,1,0);cam.lookAt(o.t[0],o.yt||0,o.t[1])}
function camLobby(){const l=S.lob,cam=S.cam;cam.fov=Math.min(96,Math.max(70,2*Math.atan(Math.tan(27*Math.PI/180)/(S.w/S.h))*180/Math.PI));cam.near=.05;cam.far=80;cam.updateProjectionMatrix();cam.position.set(X3(l.x),EYE,Z3(l.z));cam.rotation.order='YXZ';cam.rotation.set(l.p,l.y,0);if(S.pl){S.pl.position.set(X3(l.x),2.4,Z3(l.z))}}
const fwd=y=>[-Math.sin(y),-Math.cos(y)];
const okAt=(x,z)=>inR(S.walk,x,z,.32);
function moveTo(x,z){const l=S.lob;if(okAt(x,z)){l.x=x;l.z=z;return true}if(okAt(x,l.z)){l.x=x;return true}if(okAt(l.x,z)){l.z=z;return true}return false}
/* ---------- UI ---------- */
function ui(){const el=document.createElement('div');el.className='fl3d';el.dataset.m='doll';el.setAttribute('role','dialog');el.setAttribute('aria-label','קומה בתלת־ממד');
 el.innerHTML=`<div class="fl-top"><div class="fl-ttl"><b id="fl3dT"></b><small id="fl3dS"></small></div><button class="fl-ib" id="fl3dUp" aria-label="קומה למעלה">▲</button><button class="fl-ib" id="fl3dDn" aria-label="קומה למטה">▼</button><button class="fl-ib" id="fl3dX" aria-label="חזרה לבניין">✕</button></div>
 <div class="fl-bot fl-dh"><div class="fl-hint" id="fl3dH">נגיעה בדירה ← הדמיית הדירה · גרירה מסובבת · צביטה מקרבת</div><div class="fl-row"><button class="fl-b pri" id="fl3dIn" type="button">כניסה ללובי</button><button class="fl-b" id="fl3dLob" type="button"></button></div></div>
 <div class="fl-bot fl-lb"><div class="fl-hint">נגיעה ברצפה — הליכה · גרירה — מבט · דלת — כניסה</div><div class="fl-chips" id="fl3dC"></div>
  <div class="fl-pad"><button type="button" data-k="l" aria-label="פנייה שמאלה">↶</button><button type="button" data-k="f" aria-label="קדימה">▲</button><button type="button" data-k="b" aria-label="אחורה">▼</button><button type="button" data-k="r" aria-label="פנייה ימינה">↷</button></div>
  <div class="fl-row"><button class="fl-b" id="fl3dOut" type="button">מבט על הקומה</button></div></div><div class="fl-fade" id="fl3dF"></div>`;
 return el}
function setMode(m){S.mode=m;S.root.dataset.m=m;S.DH.visible=m=='doll';S.LC.visible=m=='doll';S.LB.visible=true;if(S.dlL)S.dlL.forEach(o=>o.visible=m!='lobby');if(S.lbL)S.lbL.forEach(o=>o.visible=m=='lobby');if(S.clip)S.clip.constant=m=='lobby'?1e3:HC+.05;S.sc.background=C(m=='lobby'?'#efe6d4':'#f4efe4');S.dirty=1;
 if(m=='lobby'){const st=S.LY.L.start;S.lob={x:st[0],z:st[1],y:st[2],p:-.05,tx:null,mv:0,tr:0};camLobby()}else camDoll()}
function titles(){const {b,f,LY}=S;document.getElementById('fl3dT').textContent='בניין '+b+' · '+(f==0?'קומת קרקע':'קומה '+f);
 document.getElementById('fl3dS').textContent=LY.A.length+' דירות · '+(f==0?'לובי ראשי':'לובי')+' · '+LY.el+' מעליות'+(LY.kind=='gen'?' · פריסה ≈':LY.kind=='b2'?' · קירות הדירות ≈':'');
 const lb=document.getElementById('fl3dLob');lb.textContent=f==0?'לובי ראשי (קרקע)':'לובי קומה · ארונות שירות';lb.dataset.l=f;
 document.getElementById('fl3dUp').disabled=f>=FCD.BLDS[b].fl;document.getElementById('fl3dDn').disabled=f<=0;
 document.getElementById('fl3dC').innerHTML=S.doors.map(d=>`<button type="button" data-d="${d.n}">דלת ${d.n}</button>`).join('')}
/* ---------- קלט ---------- */
function pick(cx,cy,objs){const r=S.cv.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera({x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1},S.cam);return rc.intersectObjects(objs,true)}
function tap(cx,cy){if(S.busy)return;
 if(S.mode=='doll'){const h=pick(cx,cy,S.apts.map(a=>a.spr).concat([S.lobSpr]))[0]||pick(cx,cy,S.apts.map(a=>a.floor).concat([S.lobFloorD]))[0];if(!h)return;
  if(h.object.userData.lobby){enterLobby();return}const n=h.object.userData.n;if(n)openApt(n,'doll');return}
 const hs=pick(cx,cy,[S.LB]);for(const h of hs){const u=h.object.userData;if(u.door){goDoor(u.door);return}if(u.cab){S.opts.onLobby&&S.opts.onLobby(S.f);return}if(u.el){hint('מעלית '+u.el+' · '+(S.f==0?'קומת קרקע':'קומה '+S.f));return}if(u.walk){const p=h.point;S.lob.tx=[p.x+W/2,p.z+D/2];S.dirty=1;return}if(h.distance<30)return}}
function hint(t){const h=S.root.querySelector('.fl-lb .fl-hint');if(h){h.textContent=t;clearTimeout(K.ht);K.ht=setTimeout(()=>{h.textContent='נגיעה ברצפה — הליכה · גרירה — מבט · דלת — כניסה'},2200)}}
function input(){const cv=S.cv,P=new Map();let d0=null,pin=0,moved=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1){d0=[e.clientX,e.clientY,performance.now()];moved=0}if(P.size==2){const [a,b]=[...P.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(d0&&Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>8)moved=1;
  if(P.size==2){const [a,b]=[...P.values()],dd=Math.hypot(a[0]-b[0],a[1]-b[1]);if(S.mode=='doll'&&pin){S.orb.r=Math.max(14,Math.min(130,S.orb.r*pin/dd));camDoll()}pin=dd;moved=1;S.dirty=1;return}
  if(!moved||S.busy)return;if(S.mode=='doll'){S.orb.th-=dx*.006;S.orb.ph=Math.max(.35,Math.min(1.45,S.orb.ph+dy*.005));camDoll()}else{S.lob.y+=dx*.005;S.lob.p=Math.max(-.7,Math.min(.6,S.lob.p+dy*.004));S.lob.tx=null;camLobby()}S.dirty=1});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size==0&&d0&&!moved&&performance.now()-d0[2]<700)tap(e.clientX,e.clientY);if(P.size==0){d0=null;pin=0}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{P.delete(e.pointerId)});
 cv.addEventListener('wheel',e=>{e.preventDefault();if(S.mode=='doll'){S.orb.r=Math.max(14,Math.min(130,S.orb.r*(1+Math.sign(e.deltaY)*.1)));camDoll();S.dirty=1}},{passive:false});
 const R=S.root;R.querySelector('#fl3dX').onclick=()=>{const cb=S.opts.onClose;close();cb&&cb()};
 R.querySelector('#fl3dUp').onclick=()=>S.opts.onFloor&&S.opts.onFloor(S.f+1);R.querySelector('#fl3dDn').onclick=()=>S.opts.onFloor&&S.opts.onFloor(S.f-1);
 R.querySelector('#fl3dIn').onclick=()=>enterLobby();R.querySelector('#fl3dOut').onclick=()=>setMode('doll');
 R.querySelector('#fl3dLob').onclick=e=>{S.opts.onLobby&&S.opts.onLobby(+e.currentTarget.dataset.l)};
 R.querySelector('#fl3dC').onclick=e=>{const t=e.target.closest('[data-d]');if(t)walkToDoor(+t.dataset.d)};
 R.querySelectorAll('.fl-pad button').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();if(k=='f')S.lob.mv=1;if(k=='b')S.lob.mv=-1;if(k=='l')S.lob.tr=1;if(k=='r')S.lob.tr=-1;S.lob.tx=null;S.lob.t0=performance.now();S.dirty=1},off=()=>{const q=performance.now()-(S.lob.t0||0);
   /* נגיעה קצרה = צעד אחד / פנייה של 30° */if(q<180){if(k=='f'||k=='b'){const [fx,fz]=fwd(S.lob.y),s=k=='f'?.8:-.6;S.lob.tx=[S.lob.x+fx*s,S.lob.z+fz*s];S.lob.keep=1}if(k=='l')S.lob.ry=S.lob.y+Math.PI/6;if(k=='r')S.lob.ry=S.lob.y-Math.PI/6}S.lob.mv=0;S.lob.tr=0;S.dirty=1};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',()=>{S.lob.mv=0;S.lob.tr=0});b.addEventListener('pointercancel',()=>{S.lob.mv=0;S.lob.tr=0})})}
/* ---------- פעולות ---------- */
function enterLobby(){if(S.busy)return;setMode('lobby')}
function faceDoor(n){const d=S.doors.find(x=>x.n==n);if(!d)return;const l=S.lob;l.y=Math.atan2(-(d.X-l.x),-(d.Z-l.z));l.p=-.04;camLobby();S.dirty=1}
function walkToDoor(n){const d=S.doors.find(x=>x.n==n);if(!d)return;S.lob.tx=[d.X+d.nrm[0]*1.4,d.Z+d.nrm[1]*1.4];S.lob.face=n;S.dirty=1}
function openApt(n,how){if(S.busy)return;S.busy=1;const ap=S.apts.find(a=>a.n==n);if(ap&&ap.floor){S.fmat=ap.floor.material;ap.floor.material=new T.MeshLambertMaterial({color:0xe8cf9a});S.dirty=1}
 const F=document.getElementById('fl3dF');F.textContent='דירה '+n;F.style.opacity=1;setTimeout(()=>{if(!S)return;S.busy=0;const cb=S.opts.onApt;cb&&cb(n,how=='door'?'in':'');setTimeout(()=>{if(S&&!S.busy){F.style.opacity=0;if(ap&&ap.floor){ap.floor.material=S.fmat||ap.floor.material}S.dirty=1}},1500)},how=='door'?120:380)}
function goDoor(n){if(S.busy)return;const d=S.doors.find(x=>x.n==n);if(!d)return;S.busy=1;const l=S.lob,a0={x:l.x,z:l.z,y:l.y,p:l.p},front=[d.X+d.nrm[0]*.9,d.Z+d.nrm[1]*.9],yaw=Math.atan2(d.nrm[0],d.nrm[1]),
  beyond=[d.X-d.nrm[0]*1.2,d.Z-d.nrm[1]*1.2];let dy=yaw-a0.y;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
 const t0=performance.now(),D1=650,D2=900,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;S.anim=now=>{const t=now-t0;
  if(t<D1){const k=ease(t/D1);l.x=a0.x+(front[0]-a0.x)*k;l.z=a0.z+(front[1]-a0.z)*k;l.y=a0.y+dy*k;l.p=a0.p*(1-k)}
  else{const k=Math.min(1,(t-D1)/D2),e=ease(k);d.hinge.rotation.y=1.45*Math.min(1,k*1.6);l.x=front[0]+(beyond[0]-front[0])*e;l.z=front[1]+(beyond[1]-front[1])*e;l.y=a0.y+dy;
   if(k>.45)document.getElementById('fl3dF').style.opacity=1;if(k>=1){S.anim=null;S.busy=0;openApt(n,'door')}}
  camLobby();S.dirty=1};S.dirty=1}
/* ---------- לולאה ---------- */
function loop(now){if(!S)return;S.raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-(S.tl||now))/1000);S.tl=now;
 if(S.anim)S.anim(now);
 else if(S.mode=='lobby'){const l=S.lob;let ch=0;
  if(l.tr){l.y+=l.tr*1.6*dt;ch=1}if(l.ry!=null){const d=l.ry-l.y;if(Math.abs(d)<.01){l.y=l.ry;l.ry=null}else l.y+=d*Math.min(1,dt*9);ch=1}
  if(l.mv){const [fx,fz]=fwd(l.y);moveTo(l.x+fx*l.mv*1.5*dt,l.z+fz*l.mv*1.5*dt);ch=1}
  if(l.tx){const dx=l.tx[0]-l.x,dz=l.tx[1]-l.z,dd=Math.hypot(dx,dz);if(dd<.05){l.tx=null;l.keep=0;if(l.face){faceDoor(l.face);l.face=null}}else{const s=Math.min(dd,1.6*dt);if(!moveTo(l.x+dx/dd*s,l.z+dz/dd*s))l.tx=null;
    if(!l.keep&&dd>.4){let yy=Math.atan2(-dx,-dz)-l.y;while(yy>Math.PI)yy-=2*Math.PI;while(yy<-Math.PI)yy+=2*Math.PI;l.y+=yy*Math.min(1,dt*4)}}ch=1}
  if(ch){camLobby();S.dirty=1}}
 if(!S.dirty)return;S.dirty=0;S.R.render(S.sc,S.cam)}
function size(){if(!S)return;const r=S.root.getBoundingClientRect();S.w=Math.max(1,r.width);S.h=Math.max(1,r.height);S.R.setSize(S.w,S.h,false);S.cam.aspect=S.w/S.h;S.cam.updateProjectionMatrix();if(S.mode=='doll'){fitDoll();camDoll()}S.dirty=1}
/* ---------- API ---------- */
function open(b,f,opts){T=window.THREE;if(!T||!window.FCD||!window.FL3D_DATA)return false;css();const keep=S&&S.root;if(S)close(1);
 S={b,f,opts:opts||{},mode:'doll',dirty:1};const root=keep||ui();S.root=root;if(!keep)document.body.appendChild(root);root.querySelector('#fl3dF').style.opacity=0;
 let R=K.R;if(!R){R=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});R.outputEncoding=T.sRGBEncoding;K.R=R}R.localClippingEnabled=true;R.setPixelRatio(Math.min(devicePixelRatio||1,2));S.R=R;S.cv=R.domElement;if(S.cv.parentNode!==root)root.insertBefore(S.cv,root.firstChild);
 S.cam=new T.PerspectiveCamera(40,1,1,500);S.orb={t:[0,1.2],th:0,ph:.92,r:60,yt:0};
 build();if(!K.inp||K.inpRoot!==root){input();K.inp=1;K.inpRoot=root}titles();setMode('doll');size();window.__FL3DON=1;
 if(!K.rs){K.rs=()=>size();addEventListener('resize',K.rs)}S.raf=requestAnimationFrame(loop);return true}
function close(keepRoot){if(!S)return;cancelAnimationFrame(S.raf);S.sc&&S.sc.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m){(Array.isArray(m)?m:[m]).forEach(x=>{if(x.map)x.map.dispose();x.dispose()})}});
 if(!keepRoot){S.root.remove();K.inp=0;if(K.R){K.R.dispose();K.R.forceContextLoss&&K.R.forceContextLoss();K.R=null}window.__FL3DON=0}S=null}
const proj=(x,y,z)=>{S.cam.updateMatrixWorld();const v=new T.Vector3(X3(x),y,Z3(z)).project(S.cam),r=S.cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height,v.z<1]};
window.FL3D={open,close,isOpen:()=>!!S,
 /* לבדיקות (tools/check/floor3d.js) */
 t:{st:()=>S&&{b:S.b,f:S.f,mode:S.mode,kind:S.LY.kind,el:S.els.length,busy:!!S.busy,lob:S.lob&&{x:S.lob.x,z:S.lob.z,y:S.lob.y}},
  apts:()=>S.apts.map(a=>({n:a.n,typ:a.typ,approx:!!a.approx,u:a.anc[0]/W,v:a.anc[1]/D,rects:a.rects.map(r=>[r[0]/W,r[1]/W,r[2]/D,r[3]/D]),scr:proj(a.anc[0],2.3,a.anc[1])})),
  go:n=>S.opts.onApt&&S.opts.onApt(n,''),
  doors:()=>S.doors.map(d=>({n:d.n,u:d.X/W,v:d.Z/D,scr:proj(d.X+d.nrm[0]*.06,1.25,d.Z+d.nrm[1]*.06)})),
  enter:()=>enterLobby(),doll:()=>setMode('doll'),face:n=>faceDoor(n),walkToDoor:n=>walkToDoor(n),
  stand:(n,dist)=>{const d=S.doors.find(x=>x.n==n);let k=dist||2.2;while(k>.7&&!okAt(d.X+d.nrm[0]*k,d.Z+d.nrm[1]*k))k-=.1;S.lob.x=d.X+d.nrm[0]*k;S.lob.z=d.Z+d.nrm[1]*k;faceDoor(n)},
  pose:(x,z,y,p)=>{Object.assign(S.lob,{x,z,y,p:p||0,tx:null});camLobby();S.dirty=1},
  view:(th,ph,r)=>{if(th!=null)S.orb.th=th;if(ph!=null)S.orb.ph=ph;if(r!=null)S.orb.r=r;camDoll();S.dirty=1}}};
})();
