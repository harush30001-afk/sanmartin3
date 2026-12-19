/* 897 (יהב 27.11): FCD — בניין 1 בתלת־ממד: חזית לפי הצילומים + חיתוך קומה + שלד לפי נתוני האפליקציה.
   three.js r128. שימוש: const h = FCD(mount, {data, title, onApt(n,f), onLobby(f), plan:'fcd-b1-plan.jpg'}) → h.refresh(data), h.openFloor(f), h.closeFloor(), h.st(), h.destroy()
   data = { b:1,
     fl: { [f]: { apts:[{n, typ:'A', pc, stg:'טיח', ids:[מזהי שלבים גמורים 1..50]}], lob:{pc, stg} } },   ← מצב הגמרים לכל קומה (0 = קרקע, 17 = פנטהאוזים)
     sk: null | { S:[שמות שלבי השלד], fl: { [f]: [{n:'קיר צפון', ty:'f'|'w'|'c', s:{שלב:זמן}}] } } }  ← שלד: רצפה / קירות / תקרה לכל קומה
   מידות: תוכנית קומה 9 בניין 1 (25.14 × 24.54 מ'), קומה ≈3.2, קרקע ≈4.8. קרקע · 1–16 · 17 פנטהאוז · גג עם פרגולה וחדר משאבות.
   חזית: אבן בהירה, פסי פח כהים, עמודת מרפסות כפולה באמצע (באותו מפלס), מעקה ברזל שחור (אף פעם לא זכוכית).
   1040 (יהב 30.11 "מאושר" על סקיצת החוץ sk_ext): מקור אחד לחוץ — אותה פונקציה בונה גם את "מבנה 3D" (המציג המלא) וגם את "מבט חוץ" בהדמיית הדירה (apt.html):
     FCD(null,{embed:{ani}}) → {group, bld:{1:[קבוצה לכל קומה],2:[…]}, site, info} — בלי רנדרר/מצלמה/DOM, רק הגאומטריה.
   שני הבניינים באותה שפה: בניין 1 = 17 קומות + פנטהאוז, בניין 2 = 9 (פנטהאוז בקומה 9) + מרפסות פינה בפינה המזרחית (צילום facade-live-2). רווח ≈13.5 מ' ביניהם.
   כיוון: הרחוב (+z) ≈ צפון לפי חץ הצפון בתוכנית; בניין 1 במזרח (-x), בניין 2 במערב (+x). פיתוח: רחבה, אדניות מדורגות, עמודי תאורה, מפלס מוגבה + מדרגות + מעקה, גן ילדים בין הבניינים מאחור.
   גג: מסגרת + חדר מכונות/משאבות (בניין 1) או גנרטור (בניין 2), מעבים, קולטי שמש ודודים, צנרת כיבוי לאורך המעקה, ארון גלגלון, צינורות אוורור ותעלת כבלים — אין תוכנית גג, מסודרים לאורך ההיקף הפנימי (≈). */
(function(){
'use strict';
/* נתוני התוכנית — משותפים לכל המציגים */
const GAP=13.5,DIM={W:25.14,D:24.54,GH:4.8,FH:3.2};
/* חלונות לפי התוכנית: u = מרחק ממרכז החזית (שיקוף ±), t = סוג (A גדול עם חלוקה · B בינוני עם פנל כהה · C קטן מרובע), to = עד איזו קומה (0 = הפנטהאוז, -1 = קומה אחת מתחת) */
const FACP={bal:{cols:[{u:6.3,t:'A',to:0},{u:10.9,t:'B',to:-1}],phSmall:[10.9],phWin:[-2.6,0,2.6],gnd:[-10.4,-6.4,6.4,10.4]},side:{cols:[{u:3.2,t:'A',to:0},{u:8.6,t:'B',to:-1},{u:1.6,t:'C',to:0}],shops:[-9,-3.5,3.5,9]}};
/* מספרי דירות לכל קומה — אותו חישוב כמו flA במערכת (SM3) */
const BLDS={1:{fl:17,g:2,std:5,top:4,start:101},2:{fl:9,g:1,std:5,top:4,start:201,fo:{1:4}}};
function flA(b,f){const B=BLDS[b];if(!B)return[];const fc=k=>B.fo&&B.fo[k]!=null?B.fo[k]:(k==B.fl?B.top:B.std);if(f==0)return Array.from({length:B.g},(_,i)=>B.start+i);if(f<1||f>B.fl)return[];let o=B.start+B.g;for(let k=1;k<f;k++)o+=fc(k);return Array.from({length:fc(f)},(_,i)=>o+i)}
// אזורים בקומה לפי תוכנית קומה 9 (u ימינה, v למטה, 0..1 על קווי החוץ); חלק העליון של הדף = החזית (הרחוב)
/* סקיצה 1060 (יהב): גבולות הדירות לפי קירות ההפרדה בתוכנית המקורית */const ZT1=[{i:4,r:[[0,0.4733,0,0.2922],[0,0.3098,0.2922,0.5471]]},{i:0,r:[[0.4733,1,0,0.2922],[0.678,1,0.2922,0.4446]]},{i:1,r:[[0.678,1,0.4446,0.7181]]},{i:2,r:[[0.5361,1,0.7181,1]]},{i:3,r:[[0,0.3098,0.5471,1],[0.3098,0.5361,0.7216,1]]},{i:'L',r:[[0.3098,0.678,0.2922,0.7216]]}];const ZT2=[{i:4,r:[[0,0.4746,0,0.334],[0,0.3213,0.334,0.551]]},{i:0,r:[[0.4746,1,0,0.334],[0.678,1,0.334,0.435]]},{i:1,r:[[0.678,1,0.435,0.705]]},{i:2,r:[[0.478,0.678,0.635,0.705],[0.478,1,0.705,1]]},{i:3,r:[[0,0.3213,0.551,1],[0.3213,0.478,0.635,1]]},{i:'L',r:[[0.3213,0.678,0.334,0.635]]}];let ZT=ZT1;
const CORE=[.367,.614,.285,.709];
const ZG=[{i:'S',r:[[0,1,0,.32]]},{i:'L',r:[[.35,.65,.32,.7]]},{i:0,r:[[0,.35,.32,1]]},{i:1,r:[[.65,1,.32,1]]}];
const ZP=[{i:0,r:[[0,.5,0,.4]]},{i:1,r:[[.5,1,0,.4]]},{i:2,r:[[.5,1,.6,1]]},{i:3,r:[[0,.5,.6,1]]},{i:'L',r:[[.25,.75,.4,.6]]}];
const zonesOf=(b,f)=>{const n=flA(b,f).length;return f==0?ZG:n==5?(b==2?ZT2:ZT1):ZP};
window.FCD=function(MOUNT,CFG){
CFG=CFG||{};const T=window.THREE;const EMB=CFG.embed||null;
const MOB=/iPhone|iPad|Android/i.test(navigator.userAgent)||Math.min(innerWidth,innerHeight)<600;
// ---------- DOM ----------
if(!EMB)MOUNT.innerHTML='<style>'+FCD.css+'</style><div class="fcd"><div class="fcd-st"></div>'+
 '<div class="fcd-top"><div class="fcd-ttl"><b></b><small></small></div><div class="fcd-md"></div></div>'+
 '<div class="fcd-hint">נגיעה בקומה פותחת אותה · גרירה מסובבת · צביטה מקרבת</div>'+
 '<div class="fcd-vw"><button data-v="front" class="on">חזית</button><button data-v="corner">פינה</button><button data-v="street">מהרחוב</button><button data-v="roof">גג</button></div>'+
 '<div class="fcd-sh" role="dialog"><div class="fcd-h"><div><b class="fcd-sT"></b><small class="fcd-sS"></small></div><button class="fcd-x" aria-label="חזרה לבניין">✕</button></div><div class="fcd-sB"></div></div></div>';
const ROOT=EMB?null:MOUNT.querySelector('.fcd'),host=EMB?null:ROOT.querySelector('.fcd-st'),q=s=>ROOT.querySelector(s);
if(!EMB){q('.fcd-ttl b').textContent=CFG.title||'בניין 1';q('.fcd-ttl small').textContent=CFG.sub||'לפי הצילומים והתוכניות · ≈'}

// ---------- מידות ----------
const W=DIM.W,D=DIM.D,GH=DIM.GH,FH=DIM.FH,PIT=W+GAP;
const BNO=CFG.b==2||(!CFG.b&&CFG.ph==9)?2:1,PHB={1:BLDS[1].fl,2:BLDS[2].fl};/* הבניין הראשי במציג; קומת הפנטהאוז: בניין 1 = 17, בניין 2 = 9 */
ZT=BNO==2?ZT2:ZT1;let PH=CFG.ph||PHB[BNO],RF=PH+1,CB=BNO,OX=0,PFX='';
const yF=f=>f<=0?0:GH+(f-1)*FH;
const BX=3.75,BD=2.1,PHX=5.0,PHD=1.4,PG=4.2;let TOP=yF(RF);
const fOf=y=>y<GH-.05?0:y>=TOP-.05?RF:Math.min(PH,Math.floor((y-GH+.05)/FH)+1);

// ---------- רנדרר ----------
let R=null,scene,cam,sun;
if(EMB){scene=new T.Group()}else{
R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(MOB?1.5:2,devicePixelRatio||1));
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
host.appendChild(R.domElement);
scene=new T.Scene();scene.fog=new T.Fog(0xcfd9e2,180,520);
cam=new T.PerspectiveCamera(42,1,.5,1500);
function skyMesh(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new T.Color(0x5f8fc6)},mid:{value:new T.Color(0xb9d0e6)},bot:{value:new T.Color(0xe7e5df)}},
 vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,mid,bot;varying vec3 vp;void main(){float h=vp.y;vec3 c=h>0.?mix(mid,top,pow(clamp(h*1.6,0.,1.),.7)):mix(mid,bot,clamp(-h*4.,0.,1.));gl_FragColor=vec4(c,1.);}'});
 return new T.Mesh(new T.SphereGeometry(900,32,16),m)}
scene.add(skyMesh());
try{const pm=new T.PMREMGenerator(R),es=new T.Scene();es.add(skyMesh());const g=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.MeshBasicMaterial({color:0x8a8780}));g.rotation.x=-Math.PI/2;g.position.y=-5;es.add(g);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
scene.add(new T.HemisphereLight(0xdfe9f5,0x8c8476,.5));
sun=new T.DirectionalLight(0xfff1dc,1.35);const SUN=new T.Vector3(-.55,.78,.62).normalize();
sun.position.copy(SUN).multiplyScalar(140).add(new T.Vector3(0,25,0));sun.target.position.set(0,25,0);
sun.castShadow=true;const SM=MOB?1024:2048;sun.shadow.mapSize.set(SM,SM);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:20,far:320});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun,sun.target);}

// ---------- טקסטורות ----------
function rnd(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
const ANI=EMB?Math.min(8,EMB.ani||4):Math.min(8,R.capabilities.getMaxAnisotropy());
function tex(w,h,fn,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb!==false)t.encoding=T.sRGBEncoding;t.anisotropy=ANI;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const stoneT=tex(512,512,(g,w,h)=>{const r=rnd(7),ch=h/10;g.fillStyle='#cdc6b8';g.fillRect(0,0,w,h);
 for(let row=0;row<10;row++){let x=-r()*120;while(x<w){const L=70+r()*110,v=(r()-.5)*16,wa=r()*6;g.fillStyle=`rgb(${205+v+wa|0},${199+v|0},${187+v-wa|0})`;g.fillRect(x,row*ch,L,ch);
  for(let i=0;i<40;i++){g.fillStyle=`rgba(${r()<.5?'90,85,75':'255,255,250'},${.05+r()*.08})`;g.fillRect(x+r()*L,row*ch+r()*ch,1+r()*2,1+r()*2)}
  g.fillStyle='rgba(150,144,132,.55)';g.fillRect(x,row*ch,1.2,ch);x+=L}g.fillStyle='rgba(150,144,132,.6)';g.fillRect(0,row*ch,w,1.2)}});
/* 1040: ריצוף הרחבה = אבן בהירה במלבנים ארוכים (בז'-אפור, חלק צהבהבות) כמו בצילום; אבן משתלבת אפורה במעבר לגן; אבן קרם לקירות הגן */
const paveT=tex(512,512,(g,w,h)=>{const r=rnd(11),ch=40,cw=96;g.fillStyle='#bdb7aa';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=ch){let x=-r()*cw;while(x<w){const L=cw*(.7+r()*.6),v=(r()-.5)*22,ye=r()<.25?14:0;g.fillStyle=`rgb(${214+v+ye|0},${208+v+ye*.6|0},${196+v-ye|0})`;g.fillRect(x+1.5,y+1.5,L-3,ch-3);x+=L}}});
const kpaveT=tex(512,512,(g,w,h)=>{const r=rnd(17),ch=24,cw=48;g.fillStyle='#55585a';g.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=ch){const off=((y/ch)%2)*cw/2;for(let x=-off;x<w;x+=cw){const v=(r()-.5)*26;g.fillStyle=`rgb(${128+v|0},${130+v|0},${131+v|0})`;g.fillRect(x+1.5,y+1.5,cw-3,ch-3)}}});
const creamT=tex(256,256,(g)=>{const r=rnd(19);g.fillStyle='#ddd3b8';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=((y/32)%2)*48-48;x<256;x+=96){const v=(r()-.5)*14;g.fillStyle=`rgb(${236+v|0},${228+v|0},${206+v|0})`;g.fillRect(x+2,y+2,92,28);for(let i=0;i<30;i++){g.fillStyle='rgba(120,105,80,.12)';g.fillRect(x+2+r()*90,y+2+r()*26,2,2)}}});

const cladT=tex(128,128,(g,w,h)=>{const r=rnd(3);g.fillStyle='#6c6d6a';g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(${r()<.5?'40,40,40':'200,200,200'},.06)`;g.fillRect(r()*w,r()*h,2,2)}g.fillStyle='rgba(40,40,40,.55)';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,2)});
const railT=tex(32,128,(g,w,h)=>{g.fillStyle='#1d1e20';g.fillRect(13,0,6,h);g.fillRect(0,0,w,9);g.fillRect(0,h-6,w,6)});railT.wrapT=T.ClampToEdgeWrapping;
const concT=tex(256,256,(g,w,h)=>{const r=rnd(5);g.fillStyle='#a9a6a0';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=r()<.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${r()*.08})`;g.fillRect(r()*w,r()*h,1.5,1.5)}g.strokeStyle='rgba(80,78,74,.35)';g.lineWidth=1.2;g.strokeRect(0,0,w/2,h);g.strokeRect(w/2,0,w/2,h)});
const plyT=tex(256,256,(g,w,h)=>{const r=rnd(9);g.fillStyle='#b8743a';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=`rgba(${r()<.5?'90,45,15':'230,170,110'},${.08+r()*.1})`;g.fillRect(0,r()*h,w,1+r()*3)}g.fillStyle='rgba(60,30,10,.6)';g.fillRect(0,0,w,2);g.fillRect(0,h/2,w,2);g.fillRect(0,0,2,h)});
const rebarT=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#5a3b26';for(let i=0;i<w;i+=16){g.fillRect(i,0,3,h);g.fillRect(0,i,w,3)}g.fillStyle='rgba(140,90,55,.9)';for(let i=0;i<w;i+=16){g.fillRect(i+1,0,1,h);g.fillRect(0,i+1,w,1)}});
const meshT=tex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#8f969b';g.lineWidth=2;for(let i=0;i<=w;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}});
const latT=tex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#e0ad1c';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);g.beginPath();g.moveTo(2,2);g.lineTo(w-2,h-2);g.stroke()});
const leafT=tex(256,256,(g,w,h)=>{const r=rnd(29);g.clearRect(0,0,w,h);
 for(let i=0;i<420;i++){const a=r()*6.283,d=Math.pow(r(),.7)*w*.44,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d*.92,L=7+r()*6,hu=78+r()*30,sa=22+r()*26,li=26+r()*30;g.save();g.translate(x,y);g.rotate(r()*6.283);
  g.fillStyle=`hsl(${hu},${sa}%,${li}%)`;g.beginPath();g.ellipse(0,0,L,L*.36,0,0,6.283);g.fill();g.fillStyle=`hsla(${hu},${sa}%,${li+18}%,.55)`;g.beginPath();g.ellipse(-L*.15,-L*.08,L*.6,L*.14,0,0,6.283);g.fill();g.restore()}
 g.strokeStyle='rgba(70,58,44,.8)';g.lineWidth=1.4;for(let i=0;i<10;i++){const a=r()*6.283;g.beginPath();g.moveTo(w/2,h/2);g.lineTo(w/2+Math.cos(a)*w*.3,h/2+Math.sin(a)*h*.3);g.stroke()}});
// אבן החומות ההיקפיות — כמו בהדמיית הדירה (apt.html): נדבכים בגוון חם
const wallT=tex(256,256,(g)=>{const r=rnd(13),P=['#d9cfb4','#cfc4a6','#e0d7c0','#c9bf9f','#d4c9a8','#ddd0ad'];g.fillStyle='#d9cfb4';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=((y/32)%2)*32-32;x<256;x+=64){g.fillStyle=P[(r()*6)|0];g.fillRect(x+1.5,y+1.5,61,29);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x+1.5,y+1.5,61,3);g.fillStyle='rgba(80,65,45,.10)';g.fillRect(x+1.5,y+27,61,3.5)}});

// ---------- חומרים ----------
const SM_=(o)=>new T.MeshStandardMaterial(o);
const M={stone:SM_({map:stoneT,roughness:.88}),dark:SM_({color:0x0e0f11,roughness:.55,metalness:.1,envMapIntensity:.25}),alu:SM_({color:0x1b1c1f,roughness:.5,metalness:.2,envMapIntensity:.3}),
 glass:SM_({color:0x34404a,roughness:.55,metalness:0,envMapIntensity:0}) /* 1052 (יהב 3.12): בלי השתקפות שזזה כשמסובבים */,plaster:SM_({color:0xd9d7d1,roughness:.95}),clad:SM_({map:cladT,roughness:.75,metalness:.1}),
 rail:SM_({map:railT,transparent:true,alphaTest:.02,depthWrite:false,side:T.DoubleSide,roughness:.6,metalness:.1}),pave:SM_({map:paveT,roughness:.92}),asph:SM_({color:0x4b4d50,roughness:.95}),
 earth:SM_({color:0x8f8b78,roughness:1}),lstone:SM_({color:0xeee9de,roughness:.8}),soil:SM_({color:0x3b2e25,roughness:1}),trunk:SM_({color:0x4a4037,roughness:1}),
 shop:SM_({color:0x2c3035,roughness:.2,metalness:.6,envMapIntensity:.7}),pump:SM_({color:0xb5b1a7,roughness:.9}),door:SM_({color:0x4a4f52,roughness:.5,metalness:.3}),
 wall:SM_({map:wallT,roughness:1}),cap:SM_({color:0xe6dcc2,roughness:1}),mesh:SM_({map:meshT,transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.5,metalness:.5}),
 conc:SM_({map:concT,roughness:.9}),ply:SM_({map:plyT,roughness:.8}),rebar:SM_({map:rebarT,transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.7,metalness:.3}),
 yel:SM_({color:0xe8b923,roughness:.6}),lat:SM_({map:latT,transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.6}),hole:SM_({color:0x26282a,roughness:1}),
 leaf:SM_({map:leafT,alphaTest:.45,side:T.DoubleSide,vertexColors:true,roughness:.85}),grn:SM_({color:0x2f5a3a,roughness:.9})};
M.roofm=SM_({color:0xa9a69e,roughness:.95});M.kpave=SM_({map:kpaveT,roughness:.95});M.cream=SM_({map:creamT,roughness:.95});M.kgr=SM_({color:0x8b8f88,roughness:1});M.net=SM_({color:0x9c9a22,roughness:.95,side:T.DoubleSide,transparent:true,opacity:.97});M.bol=SM_({color:0x6e7173,roughness:.5,metalness:.3});M.blu=SM_({color:0x2a5fb8,roughness:.5});M.red=SM_({color:0xc23a2a,roughness:.5});M.grn2=SM_({color:0x3f8f4f,roughness:.6});M.lamp=SM_({color:0xfff6dc,emissive:0xfff0c8,emissiveIntensity:.6});
/* גג: מתכת לבנה/אפורה (מעבים, דודים), פח מגולוון (תעלות, צנרת אוורור), אדום (צנרת כיבוי, גלגלון), קולטים */
M.wmet=SM_({color:0xe4e5e3,roughness:.45,metalness:.25});M.gmet=SM_({color:0x9a9fa3,roughness:.4,metalness:.55});M.fire=SM_({color:0xb3261e,roughness:.45,metalness:.2});M.sol=SM_({color:0x1f2e42,roughness:.18,metalness:.45,envMapIntensity:.8});
const UVS={kpave:3.2,cream:3.2,stone:4,pave:3.2,clad:2,rail:1,wall:3.2,conc:2.44,ply:2.44,rebar:1.6,mesh:.4,lat:1.4};
// שלד: קומות גמורות = אבן + בטון, בלי אלומיניום/זכוכית/פח
const SKM={glass:M.hole,alu:M.hole,shop:M.hole,door:M.hole,dark:M.conc,clad:M.conc};
const SKHIDE={rail:1};

// ---------- גאומטריה: איחוד לפי (קומה, חומר) ----------
let BKT=null,BXF=null,FOC=null;const BUF={};
function buf(b,k){if(PFX&&typeof b=='number')b=PFX+b;const o=BUF[b]||(BUF[b]={});return o[k]||(o[k]={p:[],n:[],u:[],c:null})}
function addGeom(k,geo,bk){const g=geo.index?geo.toNonIndexed():geo;const P=g.attributes.position.array,N=g.attributes.normal.array,s=1/(UVS[k]||1);
 let b=bk;if(b==null){if(BKT!=null)b=BKT;else{g.computeBoundingBox();const c=new T.Vector3();g.boundingBox.getCenter(c);b=fOf(c.y)}}
 const B=buf(b,k);for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],ax=Math.abs(N[i]),ay=Math.abs(N[i+1]),az=Math.abs(N[i+2]);B.p.push(x+OX,y,z);B.n.push(N[i],N[i+1],N[i+2]);
  if(ax>=ay&&ax>=az)B.u.push(z*s,y*s);else if(ay>=az)B.u.push(x*s,z*s);else B.u.push(x*s,y*s)}}
// קופסה; בבניין — נחתכת בגבולות הקומות כדי שכל קומה תהיה קבוצה נפרדת (חיתוך / שלד)
function box(k,x0,x1,y0,y1,z0,z1,bk){if(x1<x0)[x0,x1]=[x1,x0];if(y1<y0)[y0,y1]=[y1,y0];if(z1<z0)[z0,z1]=[z1,z0];if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;if(BXF){const r=BXF(k,x0,x1,y0,y1,z0,z1);if(r===null)return;k=r} /* 1069: מסנן לפי שלב הדירה (חתך עם דירה בשלב שלה) */
 if(BKT==null&&bk==null){const cuts=[GH];for(let f=2;f<=RF;f++)cuts.push(yF(f));for(const c of cuts)if(c>y0+.06&&c<y1-.06){box(k,x0,x1,y0,c,z0,z1);box(k,x0,x1,c,y1,z0,z1);return}}
 addGeom(k,new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),bk)}
function railQ(a,b,y0,y1,k,bk){k=k||'rail';const L=Math.hypot(b.x-a.x,b.z-a.z),sc=k=='rail'?.11:(UVS[k]||1),U=L/sc,V=k=='rail'?1:(y1-y0)/sc,nx=(b.z-a.z)/L,nz=-(b.x-a.x)/L;
 const B=buf(bk!=null?bk:BKT!=null?BKT:fOf((y0+y1)/2),k);
 for(const q of [[a.x,y0,a.z,0,0],[b.x,y0,b.z,U,0],[b.x,y1,b.z,U,V],[a.x,y0,a.z,0,0],[b.x,y1,b.z,U,V],[a.x,y1,a.z,0,V]]){B.p.push(q[0]+OX,q[1],q[2]);B.n.push(nx,0,nz);B.u.push(q[3],q[4])}}
const FAC={front:{ua:'x',su:1,base:D/2,sn:1,half:W/2,bal:true},back:{ua:'x',su:-1,base:-D/2,sn:-1,half:W/2,bal:true},right:{ua:'z',su:-1,base:W/2,sn:1,half:D/2},left:{ua:'z',su:1,base:-W/2,sn:-1,half:D/2}};
function fb(F,k,u0,u1,y0,y1,w0,w1){const a=F.su*u0,b=F.su*u1,c=F.base+F.sn*w0,d=F.base+F.sn*w1;if(F.ua=='x')box(k,a,b,y0,y1,c,d);else box(k,c,d,y0,y1,a,b)}
function fpt(F,u,w){const a=F.su*u,c=F.base+F.sn*w;return F.ua=='x'?{x:a,z:c}:{x:c,z:a}}
function frail(F,u0,u1,y,w){railQ(fpt(F,u0,w),fpt(F,u1,w),y,y+1.05)}
let PA=[],PB=[];
function pat(F,u){const uw=F.su*u;let sx,sz;if(F.ua=='x'){sx=Math.sign(uw)||1;sz=F.sn}else{sz=Math.sign(uw)||1;sx=F.sn}return sx*sz<0?PA:PB}
function fieldLen(P,f){let lo=f,hi=f+1;while(lo>1&&!P.includes(lo))lo--;while(hi<RF&&!P.includes(hi))hi++;return hi-lo}
let H=1;const hash=()=>{H=(H*9301+49297)%233280;return H/233280};
/* 1040: ספירת חלונות לכל בניין / צד / קומה — לבדיקה שהחזית באה מהתוכנית ושני הבניינים מאותו מחולל */
const WC={1:{},2:{}};for(const k in FAC)FAC[k].k=k;
function win(F,u,yb,w,h,o){o=o||{};const t=.07,wo=o.wo||0,x0=u-w/2,x1=u+w/2,y1=yb+h;
 {const S=WC[CB][F.k]||(WC[CB][F.k]={}),f=fOf(yb+.3);S[f]=(S[f]||0)+1}
 fb(F,'alu',x0,x1,y1-t,y1,wo-.03,wo+.07);fb(F,'alu',x0,x1,yb,yb+t,wo-.03,wo+.09);fb(F,'alu',x0,x0+t,yb,y1,wo-.03,wo+.07);fb(F,'alu',x1-t,x1,yb,y1,wo-.03,wo+.07);
 if(w>.9)fb(F,'alu',u-.03,u+.03,yb,y1,wo-.02,wo+.04);if(o.tr)fb(F,'alu',x0,x1,yb+h*.62,yb+h*.62+.05,wo-.02,wo+.04);
 fb(F,o.shut?'dark':'glass',x0+t,x1-t,yb+t,y1-t,wo-.04,wo+.04) /* 1052: 4 ס"מ לפני הקיר — בלי פסים מהבהבים (z-fighting) שנראו כמו השתקפות */;fb(F,'lstone',x0-.03,x1+.03,yb-.05,yb,wo-.02,wo+.1)}
function panel(F,u,w,y0,y1){if(y1-y0>.05)fb(F,'dark',u-w/2,u+w/2,y0,y1,-.02,.05)}
const COL={A:{w:2.0,s:.9,h:1.55},B:{w:1.2,s:1.0,h:1.45},C:{w:.65,s:1.35,h:.65}};
function column(F,u,type,f0,f1){const c=COL[type];for(let f=f0;f<=f1;f++){const P=pat(F,u),y=yF(f),shut=type=='B'&&hash()<.22;win(F,u,y+c.s,c.w,c.h,{tr:type=='A',shut});if(type=='C')continue;
 const nxt=f+1,strip=type=='B'||fieldLen(P,f)>=3;if(strip&&!P.includes(nxt)&&f<f1)panel(F,u,c.w+.1,y+c.s+c.h,yF(nxt)+c.s);if(type=='B'&&P.includes(f))panel(F,u,c.w+.1,y+.35,y+c.s);if(type=='B'&&P.includes(nxt))panel(F,u,c.w+.1,y+c.s+c.h,yF(nxt)-.15)}}
function bands(F,u0,u1){for(const f of pat(F,(u0+u1)/2)){if(f==1)continue;const y=yF(f);fb(F,'dark',u0,u1,y-.3,y+.45,-.02,.08)}}
function shop(F,u,w,lobby){const y1=lobby?3.9:3.55;fb(F,'dark',u-w/2-.28,u+w/2+.28,y1,y1+.7,-.02,.35);fb(F,'dark',u-w/2-.28,u-w/2,0,y1,-.02,.35);fb(F,'dark',u+w/2,u+w/2+.28,0,y1,-.02,.35);
 fb(F,'shop',u-w/2,u+w/2,.05,y1,-.02,.03);const n=Math.max(2,Math.round(w/1.2));for(let i=1;i<n;i++){const x=u-w/2+i*w/n;fb(F,'alu',x-.03,x+.03,.05,y1,0,.07)}fb(F,'alu',u-w/2,u+w/2,2.6,2.66,0,.07);
 if(lobby){fb(F,'dark',u-3.2,u+3.2,y1+.7,y1+.95,-.02,2.4);const s=BKT;BKT='site';fb(F,'lstone',u-3,u+3,0,.12,0,2.2);BKT=s}}
const cyl=(k,r,h,x,y,z,ax,seg)=>{const g=new T.CylinderGeometry(r,r,h,seg||12);if(ax=='x')g.rotateZ(Math.PI/2);else if(ax=='z')g.rotateX(Math.PI/2);addGeom(k,g.translate(x,y,z))};

// ---------- הבניין (אותו מחולל לשני הבניינים) ----------
/* 1043 (יהב 2.12, סימון על צילום): בניין 2 — אין יותר מרפסות פינה (הפינה סגורה כמו הפינה השנייה).
   במקומן: מרפסות שקועות בצד (-x), במקום עמודת החלונות A+C שליד הפינה: שקועות בקיר, מעקה ברזל שחור בין קיר לקיר, ויטרינה בקיר האחורי. */
const LG={z0:.85,z1:4.3,d:1.6};
function setB(b,ox,pfx){CB=b;PH=PHB[b];RF=PH+1;TOP=yF(RF);OX=ox;PFX=pfx;H=1;
 PA=[1,4,5,8,11,12,15].filter(f=>f<PH).concat([PH,RF]);PB=[1,3,6,7,10,13,14,16].filter(f=>f<PH).concat([PH,RF])}
function buildB(){const lg=CB==2,lx0=-W/2,lx1=-W/2+LG.d;
const inCnr=(F,u)=>lg&&F.k=='left'&&F.su*u>LG.z0-.05&&F.su*u<LG.z1+.05;
box('stone',-W/2,W/2,0,GH,-D/2,D/2);
if(lg){box('stone',-W/2,-BX,GH,yF(PH),-D/2,LG.z0);box('stone',-W/2,-BX,GH,yF(PH),LG.z1,D/2);box('stone',lx1,-BX,GH,yF(PH),LG.z0,LG.z1)}else box('stone',-W/2,-BX,GH,yF(PH),-D/2,D/2);
box('stone',BX,W/2,GH,yF(PH),-D/2,D/2);
box('stone',-W/2,-PHX,yF(PH),TOP,-D/2,D/2);box('stone',PHX,W/2,yF(PH),TOP,-D/2,D/2);
box('stone',-BX,BX,GH,yF(PH),-D/2+BD,D/2-BD);
box('clad',-PHX,PHX,yF(PH),TOP,-D/2+PHD,D/2-PHD);
box('plaster',-PHX,PHX,yF(PH),yF(PH)+.02,-D/2,D/2);
box('dark',-W/2-.1,W/2+.1,GH-.4,GH-.06,-D/2-.1,D/2+.1,0);box('dark',-W/2-.1,W/2+.1,GH+.06,GH+.35,-D/2-.1,D/2+.1,1);
box('dark',-W/2-.08,W/2+.08,TOP-.15,TOP-.06,-D/2-.08,D/2+.08,PH);box('dark',-W/2-.08,W/2+.08,TOP+.06,TOP+.35,-D/2-.08,D/2+.08,RF);
const P=FACP;
for(const key in FAC){const F=FAC[key],h=F.half;
 if(F.bal){
  for(const s of [-1,1]){bands(F,s<0?-h-.08:BX,s<0?-BX:h+.08);for(const c of P.bal.cols)if(!inCnr(F,s*c.u))column(F,s*c.u,c.t,1,PH+c.to);for(const u of P.bal.phSmall)win(F,s*u,yF(PH)+1.35,.65,.65)}
  fb(F,'dark',-.3,.3,GH,yF(PH),-.35,.1);fb(F,'stone',-.15,.15,GH,yF(PH),-BD,-.35);
  for(const s of [-1,1]){const u0=s<0?-BX:.24,u1=s<0?-.24:BX;
   for(let f=1;f<=PH-1;f++){const ys=yF(f);
    if(f>1)fb(F,'plaster',u0,u1,ys,ys+.02,-BD,0);
    /* 939 (יהב): פס המרפסת בדיוק בגובה הקורה של החזית (y-0.30 עד y+0.45) — קו אחד רציף */fb(F,'dark',u0-(s<0?.08:0),u1+(s>0?.08:0),f>1?ys-.3:ys+.04,ys+.45,-.04,.18);
    frail(F,u0+.05,u1-.05,ys+.45,.07);win(F,(u0+u1)/2-s*.3,ys+.04,2.1,2.3,{wo:-BD});fb(F,'plaster',u0,u1,ys+FH-.22,ys+FH-.04,-BD,0)}}
  for(const u of P.bal.phWin)win(F,u,yF(PH)+.05,2.2,2.5,{wo:-PHD});
  fb(F,'dark',-PHX,PHX,yF(PH)-.3,yF(PH)+.45,-.04,.18);frail(F,-PHX,PHX,yF(PH)+.45,.07);
  if(key=='front'){shop(F,0,3.6,true);for(const u of P.bal.gnd)shop(F,u,3.0)}else for(const u of P.bal.gnd)win(F,u,1.0,1.6,1.9,{tr:true})
 }else{
  for(const s of [-1,1]){bands(F,s<0?-h-.08:0,s<0?0:h+.08);for(const c of P.side.cols)if(c.t!='C'&&!inCnr(F,s*c.u))column(F,s*c.u,c.t,1,PH+c.to)}
  fb(F,'dark',-.35,.35,GH+.35,TOP-.15,-.02,.06);for(const c of P.side.cols)if(c.t=='C')for(const s of [-1,1])if(!inCnr(F,s*c.u))column(F,s*c.u,'C',1,PH+c.to);
  if(key=='right')for(const u of P.side.shops)shop(F,u,3.0)}}
// מרפסות שקועות (בניין 2, צד -x): רצפה/תקרה בהירות, פס פח כהה בכל קומה בקו החזית, מעקה ברזל בין קיר לקיר, ויטרינה בקיר האחורי
if(lg){const Fl=FAC.left,zm=(LG.z0+LG.z1)/2;
 for(let f=1;f<=PH-1;f++){const ys=yF(f);
  if(f>1)box('plaster',lx0,lx1,ys,ys+.02,LG.z0,LG.z1);box('plaster',lx0,lx1,ys+FH-.22,ys+FH-.04,LG.z0,LG.z1);
  box('dark',lx0-.18,lx0+.04,f>1?ys-.3:ys+.04,ys+.45,LG.z0-.08,LG.z1+.08);
  railQ({x:lx0+.07,z:LG.z0+.02},{x:lx0+.07,z:LG.z1-.02},ys+.45,ys+1.5);
  win(Fl,zm,ys+.04,LG.z1-LG.z0-.5,2.3,{wo:-LG.d})}   /* ויטרינה לכל רוחב המרפסת, כמו המרפסת הצדדית של 104/109 (יהב) */
 /* קומת הפנטהאוז: בלי מרפסת שקועה — החלונות של העמודה נשארים */
 for(const c of FACP.side.cols)if(c.u>LG.z0&&c.u<LG.z1){const t=COL[c.t];win(Fl,c.u,yF(PH)+t.s,t.w,t.h,{tr:c.t=='A'});if(c.t=='A')panel(Fl,c.u,t.w+.1,yF(PH)+.35,yF(PH)+t.s)}}
// גג: מסגרת בטון (פרגולה), חדר מכונות עם דלת, מערכות הגג לאורך ההיקף הפנימי
BKT=RF;box('roofm',-W/2+.05,W/2-.05,TOP+.35,TOP+.37,-D/2+.05,D/2-.05);
{const t=.9,y0=TOP+.35,y1=TOP+PG;
 for(const s of [-1,1]){box('clad',-W/2,W/2,y1-t,y1,s*D/2-(s>0?t:0),s*D/2+(s<0?t:0));box('clad',s*W/2-(s>0?t:0),s*W/2+(s<0?t:0),y1-t,y1,-D/2,D/2);
  box('clad',-W/2,W/2,y0,y0+.9,s*D/2-(s>0?t:0),s*D/2+(s<0?t:0));box('clad',s*W/2-(s>0?t:0),s*W/2+(s<0?t:0),y0,y0+.9,-D/2,D/2)}
 const tp=t*1.3;for(const [x,z] of [[-W/2,-D/2],[W/2,-D/2],[-W/2,D/2],[W/2,D/2],[-PHX,-D/2],[PHX,-D/2],[-PHX,D/2],[PHX,D/2],[-W/2,-5],[-W/2,5],[W/2,-5],[W/2,5]]){const x0=Math.max(-W/2,Math.min(W/2-tp,x-tp/2)),z0=Math.max(-D/2,Math.min(D/2-tp,z-tp/2));box('clad',x0,x0+tp,y0,y1,z0,z0+tp)}
 for(let x=-PHX+.4;x<=PHX-.3;x+=.9)for(const s of [-1,1])box('clad',x-.1,x+.1,y1-.45,y1-.05,s>0?D/2-PHD:-D/2,s>0?D/2:-D/2+PHD);
 for(const s of [-1,1]){railQ({x:-W/2+.9,z:s*(D/2-.9)},{x:W/2-.9,z:s*(D/2-.9)},TOP+.35,TOP+1.4);railQ({x:s*(W/2-.9),z:-D/2+.9},{x:s*(W/2-.9),z:D/2-.9},TOP+.35,TOP+1.4)}
 const x0=-4.6,x1=4.6,z0=-6.2,z1=1.6,ya=TOP+.37,yb=TOP+3.7;
 box('pump',x0,x1,ya,yb,z0,z1);box('dark',x0-.1,x1+.1,yb,yb+.25,z0-.1,z1+.1);box('alu',-.68,.68,ya,ya+2.32,z1,z1+.06);box('door',-.56,.56,ya,ya+2.2,z1,z1+.09);
 box('alu',.3,.46,ya+1.02,ya+1.07,z1+.09,z1+.15);box('lstone',-1.1,1.1,ya-.05,ya+.12,z1,z1+.9);
 for(const s of [-1,1])for(let i=0;i<6;i++){const yy=ya+1.9+i*.17;box('dark',s>0?x1:x0-.06,s>0?x1+.06:x0,yy,yy+.08,-3.6,-1.4)}
 for(const zz of [-4.8,-4.2])addGeom('door',new T.CylinderGeometry(.12,.12,4.2,10).rotateZ(Math.PI/2).translate(x1+2.1,ya+.5,zz));
 /* 1040 (יהב): מערכות הגג — אין תוכנית גג, מסודרות לאורך ההיקף הפנימי (≈) */
 const ix=W/2-.9,iz=D/2-.9;
 // צנרת כיבוי אש אדומה לאורך המעקה + תמיכות
 for(const s of [-1,1]){cyl('fire',.055,2*ix-.5,0,ya+.55,s*(iz-.3),'x');cyl('fire',.055,2*iz-.5,s*(ix-.3),ya+.55,0,'z')}
 for(let x=-ix+1;x<ix;x+=2.5)for(const s of [-1,1])box('gmet',x-.03,x+.03,ya,ya+.55,s*(iz-.3)-.03,s*(iz-.3)+.03);
 for(let z=-iz+1;z<iz;z+=2.5)for(const s of [-1,1])box('gmet',s*(ix-.3)-.03,s*(ix-.3)+.03,ya,ya+.55,z-.03,z+.03);
 // ארון גלגלון כיבוי אש על קיר חדר המכונות, ליד הדלת
 box('fire',-2.3,-1.4,ya+.55,ya+1.6,z1,z1+.28);box('glass',-2.22,-1.48,ya+.65,ya+1.5,z1+.28,z1+.3);cyl('fire',.06,ya+.55-TOP,-1.85,(ya+.55+TOP)/2,z1+.1);
 // מעבים בשורות: לאורך הקיר האחורי ולאורך שני הצדדים, על פסי פח
 const ac=(x,z,rot)=>{const a=rot?.38:.9,b=rot?.9:.38;box('gmet',x-a/2-.05,x+a/2+.05,ya,ya+.12,z-b/2-.05,z+b/2+.05);box('wmet',x-a/2,x+a/2,ya+.12,ya+.82,z-b/2,z+b/2);
  if(rot)cyl('dark',.26,.03,x+(rot>0?a/2:-a/2),ya+.47,z,'x',16);else cyl('dark',.26,.03,x,ya+.47,z+b/2,'z',16)};
 for(let x=-ix+1.4;x<=ix-1.4;x+=1.15)ac(x,-iz+.95,0);
 for(let z=-iz+2.4;z<=-.8;z+=1.15){ac(-ix+.95,z,1);ac(ix-.95,z,-1)}
 // תעלת כבלים מגולוונת מחדר המכונות אל המעבים
 box('gmet',x1,ix-1.6,ya+.4,ya+.48,-2.6,-2.3);box('gmet',-ix+1.6,x0,ya+.4,ya+.48,-2.6,-2.3);box('gmet',-ix+1,ix-1,ya+.4,ya+.48,-iz+1.75,-iz+2.05);
 for(const x of [-ix+1.6,ix-1.6])box('gmet',x-.15,x+.15,ya+.4,ya+.48,-iz+1.75,-2.3);
 for(let x=-ix+2;x<ix-1;x+=3)box('gmet',x-.03,x+.03,ya,ya+.4,-iz+1.87,-iz+1.93);
 // קולטי שמש + דודים (פונים דרומה = -z), בחצי הקדמי של הגג
 for(const zr of [4.6,8.2])for(let x=-9.6;x<=9.7;x+=2.4){const g=new T.BoxGeometry(1.0,.06,2.0);g.rotateX(-.7);addGeom('sol',g.translate(x,ya+.85,zr));
  box('gmet',x-.48,x-.42,ya,ya+1.55,zr+.6,zr+.66);box('gmet',x+.42,x+.48,ya,ya+1.55,zr+.6,zr+.66);box('gmet',x-.48,x+.48,ya,ya+.06,zr-.8,zr+.7);
  cyl('wmet',.28,1.25,x,ya+1.75,zr+.75,'x',14)}
 // צינורות אוורור עם כובע
 for(const [x,z] of [[-9.2,.8],[9.2,.8],[7.6,-3.2],[-2.6,-7.4],[2.6,-7.4]]){cyl('gmet',.075,1.1,x,ya+.55,z);cyl('gmet',.14,.06,x,ya+1.13,z)}
 if(CB==1){/* חדר משאבות: שני מכלי מים ליד החדר */for(const z of [-4.9,-2.6])cyl('wmet',.95,2.4,-6.9,ya+1.2,z,null,20)}
 else{/* בניין 2: חדר גנרטור — ארובת פליטה */cyl('gmet',.14,4.0,x1+.5,ya+2.0,-5.2);box('gmet',x1,x1+.6,ya+2.9,ya+3.05,-5.3,-5.1)}}
BKT=null}

// ---------- פיתוח (סקיצה): רחבה באבן בהירה, אדניות, עמודי תאורה, מדרגות + מעקה, גן ילדים בין הבניינים ----------
const SUR=!EMB,ES=(EMB&&EMB.site)||{},XS=ES.xs||55,ZB=ES.zb||-40,SITE_F=D/2+16;
const LEAF={p:[],n:[],u:[],c:[]},UP=new T.Vector3(0,1,0);
function limb(x0,y0,z0,x1,y1,z1,r0,r1){const a=new T.Vector3(x0,y0,z0),b=new T.Vector3(x1,y1,z1),d=b.clone().sub(a),L=d.length();const g=new T.CylinderGeometry(r1,r0,L,6,1);
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(UP,d.normalize())));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);addGeom('trunk',g)}
function treeAt(x,y,z,s){const r=rnd(Math.abs(x*131+z*71|0)+5),th=(2.0+r()*.5)*s,lx=(r()-.5)*.5*s,lz=(r()-.5)*.5*s,mx=x+lx*.4,mz=z+lz*.4,tx=x+lx,tz=z+lz,ty=y+th;
 limb(x,y,z,mx,y+th*.55,mz,.2*s,.15*s);limb(mx,y+th*.55,mz,tx,ty,tz,.15*s,.11*s);
 const C=new T.Vector3(tx,ty+1.25*s,tz),RX=(1.7+r()*.5)*s,RY=(1.25+r()*.3)*s,RZ=(1.6+r()*.5)*s,nb=5+(r()*3|0);
 for(let i=0;i<nb;i++){const a=i/nb*6.283+r()*.6,l=(.9+r()*.7)*s,ex=tx+Math.cos(a)*l,ez=tz+Math.sin(a)*l,ey=ty+(.6+r()*.8)*s;limb(tx,ty-.1*s,tz,ex,ey,ez,.09*s,.04*s);if(r()<.7)limb(ex,ey,ez,ex+Math.cos(a+1)*.5*s,ey+.4*s,ez+Math.sin(a+1)*.5*s,.04*s,.02*s)}
 for(let i=0;i<54;i++){let px,py,pz;do{px=r()*2-1;py=r()*2-1;pz=r()*2-1}while(px*px+py*py+pz*pz>1);const k=.55+.45*r(),P=new T.Vector3(C.x+px*RX*k,C.y+py*RY*k,C.z+pz*RZ*k),qq=(.75+r()*.55)*s,N=new T.Vector3(px,py*1.2+.35,pz).normalize(),sh=.78+.3*r()+.12*py,tint=[sh*(.92+r()*.1),sh,sh*(.82+r()*.12)];
  for(let j=0;j<2;j++){const ang=r()*3.14+j*1.57,tilt=(r()-.5)*.9,A=new T.Vector3(Math.cos(ang),0,Math.sin(ang)).multiplyScalar(qq/2),B=new T.Vector3(-Math.sin(ang)*tilt,1,Math.cos(ang)*tilt).normalize().multiplyScalar(qq/2),fl=r()<.5;
   for(const [ua,ub,uu,vv] of [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]]){LEAF.p.push(P.x+A.x*ua+B.x*ub+OX,P.y+A.y*ua+B.y*ub,P.z+A.z*ua+B.z*ub);LEAF.n.push(N.x,N.y,N.z);LEAF.u.push(fl?1-uu:uu,vv);LEAF.c.push(...tint)}}}}
function planter(x,z){box('lstone',x-1.7,x+1.7,0,.45,z-1.7,z+1.7);box('lstone',x-1.2,x+1.2,.45,.95,z-1.2,z+1.2);box('soil',x-1.05,x+1.05,.95,.97,z-1.05,z+1.05);treeAt(x,.95,z,1)}
function buildSite(){const b1=-PIT/2,b2=PIT/2;BKT='site';
box('pave',-XS,XS,-.1,0,ZB,SITE_F);box('lstone',-XS,XS,-.1,.14,SITE_F,SITE_F+.3);
if(SUR){box('earth',-300,300,-.4,-.12,-300,300);box('asph',-300,300,-.2,-.02,SITE_F+.3,SITE_F+10);box('kpave',-300,300,-.1,.14,SITE_F+10,SITE_F+13);
 for(let x=-60;x<60;x+=6)box('lstone',x,x+3,-.01,0,SITE_F+4.9,SITE_F+5.1);
 // חומות אבן היקפיות (כמו בהדמיית הדירה): גבוהה מאחור, חומות צד מדורגות שיורדות לכיוון הכביש, מעקה על הראש, אדמה מאחור
 const HW=4*FH;box('wall',-XS-1,XS+1,0,HW,ZB-1.2,ZB);box('cap',-XS-1.2,XS+1.2,HW,HW+.35,ZB-1.4,ZB+.1);
 for(let x=-XS+3;x<XS;x+=7)box('wall',x-.55,x+.55,0,HW,ZB,ZB+.6);
 for(const s of [-1,1]){const L=SITE_F-ZB,n=4;for(let i=0;i<n;i++){const h=HW-(HW-3)*i/(n-1),z0=ZB+i*L/n,z1=z0+L/n;box('wall',s*XS,s*(XS+1),0,h,z0,z1);box('cap',s*(XS-.1),s*(XS+1.15),h,h+.3,z0,z1)}}
 for(let x=-XS;x<=XS;x+=1.5)box('dark',x-.025,x+.025,HW+.35,HW+1.4,ZB-.6,ZB-.55);box('dark',-XS,XS,HW+1.35,HW+1.42,ZB-.62,ZB-.53);
 box('earth',-300,300,0,HW-.05,ZB-60,ZB-1.2)}
/* אדניות מרובעות מוגבהות עם עץ מול החנויות. בניין 1 (יהב 30.11, צילומי plaza-planters / plaza-shops): לא בשורה אחת — שתיים קדימה ושתיים אחורה, לסירוגין */
for(const [dx,dz] of [[-9,4.6],[-3.2,10.6],[3.2,10.6],[9,4.6]])planter(b1+dx,D/2+dz);
for(const dx of [-8,0,8])planter(b2+dx,D/2+6.5);
const ox=PIT/2+W/2+3.5;for(const x of [-ox,ox])planter(x,D/2+3);
for(const [x,z] of [[-(XS-9),-8],[XS-9,-12],[-30,-D/2-8],[30,-D/2-8]])treeAt(x,0,z,1.4);
// עמודי תאורה שחורים לאורך הרחבה
for(const x of [-34,-26,-12,12,26,34]){box('dark',x-.07,x+.07,0,4.6,SITE_F-2.07,SITE_F-1.93);box('dark',x-.16,x+.16,4.6,4.85,SITE_F-2.16,SITE_F-1.84);box('lamp',x-.12,x+.12,4.52,4.6,SITE_F-2.12,SITE_F-1.88)}
// בקצה הרחבה (צד בניין 1): מפלס מוגבה עם קיר אבן, מדרגות אבן ומעקה ברזל שחור
{const x0=-XS,x1=Math.max(-40,-XS+9),z0=-4,z1=SITE_F-3,hh=1.05;box('lstone',x0,x1,0,hh,z0,z1);box('cap',x1-.1,x1+.2,hh,hh+.08,z0,z1);
 for(let i=0;i<6;i++){const t=(i+1)*hh/6;box('lstone',x1,x1+2.4-i*.4,0,t,6,11)}
 railQ({x:x1+.05,z:z0},{x:x1+.05,z:6},hh,hh+1.05);railQ({x:x1+.05,z:11},{x:x1+.05,z:z1},hh,hh+1.05);
 for(const zz of [6,11])railQ({x:x1+2.4,z:zz},{x:x1,z:zz},.35,hh+1.05);
 box('pave',x0,x1,hh,hh+.02,z0,z1);const px=(x0+x1)/2-.5;planter(px,4);planter(px,16)}
// בין הבניינים (≈13.5 מ'): אבנים משתלבות אפורות + 2 עמודונים, ומאחור גן ילדים
{const gx0=b1+W/2,gx1=b2-W/2;box('kpave',gx0,gx1,.0,.035,-D/2,D/2+2);
 for(const x of [-1.6,1.6]){addGeom('bol',new T.CylinderGeometry(.11,.11,.9,14).translate(x,.45,3.5));addGeom('lstone',new T.CylinderGeometry(.115,.115,.08,14).translate(x,.74,3.5))}
 const zf=-2.2,zb=-D/2;
 // קירות אבן קרם נמוכים + גדר מוטות כהה + שערים
 box('cream',gx0,gx0+3.2,0,2.3,zf-.35,zf);box('cream',gx0+4.6,gx0+5.4,0,2.3,zf-.35,zf);box('cream',gx0+5.4,gx1-3.2,0,.75,zf-.35,zf);
 railQ({x:gx0+5.4,z:zf-.17},{x:gx1-3.2,z:zf-.17},.75,2.25);box('door',gx0+5.4,gx1-3.2,2.2,2.26,zf-.2,zf-.14);
 railQ({x:gx0+3.2,z:zf-.17},{x:gx0+4.6,z:zf-.17},.05,2.25);box('door',gx0+3.2,gx0+4.6,2.2,2.26,zf-.2,zf-.14);
 railQ({x:gx1-3.2,z:zf-.17},{x:gx1,z:zf-.17},.05,2.25);box('door',gx1-3.2,gx1,2.2,2.26,zf-.2,zf-.14);
 for(const x of [gx0+3.2,gx0+4.6,gx1-3.2,gx1-.05])box('door',x-.05,x+.05,0,2.3,zf-.22,zf-.12);
 box('kgr',gx0,gx1,0,.04,zb,zf-.35);
 // רשת צל צהובה-ירוקה מתוחה מעל
 {const y0=5.4,g=new T.PlaneGeometry(gx1-gx0+.4,zf-zb+2.2,8,8);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/((gx1-gx0)/2),v=P.getZ(i)/((zf-zb+2)/2);P.setY(i,-.55*(1-u*u)*(1-v*v))}g.translate((gx0+gx1)/2,y0,(zf+zb)/2-.6);addGeom('net',g);
  for(const [x,z] of [[gx0+.2,zf+.6],[gx1-.2,zf+.6]])box('dark',x-.06,x+.06,0,5.5,z-.06,z+.06)}
 // מתקן משחק: מגדל כחול + משטח צהוב + מגלשה
 {const px=0,pz=-7;for(const [dx,dz] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])box('blu',px+dx-.06,px+dx+.06,0,2.6,pz+dz-.06,pz+dz+.06);
  box('yel',px-.85,px+.85,1.2,1.3,pz-.85,pz+.85);box('red',px-.95,px+.95,2.6,2.75,pz-.95,pz+.95);box('blu',px-.85,px+.85,1.3,1.9,pz+.8,pz+.86);
  const s=new T.BoxGeometry(.7,.06,3.2);s.rotateX(-.42);s.translate(px+.2,.65,pz+2.2);addGeom('yel',s);box('grn2',px-3.2,px-2.2,0,.5,pz-1,pz+1)}}
BKT=null;
// גדר אתר (בזמן בנייה, רק במציג): פנלי רשת על רגלי בטון לאורך הרחוב והצדדים, שער פתוח מול הכניסה של הבניין הראשי
if(SUR){BKT='fence';const z=SITE_F-1.2,gx=BNO==1?b1:b2,pan=(a,b)=>{railQ(a,b,.25,2.25,'mesh');const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(L/3.5));for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,zz=a.z+(b.z-a.z)*i/n;box('door',x-.03,x+.03,.2,2.3,zz-.03,zz+.03);box('conc',x-.35,x+.35,0,.22,zz-.18,zz+.18)}};
 pan({x:-XS+1,z},{x:gx-4,z});pan({x:gx+4,z},{x:XS-1,z});for(const s of [-1,1])pan({x:s*(XS-1),z},{x:s*(XS-1),z:ZB+2});
 box('grn',-XS+1,gx-4,.25,2.25,z-.02,z+.02);box('grn',gx+4,XS-1,.25,2.25,z-.02,z+.02);BKT=null}}
/* בנייה: במציג — הבניין הראשי במרכז (קבוצות לפי קומה, חיתוך ושלד), השכן סטטי לידו; בהטמעה (apt.html) — שני הבניינים סביב מרכז הרחבה */
{const sh=EMB?0:(BNO==1?PIT/2:-PIT/2),ob=BNO==1?2:1;
 if(EMB){setB(1,-PIT/2,'a');buildB();setB(2,PIT/2,'b');buildB()}
 else{setB(ob,(ob==1?-PIT/2:PIT/2)+sh,'n');buildB();setB(BNO,0,'');buildB()}
 OX=sh;PFX='';buildSite();setB(BNO,0,'');if(CFG.ph)PH=CFG.ph,RF=PH+1,TOP=yF(RF)}

// ---------- רשתות לקבוצות ----------
const FG=[],SITE=new T.Group(),FEN=new T.Group(),BLD=new T.Group(),MESHES=[];scene.add(BLD,SITE,FEN);
for(let f=0;f<=RF;f++){const g=new T.Group();g.userData.f=f;FG.push(g);BLD.add(g)}
function mkMesh(k,b){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));
 const m=new T.Mesh(g,M[k]);m.userData.k=k;m.castShadow=!['pave','earth','asph','glass','shop','mesh'].includes(k);m.receiveShadow=true;
 if(k=='rail'||k=='mesh'||k=='rebar'||k=='lat')m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:M[k].map,alphaTest:.5});return m}
/* קבוצות לפי קומה גם לבניין השני / לשני הבניינים בהטמעה (n = השכן במציג, a/b = בניין 1/2 בהטמעה) */
const BG={};const bgOf=(p,f)=>{const A=BG[p]||(BG[p]=[]);if(!A[f]){const g=new T.Group();g.userData.f=f;g.userData.b=p;A[f]=g;scene.add(g)}return A[f]};
for(const bk in BUF)for(const k in BUF[bk]){const m=mkMesh(k,BUF[bk][k]);if(bk=='site')SITE.add(m);else if(bk=='fence')FEN.add(m);else if(/^[a-z]\d+$/.test(bk))bgOf(bk[0],+bk.slice(1)).add(m);else{FG[+bk].add(m);MESHES.push(m)}}
for(const k in BUF)delete BUF[k];
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(LEAF.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(LEAF.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(LEAF.u,2));g.setAttribute('color',new T.Float32BufferAttribute(LEAF.c,3));
 const m=new T.Mesh(g,M.leaf);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafT,alphaTest:.45});SITE.add(m)}
if(EMB){scene.remove(BLD,FEN);const fl=p=>{const A=BG[p]||[];for(let f=0;f<A.length;f++)if(!A[f])bgOf(p,f);return A};
 return{group:scene,bld:{1:fl('a'),2:fl('b')},site:SITE,mats:M,
  info:{W,D,GH,FH,PIT,GAP,ph:{1:PHB[1],2:PHB[2]},cx:{1:-PIT/2,2:PIT/2},top:{1:yF(PHB[1]+1)+PG,2:yF(PHB[2]+1)+PG},yF,wc:WC,site:{xs:XS,zb:ZB,front:SITE_F}},
  dispose(){scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});for(const k in M){const m=M[k];if(m.map)m.map.dispose();m.dispose()}}}}
// חומרים שקופים לקומות שמעל החיתוך
const GH_={};function ghost(k){if(!GH_[k]){const m=M[k].clone();m.transparent=true;m.depthWrite=false;GH_[k]=m}return GH_[k]}
// קבוצה זמנית: שלד בעבודה / קומה פתוחה — נבנית מחדש מהנתונים
function flush(group){for(const bk in BUF){for(const k in BUF[bk]){const m=mkMesh(k,BUF[bk][k]);group.add(m)}delete BUF[bk]}}
function clear(g){for(let i=g.children.length-1;i>=0;i--){const c=g.children[i];g.remove(c);c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.userData.own)o.material.dispose()})}}

// ---------- נתונים ----------
let DATA=CFG.data||{fl:{}},MODE='fin',SK=null;
const has=(o,re)=>Object.keys(o||{}).some(k=>re.test(k)&&o[k]);
function skInfo(){const sk=DATA.sk;if(!sk||!sk.fl)return null;const fl=sk.fl;let any=0,cur=-1;
 for(let f=0;f<=PH;f++){const els=fl[f]||[];if(els.some(e=>Object.keys(e.s||{}).some(k=>e.s[k])))any=1}
 if(!any)return null;
 for(let f=0;f<=PH;f++){const els=fl[f]||[],S=sk.S||[];const done=els.length&&els.every(e=>S.every(x=>(e.s||{})[x]));if(!done){cur=f;break}}
 return cur<0?null:{cur,S:sk.S||[],fl}}
// שלב של אלמנט שלד: 0 כלום · 1 תבנית · 2 ברזל · 3 יצוק (עם תבנית) · 4 יצוק בלי תבנית; stone = סידור אבן (ברנוביץ')
function elSt(e){const s=e.s||{};const c=has(s,/יציק/),x=has(s,/פירוק/);return{lv:x?4:c?3:has(s,/ברזל/)?2:has(s,/תבנית/)?1:0,stone:has(s,/אבן/),nx:(SK&&SK.S.find(k=>!s[k]))||''}}

// ---------- שלד בעבודה ----------
const SKG=new T.Group();scene.add(SKG);
function sideOf(n){return /צפון/.test(n)?'back':/דרום/.test(n)?'front':/מזרח/.test(n)?'right':/מערב/.test(n)?'left':''}
function skSlab(y,st){BKT='tmp';const t=.25;
 if(st.lv>=1&&st.lv<4){box('ply',-W/2,W/2,y-t-.04,y-t,-D/2,D/2);for(let x=-W/2+1;x<W/2;x+=2.4)for(let z=-D/2+1;z<D/2;z+=2.4)box('door',x-.04,x+.04,y-FH,y-t-.04,z-.04,z+.04)}
 if(st.lv==1)for(const s of [-1,1]){box('ply',-W/2,W/2,y-t,y+.05,s*D/2-(s>0?.03:0),s*D/2+(s<0?.03:0));box('ply',s*W/2-(s>0?.03:0),s*W/2+(s<0?.03:0),y-t,y+.05,-D/2,D/2)}
 if(st.lv==2){const B=buf('tmp','rebar');for(const yy of [y-t+.06,y-.05])for(const q of [[-W/2,yy,-D/2,-W/2/1.6,-D/2/1.6],[W/2,yy,-D/2,W/2/1.6,-D/2/1.6],[W/2,yy,D/2,W/2/1.6,D/2/1.6],[-W/2,yy,-D/2,-W/2/1.6,-D/2/1.6],[W/2,yy,D/2,W/2/1.6,D/2/1.6],[-W/2,yy,D/2,-W/2/1.6,D/2/1.6]]){B.p.push(q[0],q[1],q[2]);B.n.push(0,1,0);B.u.push(q[3],q[4])}
  for(const s of [-1,1]){box('ply',-W/2,W/2,y-t,y+.05,s*D/2-(s>0?.03:0),s*D/2+(s<0?.03:0));box('ply',s*W/2-(s>0?.03:0),s*W/2+(s<0?.03:0),y-t,y+.05,-D/2,D/2)}}
 if(st.lv>=3)box('conc',-W/2,W/2,y-t,y,-D/2,D/2);BKT=null}
function skWall(side,y0,st){BKT='tmp';const F=FAC[side],h=F.half,t=.3,y1=y0+FH-.25;
 if(st.lv>=3){fb(F,st.stone?'stone':'conc',-h,h,y0,y1,-t,0);if(F.bal)fb(F,'hole',-BX+.3,BX-.3,y0+.1,y1-.1,-t-.01,.01)}
 if(st.lv==2||(st.lv==1&&st.stone)){railQ(fpt(F,-h,-t/2),fpt(F,h,-t/2),y0,y1+.6,'rebar');railQ(fpt(F,-h,-t+.04),fpt(F,h,-t+.04),y0,y1+.6,'rebar')}
 if(st.stone&&st.lv<3)fb(F,'stone',-h,h,y0,y1,-.06,0);
 if(st.lv>=1&&st.lv<4){fb(F,'ply',-h,h,y0,y1+.05,.0,.04);fb(F,'ply',-h,h,y0,y1+.05,-t-.04,-t);for(let u=-h+1;u<h;u+=2.4)fb(F,'door',u-.05,u+.05,y0,y1,.04,.14)}
 BKT=null}
function skCore(y0,st){BKT='tmp';const y1=y0+FH-.25,x0=-3.7,x1=3.3,z0=-6.6,z1=6.5;
 if(st.lv>=3){for(const [a,b,c,d] of [[x0,x1,z0,z0+.3],[x0,x1,z1-.3,z1],[x0,x0+.3,z0,z1],[x1-.3,x1,z0,z1],[x0,x1,-.15,.15]])box('conc',a,b,y0,y1,c,d)}
 else if(st.lv>=1){for(const [a,b,c,d] of [[x0,x1,z0,z0],[x0,x1,z1,z1],[x0,x0,z0,z1],[x1,x1,z0,z1]])railQ({x:a,z:c},{x:b,z:d},y0,y1+.6,'rebar')}
 // עמודים בהיקף ובפנים
 for(const [x,z] of [[-9,-8],[9,-8],[-9,8],[9,8],[-9,0],[9,0],[0,-10],[0,10]]){if(st.lv>=3)box('conc',x-.25,x+.25,y0,y1,z-.25,z+.25);else if(st.lv>=1){railQ({x:x-.2,z},{x:x+.2,z},y0,y1+.6,'rebar');railQ({x,z:z-.2},{x,z:z+.2},y0,y1+.6,'rebar')}}
 BKT=null}
function crane(yTop){BKT='tmp';const x=W/2+7,z=-D/2+3,h=Math.max(30,yTop+14),j=48;
 const B=(a,b)=>railQ(a,b,0,h,'lat');B({x:x-1,z:z-1},{x:x+1,z:z-1});B({x:x+1,z:z-1},{x:x+1,z:z+1});B({x:x+1,z:z+1},{x:x-1,z:z+1});B({x:x-1,z:z+1},{x:x-1,z:z-1});
 box('conc',x-3,x+3,0,1.2,z-3,z+3);box('yel',x-1.3,x+1.3,h,h+1,z-1.3,z+1.3);box('yel',x-j,x+14,h+1,h+2.2,z-.6,z+.6);box('yel',x-.8,x+.8,h+2.2,h+7,z-.8,z+.8);
 box('conc',x+9,x+13.5,h-1,h+1,z-1.2,z+1.2);box('glass',x+.9,x+2.6,h-1.4,h+.6,z+.9,z+2.4);box('yel',x+.8,x+2.7,h-1.6,h-1.4,z+.8,z+2.5);
 box('dark',x-30-.02,x-30+.02,yTop+4,h+1,z-.02,z+.02);box('yel',x-30.6,x-29.4,yTop+3.4,yTop+4,z-.4,z+.4);BKT=null}
function edgeRail(y){BKT='tmp';for(const s of [-1,1]){for(let x=-W/2;x<=W/2;x+=2.1){box('yel',x-.04,x+.04,y,y+1.15,s*D/2-.04,s*D/2+.04)}for(let z=-D/2;z<=D/2;z+=2.1)box('yel',s*W/2-.04,s*W/2+.04,y,y+1.15,z-.04,z+.04);
  box('yel',-W/2,W/2,y+1.05,y+1.12,s*D/2-.03,s*D/2+.03);box('yel',s*W/2-.03,s*W/2+.03,y+1.05,y+1.12,-D/2,D/2);box('ply',-W/2,W/2,y,y+.15,s*D/2-.02,s*D/2+.02);box('ply',s*W/2-.02,s*W/2+.02,y,y+.15,-D/2,D/2)}BKT=null}
function buildSkel(){clear(SKG);if(!SK)return;const c=SK.cur,fl=SK.fl;let topY=0;
 for(let f=c;f<=PH;f++){const els=fl[f]||[];if(f>c&&!els.some(e=>Object.keys(e.s||{}).some(k=>e.s[k])))break;
  const y0=yF(f);let wl=null;
  for(const e of els){const st=elSt(e),ty=e.ty||(/תקר/.test(e.n)?'c':/רצפ/.test(e.n)?'f':'w');if(!st.lv&&!st.stone)continue;
   if(ty=='f'){skSlab(y0+.001,st);if(st.lv>=3)topY=Math.max(topY,y0)}
   else if(ty=='c'){skSlab(yF(f+1),st);if(st.lv>=3)topY=Math.max(topY,yF(f+1))}
   else{const sd=sideOf(e.n);if(sd)skWall(sd,y0,st);else skCore(y0,st);if(!wl||st.lv>wl.lv)wl=st}}
  if(wl)skCore(y0,wl)}
 topY=Math.max(topY,yF(c));edgeRail(topY);crane(topY);flush(SKG);SKG.userData.top=topY}

// ---------- קומה פתוחה (חיתוך): התוכנית האמיתית על הרצפה, דירות, לובי ומצב הגמרים ----------
const DIO=new T.Group();scene.add(DIO);window.__DIO=DIO;window.__WD=[W,D];window.__FG=FG;window.__BLD=BLD;
let planTex=null;if(CFG.plan){new T.TextureLoader().load(CFG.plan,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=ANI;planTex=t;if(OPEN!=null){buildDio(OPEN);dirty=true}},undefined,()=>{})}
const U2X=u=>(.5-u)*W,V2Z=v=>(.5-v)*D;
const ZPICK=[];
function stg(a){const ids=new Set(a&&a.ids||[]);return{blk:ids.has(1),pl:ids.has(7),tl:ids.has(11)||ids.has(12),pt:ids.has(27),al:ids.has(28),kt:ids.has(36),fin:ids.has(48)||ids.has(49)||(a&&a.pc>=100)}}
function lbl(lines,col){const c=document.createElement('canvas');c.width=512;c.height=200;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.93)';
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()};rr(6,6,500,188,34);
 g.fillStyle=col;rr(6,150,500*Math.max(.04,Math.min(1,lines[2]||0)),44,20);g.direction='rtl';g.textAlign='center';g.fillStyle='#1f2328';g.font='800 64px Heebo,system-ui,Arial';g.fillText(lines[0],256,78);g.font='600 40px Heebo,system-ui,Arial';g.fillStyle='#4b504c';g.fillText(lines[1],256,134);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.userData.own=1;s.scale.set(6.2,2.42,1);s.renderOrder=10;return s}
/* 1069 (יהב 4.12 "הדירה צריכה לראות את שלב התקדמות הנוכחי שלה"): דירה עם focus+ids בנתונים → החלקים בתחום שלה לפי השלב */
function mkBXF(f){const fd=(DATA.fl||{})[f]||{},apts=fd.apts||[],Z=f==0?ZG:f==PH?ZP:ZT;if(!CFG.walls||Z!==ZT)return null;const i=apts.findIndex(a=>a&&a.focus&&a.ids);if(i<0)return null;
 const z=Z.find(q=>q.i===i);if(!z)return null;const R=z.r.map(([u0,u1,v0,v1])=>{const a=U2X(u1),b=U2X(u0),c=V2Z(v1),d=V2Z(v0);return [Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d)]});
 const ids=new Set((apts[i].ids||[]).map(Number)),has=id=>ids.has(id),inA=(x,zz)=>R.some(r=>x>r[0]+.05&&x<r[1]-.05&&zz>r[2]+.05&&zz<r[3]-.05);
 FOC={i,inA,has,in4:(x0,x1,z0,z1)=>inA((x0+x1)/2,(z0+z1)/2)};
 /* קירות: לפני "בנאי מחיצות" (1) אין, אחריו בלוקים, מ"טיח" (7) טיח */
 return (k,x0,x1,y0,y1,z0,z1)=>{if(!inA((x0+x1)/2,(z0+z1)/2))return k;if(k=='plaster')return has(7)?'plaster':has(1)?'conc':null;if(k=='dark'&&!has(1))return null;return k}}
function buildDio(f){FOC=null;BXF=mkBXF(f);try{buildDio0(f)}finally{BXF=null;FOC=null}}
function buildDio0(f){clear(DIO);ZPICK.length=0;const y=yF(f),fd=(DATA.fl||{})[f]||{},apts=fd.apts||[],Z=f==0?ZG:f==PH?ZP:ZT,wallH=2.6;
 // רצפה: התוכנית האמיתית (קומה טיפוסית) על בטון / ריצוף לפי מצב כל דירה
 const mats={};const fm=k=>mats[k]||(mats[k]=(()=>{const m=new T.MeshStandardMaterial({color:k=='tl'?0xf1ebdf:k=='fin'?0xf5f1e8:0xb9b6b0,roughness:.9,map:(f>=1&&f<=PH-1)?planTex:null});m.userData.own=1;return m})());
 BKT='tmp';if(CFG.walls&&Z===ZT){/* תקרה עם חור לחדר המדרגות */const [hx0,hx1,hz0,hz1]=BNO==2?[U2X(616/1024),U2X(415.3/1024),V2Z(455.4/1024),V2Z(350.2/1024)]:[U2X(584/1024),U2X(378/1024),V2Z(724/1024),V2Z(510/1024)];box('conc',-W/2,hx0,y-.3,y-.02,-D/2,D/2);box('conc',hx1,W/2,y-.3,y-.02,-D/2,D/2);box('conc',hx0,hx1,y-.3,y-.02,-D/2,hz0);box('conc',hx0,hx1,y-.3,y-.02,hz1,D/2);box('dark',hx0,hx1,y-3.1,y-3.0,hz0,hz1)}else box('conc',-W/2,W/2,y-.3,y-.02,-D/2,D/2);
 // קירות חוץ בגובה חתך (1.2 מ') באבן
 if(!(CFG.walls&&Z===ZT))for(const s of [-1,1]){box('stone',-W/2,W/2,y,y+1.2,s*D/2-(s>0?.3:0),s*D/2+(s<0?.3:0));box('stone',s*W/2-(s>0?.3:0),s*W/2+(s<0?.3:0),y,y+1.2,-D/2,D/2)}
 // גרעין: מעליות ומדרגות
 if(f>=1&&!(CFG.walls&&Z===ZT)){const [a,b,c,d]=CORE,x0=U2X(b),x1=U2X(a),z0=V2Z(d),z1=V2Z(c);for(const [p,q,r,s2] of [[x0,x1,z0,z0+.3],[x0,x1,z1-.3,z1],[x0,x0+.3,z0,z1],[x1-.3,x1,z0,z1]])box('conc',p,q,y,y+wallH,r,s2);
  for(let i=0;i<3;i++){const xx=x0+.6+i*((x1-x0-1.2)/3);box('hole',xx,xx+1.6,y,y+.05,z1-3.2,z1-.5)}for(let i=0;i<8;i++)box('conc',x0+.6,x0+2.2,y,y+.18*(i+1),z0+.6+i*.32,z0+.92+i*.32)}
 flush(DIO);
 const tileTex=(n,px,base,grout,vari,vein)=>{const c=document.createElement('canvas');c.width=c.height=n*px;const g=c.getContext('2d');g.fillStyle=grout;g.fillRect(0,0,c.width,c.height);let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=Math.round((rnd()-.5)*vari);const [r,gg,b]=base.map(x=>Math.max(0,Math.min(255,x+v)));g.fillStyle='rgb('+r+','+gg+','+b+')';g.fillRect(i*px+1.5,j*px+1.5,px-3,px-3);
   if(vein){g.strokeStyle='rgba(235,238,240,.35)';g.lineWidth=1.2;for(let k=0;k<3;k++){g.beginPath();let x=i*px+rnd()*px,y=j*px;g.moveTo(x,y);for(let q=0;q<6;q++){x+=(rnd()-.5)*px*.35;y+=px/6;g.lineTo(Math.max(i*px+2,Math.min(i*px+px-2,x)),y)}g.stroke()}}
   const gr=g.createLinearGradient(i*px,j*px,i*px+px,j*px+px);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(1,'rgba(0,0,0,.04)');g.fillStyle=gr;g.fillRect(i*px+1.5,j*px+1.5,px-3,px-3)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=ANI;return t};
 if(!window.__tiA){window.__tiA=tileTex(4,128,[238,234,226],'#a69d8e',10,0);window.__tiL=tileTex(3,170,[132,135,137],'#3c3f42',14,1);window.__tiLb=tileTex(3,170,[206,209,210],'#8d9193',8,0);window.__tiB=tileTex(6,86,[205,190,166],'#8f8169',12,0)}

 if(CFG.walls&&Z===ZT){/* סקיצה 1060: לובי H + גרעין לפי התוכנית (פיקסלים בתוכנית 1024) */
  const X=px=>U2X(px/1024),Zp=px=>V2Z(px/1024),bx=(k,a,b,c,d,h0,h1)=>box(k,X(a),X(b),y+(h0||0),y+h1,Zp(c),Zp(d));
  const flo=(a,b,c,d,col,map,hy)=>{const g=new T.PlaneGeometry(Math.abs(X(b)-X(a)),Math.abs(Zp(d)-Zp(c)));g.rotateX(-Math.PI/2);g.translate((X(a)+X(b))/2,y+(hy||.03),(Zp(c)+Zp(d))/2);const u2=g.attributes.uv,P2=g.attributes.position;for(let i=0;i<u2.count;i++)u2.setXY(i,P2.getX(i)/3,P2.getZ(i)/3);const m=new T.MeshStandardMaterial({color:0xffffff,map:map||window.__tiL,roughness:.3});m.userData.own=1;const me=new T.Mesh(g,m);me.receiveShadow=true;me.userData.z={L:f};DIO.add(me);ZPICK.push(me)};
  BKT='tmp';
  if(BNO==2){for(const r of [[358,407,352,598],[624,677,366,640],[407,624,489,551],[590,624,551,640]])flo(...r,0,window.__tiLb,.03);for(const r of [[366,399,360,590],[632,669,374,632],[399,632,497,543]])flo(...r,0,window.__tiL,.045);}else{for(const r of [[325,387,290,765],[632,682,290,730],[387,632,458,512]])flo(...r,0,window.__tiLb,.03);for(const r of [[337,375,302,753],[644,670,302,718],[375,644,470,500]])flo(...r,0,window.__tiL,.045);}
  
  if(BNO==2){for(const [a,b,c,d,e,g] of [[435,508,560,640,449,502],[508,582,560,640,515,568]]){bx('dark',a,b,c,d,0,1.5);bx('alu',e,g,548.5,551.5,0,1.45);bx('lstone',(e+g)/2-1,(e+g)/2+1,547.5,550.5,0,1.45)}}else{for(const [a,b,c,d] of [[405,465,305,440],[484,540,367,440],[560,618,367,440]]){bx('dark',a,b,c,d,0,1.5);bx('alu',a+8,b-8,d,d+3,0,1.45);bx('lstone',a+(b-a)/2-1,a+(b-a)/2+1,d+1,d+4,0,1.45)}}
  if(BNO!=2)bx('dark',515,552,304,350,0,1.6);
  
  
  /* חדר מדרגות מספריים לפי התוכנית: פודסט עליון ותחתון בגובה הקומה, שני מהלכים מנוגדים סביב שני פירי הדיחוס */
  
  /* נתונים לחדר המדרגות — מצויר בבלוק הקירות בחומרים של חדר המדרגות המאושר (1056) */
  if(BNO==2){const rr=([a,b,c,d])=>[Math.min(X(a),X(b)),Math.max(X(a),X(b)),Math.min(Zp(c),Zp(d)),Math.max(Zp(c),Zp(d))];
  window.__SR={ax:'x',pod:[[557,616,350.2,455.4]].map(rr),mid:rr([415.3,466,350.2,455.4]),
   lanes:[[350.2,401.5,557,466,0],[403.5,455.4,466,557,1.5]].map(([c,d,a,b,h0])=>({c0:Math.min(Zp(c),Zp(d)),c1:Math.max(Zp(c),Zp(d)),xs:X(a),xe:X(b),h0})),rl:Zp(402.5),pipe:[X(611.5),Zp(354.5)]};}else{window.__SR={pod:[[380,582,512,564],[380,582,673,722]].map(([a,b,c,d])=>[Math.min(X(a),X(b)),Math.max(X(a),X(b)),Math.min(Zp(c),Zp(d)),Math.max(Zp(c),Zp(d))]),
   lanes:[[382,430,564,673],[532,580,673,564]].map(([a,b,c,d])=>({x0:Math.min(X(a),X(b)),x1:Math.max(X(a),X(b)),zs:Zp(c),ze:Zp(d)})),pipe:[X(386),Zp(717)]};}
  window.__STR=[];
  /* ארונות פח בכל הפירים שבתוכנית: [px0,px1, [[z0,z1]...], כיוון הדלת 0=לצד ה-px הגבוה] */
  if(BNO==2){window.__BANKS=[[463.8,486,[[411.3,439.3],[443.4,484.2],[488.3,504.7],[508.8,541.5],[545.7,577.9],[582.1,616]],0,1],[333,357,[[352.8,404],[406,455.4],[459.5,505.7]],0],[677,693,[[391.2,420.6],[424.8,441.8],[504.6,551.5]],1],[590.2,631,[[559.9,639.6]],0]].map(([a,b,zz,f,h])=>h?({a0:Math.min(Zp(a),Zp(b)),a1:Math.max(Zp(a),Zp(b)),zs:zz.map(([p,q])=>[Math.min(X(p),X(q)),Math.max(X(p),X(q))]),f,h:1}):({a0:Math.min(X(a),X(b)),a1:Math.max(X(a),X(b)),zs:zz.map(([p,q])=>[Math.min(Zp(p),Zp(q)),Math.max(Zp(p),Zp(q))]),f}));}else{window.__BANKS=[[591,615,[[548,572],[580,604],[612,636],[644,668]],0],[325,340,[[300,334],[337,371],[375,400],[402,475]],0],[632,652,[[352,402],[406,442],[445,458]],0],[676,694,[[510.5,536],[564.5,597],[597,629],[633.5,668],[668,702],[706.5,732]],1],[589,615,[[528,544]],0]].map(([a,b,zz,f])=>({a0:Math.min(X(a),X(b)),a1:Math.max(X(a),X(b)),zs:zz.map(([p,q])=>[Math.min(Zp(p),Zp(q)),Math.max(Zp(p),Zp(q))]),f}));}
  if(BNO==2){bx('plaster',404,427,548,552,0,1.6);bx('dark',404,427,548,552,1.6,1.64);}else{bx('plaster',433,479,560,674,0,1.6);bx('plaster',483,529,560,674,0,1.6);bx('dark',433,479,560,674,1.6,1.64);bx('dark',483,529,560,674,1.6,1.64);}window.__CAB=[];
  /* דלתות מהתוכנית (שכבות OPENS / FR2): ציר 'x'=קו הדלת אנכי בתוכנית */
  window.__DOORS=(BNO==2?[['apt','z',362,629,670],['apt','x',697,459,500],['apt','z',644,633,674],['apt','z',602,357,397],['apt','z',392,362,403],['fire','x',620,403,449]]:[['apt','z',295,342,379],['apt','z',295,640,677],['apt','x',702,467,504],['apt','x',327,671,709],['apt','z',740,628,665],['smk','z',516.7,393.9,438],['smk','z',516.7,578.6,622.7],['fire','x',378,531,571],['fire','x',581,686,726],['fire','x',627,310,350]]).map(([t,ax,p,a,b])=>({t,ax,p:ax=='x'?X(p):Zp(p),a0:Math.min(ax=='x'?Zp(a):X(a),ax=='x'?Zp(b):X(b)),a1:Math.max(ax=='x'?Zp(a):X(a),ax=='x'?Zp(b):X(b))}));
  flush(DIO);BKT=null;
  const tl=(t,a,b,c,d,h)=>{const s2=lbl([t,'',0],'#ffffff');s2.scale.set(3.4,1.33,1);s2.position.set((X(a)+X(b))/2,y+(h||4.2),(Zp(c)+Zp(d))/2);DIO.add(s2)};

 }
 const SKN=!!CFG.sk; const TN={0:0xf0c878,1:0x8fc0e6,2:0xa6d68a,3:0xee9e92,4:0xc0a8ee,L:0xffffff},TM={};const fmz=k=>TM[k]||(TM[k]=(()=>{const tc=new T.Color(0xffffff).lerp(new T.Color(TN[k]),k=='L'?0:.8);const m=new T.MeshStandardMaterial({color:tc,roughness:k=='L'?.35:.5,map:CFG.walls?(k=='L'?window.__tiL:window.__tiA):planTex});m.userData.own=1;return m})());
 for(const z of Z){const isL=z.i=='L',isS=z.i=='S',a=isL||isS?null:apts[z.i],st=stg(a),
   key=isL?'lob':isS?'s':(st.fin?'fin':st.tl?'tl':'c');
  let RR=z.r;if(CFG.walls&&Z===ZT&&!a){/* חור בריצוף הלובי מעל חדר המדרגות */const H=BNO==2?[415.3/1024,616/1024,350.2/1024,455.4/1024]:[378/1024,584/1024,510/1024,724/1024];RR=[];for(const [u0,u1,v0,v1] of z.r){if(u1<=H[0]||u0>=H[1]||v1<=H[2]||v0>=H[3]){RR.push([u0,u1,v0,v1]);continue}
    if(u0<H[0])RR.push([u0,H[0],v0,v1]);if(u1>H[1])RR.push([H[1],u1,v0,v1]);const a0=Math.max(u0,H[0]),a1=Math.min(u1,H[1]);if(v0<H[2])RR.push([a0,a1,v0,H[2]]);if(v1>H[3])RR.push([a0,a1,H[3],v1])}}
  for(const [u0,u1,v0,v1] of RR){const x0=U2X(u1),x1=U2X(u0),z0=V2Z(v1),z1=V2Z(v0);
   const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y+.005,(z0+z1)/2);
   const uv=g.attributes.uv,P=g.attributes.position;for(let i=0;i<uv.count;i++){if(SKN&&CFG.walls&&(a||isL)){const sz=isL?3:3.2;uv.setXY(i,P.getX(i)/sz,P.getZ(i)/sz)}else uv.setXY(i,.5-P.getX(i)/W,.5+P.getZ(i)/D)}
   const m=new T.Mesh(g,FOC&&a&&z.i===FOC.i&&!FOC.has(11)?fm('c') /* 1069: לפני ריצוף — בטון */:SKN&&(a||isL)?fmz(isL?'L':z.i):fm(isL?'tl':key=='s'?'c':key));m.receiveShadow=true;m.userData.z=isL?{L:f}:a?{n:a.n}:null;DIO.add(m);if(m.userData.z)ZPICK.push(m);
   // קירות הדירה לפי השלב: בלוקים → טיח → צבע (בגובה חתך)
   if((a||isL)&&!(CFG.walls&&Z===ZT)){BKT='tmp';const wk=isL?'plaster':st.pt?'lstone':st.pl?'plaster':st.blk?'conc':null;
    if(wk){const t=SKN?.2:.12,w2=SKN&&!isL?'dark':wk;box(w2,x0+.02,x1-.02,y,y+wallH,z0+.02,z0+.02+t);box(w2,x0+.02,x1-.02,y,y+wallH,z1-.02-t,z1-.02);box(w2,x0+.02,x0+.02+t,y,y+wallH,z0,z1);box(w2,x1-.02-t,x1-.02,y,y+wallH,z0,z1)}
    else{box('yel',x0+.05,x1-.05,y,y+.03,z0+.05,z0+.1);box('yel',x0+.05,x1-.05,y,y+.03,z1-.1,z1-.05)}
    BKT=null;flush(DIO)}}
  // תווית מעל הדירה
  const r0=z.r[0],cx=U2X((r0[0]+r0[1])/2),cz=V2Z((r0[2]+r0[3])/2);
  if(CFG.walls){}else if(a){const pc=Math.max(0,Math.min(100,a.pc|0)),col=pc>=100?'#3e7659':pc>0?'#d9a441':'#9aa09c';const s=lbl(['דירה '+a.n+(a.typ?' · '+a.typ:''),(a.stg||'לא התחיל')+' · '+pc+'%',pc/100],col);s.position.set(cx,y+wallH+2.4,cz);DIO.add(s);}
  else if(isL&&f>=1){const lb=fd.lob||{},pc=lb.pc|0;const s=lbl(['לובי קומה '+f,(lb.stg||'')+(lb.pc!=null?' · '+pc+'%':''),pc/100],'#0F4C2F');s.position.set(cx,y+wallH+2.4,cz);DIO.add(s)}
  else if(isS){const s=lbl(['חנויות ולובי ראשי','קומת קרקע',0],'#9aa09c');s.position.set(cx,y+wallH+2.4,cz);DIO.add(s)}}
 if(CFG.walls&&Z===ZT){/* סקיצה 1060: קירות מהתוכנית המקורית (AutoCAD) — מלבנים ישרים בעובי האמיתי */BKT='tmp';const P9=CFG.walls,cx=v=>U2X(v/1e4),cz=v=>V2Z(v/1e4);
  /* סקיצה 1060: מרפסות — בחזית מעקה שחור במקום קיר, ובצד הדירה ויטרינה */
  const BU=x=>U2X((x*2.13571-23)/2960),BV=v=>V2Z((v*2.13571-36)/2888);
  const BLS=BNO==2?[[490,700,20,205,'T',495,600],[705,925,20,205,'T',805,915],[12,200,665,758,'L',672,750],[12,200,765,858,'L',772,850],[1305,1390,505,600,'R',525,595],[1305,1390,615,770,'R',620,760],[490,700,1170,1385,'B',530,625],[705,930,1170,1385,'B',720,900]]:[[480,695,22,165,'T',515,620],[712,925,22,165,'T',785,895],[12,200,667,750,'L',695,745],[12,200,762,848,'L',767,820],[1310,1388,532,612,'R',555,605],[1310,1390,622,750,'R',640,740],[475,700,1215,1385,'B',605,680],[712,935,1215,1385,'B',775,895]];
  window.__BLS=BLS;
  const rail=(hz,a0,a1,c0,c1)=>{/* hz: לאורך x; a=טווח לאורך; c=טווח לרוחב */const bb=(p0,p1,h0,h1,q0,q1)=>hz?box('dark',p0,p1,y+h0,y+h1,q0,q1):box('dark',q0,q1,y+h0,y+h1,p0,p1);
   const cm=(c0+c1)/2;bb(a0,a1,1.0,1.06,cm-.03,cm+.03);bb(a0,a1,.08,.12,cm-.02,cm+.02);for(let t=a0+.06;t<a1-.03;t+=.12)bb(t-.012,t+.012,.08,1.0,cm-.012,cm+.012);bb(a0,a0+.05,0,1.06,cm-.03,cm+.03);bb(a1-.05,a1,0,1.06,cm-.03,cm+.03);
   hz?box('stone',a0,a1,y,y+.05,c0,c1):box('stone',c0,c1,y,y+.05,a0,a1)};
  const ring=(hz,fix0,fix1,lo,hi,gaps)=>{gaps=gaps.map(g=>[Math.min(g[0],g[1]),Math.max(g[0],g[1])]).sort((p,q)=>p[0]-q[0]);let c=lo;
   for(const [g0,g1] of gaps){if(g0>c)hz?box('stone',c,g0,y,y+1.6,fix0,fix1):box('stone',fix0,fix1,y,y+1.6,c,g0);rail(hz,g0,g1,fix0,fix1);c=g1}
   if(hi>c)hz?box('stone',c,hi,y,y+1.6,fix0,fix1):box('stone',fix0,fix1,y,y+1.6,c,hi)};
  const gp=sd=>BLS.filter(b=>b[4]==sd).map(b=>sd=='T'||sd=='B'?[BU(b[0]),BU(b[1])]:[BV(b[2]),BV(b[3])]);
  ring(true,D/2-.25,D/2,-W/2,W/2,gp('T'));ring(true,-D/2,-D/2+.25,-W/2,W/2,gp('B'));
  ring(false,W/2-.25,W/2,-D/2,D/2,gp('L'));ring(false,-W/2,-W/2+.25,-D/2,D/2,gp('R'));
  const inOp=(x0,x1,z0,z1)=>window.__BLS.some(b=>{const sd=b[4],hz=sd=='T'||sd=='B',e=sd=='T'?BV(b[3]):sd=='B'?BV(b[2]):sd=='L'?BU(b[1]):BU(b[0]),p0=Math.min(hz?BU(b[5]):BV(b[5]),hz?BU(b[6]):BV(b[6]))+.06,p1=Math.max(hz?BU(b[5]):BV(b[5]),hz?BU(b[6]):BV(b[6]))-.06;const A0=hz?Math.min(x0,x1):Math.min(z0,z1),A1=hz?Math.max(x0,x1):Math.max(z0,z1),C0=hz?Math.min(z0,z1):Math.min(x0,x1),C1=hz?Math.max(z0,z1):Math.max(x0,x1);return A0<p1&&A1>p0&&C0<e+.2&&C1>e-.2});
  const LZ=BNO==2?[0.3213,0.678,0.334,0.635]:[0.3098,0.678,0.2922,0.7216],LW=[];/* קרמיקה בקיר המעליות עד הדלתות */if(BNO!=2)for(const [a,b] of [[405,465],[484,540],[560,618]])for(const [p,q] of [[a,a+8],[b-8,b]])LW.push([Math.min(U2X(p/1024),U2X(q/1024)),Math.max(U2X(p/1024),U2X(q/1024)),Math.min(V2Z(440/1024),V2Z(445/1024)),Math.max(V2Z(440/1024),V2Z(445/1024))]);
  const OPS=window.__BLS.map(b=>{const sd=b[4],hz=sd=='T'||sd=='B',e=sd=='T'?BV(b[3]):sd=='B'?BV(b[2]):sd=='L'?BU(b[1]):BU(b[0]),q0=hz?BU(b[5]):BV(b[5]),q1=hz?BU(b[6]):BV(b[6]);return{hz,e,o0:Math.min(q0,q1),o1:Math.max(q0,q1)}});window.__OPS=OPS;
  const clipW=r=>{let ps=[r];for(const o of OPS){const np=[];for(const p of ps){const A0=o.hz?p[0]:p[2],A1=o.hz?p[1]:p[3],C0=o.hz?p[2]:p[0],C1=o.hz?p[3]:p[1];if(!(C0<o.e+.2&&C1>o.e-.2&&A0<o.o1&&A1>o.o0)){np.push(p);continue}
    if(A0<o.o0)np.push(o.hz?[A0,o.o0,p[2],p[3]]:[p[0],p[1],A0,o.o0]);if(A1>o.o1)np.push(o.hz?[o.o1,A1,p[2],p[3]]:[p[0],p[1],o.o1,A1])}ps=np}return ps.filter(p=>p[1]-p[0]>.015&&p[3]-p[2]>.015)};
  const WR=[];window.__WR=WR;
  for(const [a,b,c,d] of P9.W){const r0=[Math.min(cx(a),cx(c)),Math.max(cx(a),cx(c)),Math.min(cz(b),cz(d)),Math.max(cz(b),cz(d))];const mu=(a+c)/2e4,mv=(b+d)/2e4,inL=mu>LZ[0]-.004&&mu<LZ[1]+.004&&mv>LZ[2]-.004&&mv<LZ[3]+.004&&!(BNO!=2&&mu>425/1024&&mu<540/1024&&mv>555/1024&&mv<680/1024);
   for(const r of clipW(r0)){WR.push(r);if(inL){LW.push(r);continue}box('plaster',r[0],r[1],y,y+1.6,r[2],r[3]);box('dark',r[0],r[1],y+1.6,y+1.64,r[2],r[3])}}

  flush(DIO);BKT=null;
  const MM={};const mt=(c,o)=>MM[c+(o||'')]||(MM[c+(o||'')]=(()=>{const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55},o||{}));m.userData.own=1;return m})());
  const mb=(m,x0,x1,y0,y1,z0,z1)=>{const g=new T.BoxGeometry(Math.abs(x1-x0),y1-y0,Math.abs(z1-z0));const me=new T.Mesh(g,m);me.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);me.castShadow=me.receiveShadow=true;DIO.add(me);return me};
  /* 1069: עוד לא הותקן (לפי השלב) — קו אפור דק בלי מילוי, שונה מהאדום של 'חסר' */const ghostN=(x0,x1,z0,z1,h)=>{const g=new T.BoxGeometry(Math.abs(x1-x0),h,Math.abs(z1-z0));const e=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:0x8a9096}));e.position.set((x0+x1)/2,y+h/2,(z0+z1)/2);DIO.add(e)};
  const ghost=(x0,x1,z0,z1,h)=>{const g=new T.BoxGeometry(Math.abs(x1-x0),h,Math.abs(z1-z0));const e=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:0xd0312d}));e.position.set((x0+x1)/2,y+h/2,(z0+z1)/2);DIO.add(e);mb(mt(0xd0312d,{transparent:true,opacity:.18,depthWrite:false}),x0,x1,y+.01,y+h,z0,z1)};
  {const ALU=mt(0x4a4d50,{roughness:.4,metalness:.5}),GL=mt(0xa9d4e4,{transparent:true,opacity:.32,roughness:.05,depthWrite:false});
   for(const O of window.__OPS){const hz=O.hz,e=O.e;let o0=O.o0,o1=O.o1;{let lo=-1e9,hi=1e9;for(const r of window.__WR){const C0=hz?r[2]:r[0],C1=hz?r[3]:r[1],A0=hz?r[0]:r[2],A1=hz?r[1]:r[3];if(C0>e+.15||C1<e-.15)continue;if(A1<=o0+.02&&A1>o0-.7)lo=Math.max(lo,A1);if(A0>=o1-.02&&A0<o1+.7)hi=Math.min(hi,A0)}if(lo>-1e9)o0=lo;if(hi<1e9)o1=hi}
    const bx2=(m,p0,p1,h0,h1,t)=>hz?mb(m,p0,p1,y+h0,y+h1,e-t,e+t):mb(m,e-t,e+t,y+h0,y+h1,p0,p1);
    bx2(GL,o0+.04,o1-.04,.04,1.6,.012);bx2(ALU,o0,o1,0,.05,.05);bx2(ALU,o0,o1,1.55,1.6,.05);bx2(ALU,o0,o0+.05,0,1.6,.05);bx2(ALU,o1-.05,o1,0,1.6,.05);const m=(o0+o1)/2;bx2(ALU,m-.03,m+.03,0,1.6,.05);bx2(ALU,m-.05,m-.03,.9,1.1,.07)}}
  {/* לובי: חיפוי אבן אפורה כמו בהדמיית הלובי הקומתי + ארונות פח */
   if(!window.__tiC){/* בדיוק כמו lobby.html: פורצלן אפור בגוון אבן #9c9a95 עם עורקים בהירים, לוח 60×120 */const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#9c9a95';g.fillRect(0,0,512,512);
    for(let i=0;i<9000;i++){const v=rnd()<.5?255:0;g.fillStyle='rgba('+v+','+v+','+v+','+rnd()*.05+')';g.fillRect(rnd()*512,rnd()*512,1.5,1.5)}for(let k=0;k<5;k++){g.strokeStyle='rgba(235,233,228,'+(.25+rnd()*.3)+')';g.lineWidth=1+rnd()*2.5;g.beginPath();let x=rnd()*512,yy=0;g.moveTo(x,yy);while(yy<512){x+=(rnd()-.5)*40;yy+=20+rnd()*30;g.lineTo(x,yy)}g.stroke()}
    g.strokeStyle='rgba(60,60,58,.35)';g.lineWidth=2;g.strokeRect(0,0,512,512);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=ANI;window.__tiC=t}
   const CM=new T.MeshStandardMaterial({color:0xffffff,map:window.__tiC,roughness:.35});CM.userData.own=1;
   for(const [x0,x1,z0,z1] of LW){const w=Math.abs(x1-x0),dz=Math.abs(z1-z0);if(w<1e-3||dz<1e-3)continue;{/* קיר של חדר המדרגות — כולו טיח לבן משני הצדדים */const A=Math.min(x0,x1),B=Math.max(x0,x1),C=Math.min(z0,z1),E=Math.max(z0,z1),IX0=U2X((BNO==2?616:577.5)/1024),IX1=U2X((BNO==2?415.3:380.6)/1024),IZ0=V2Z((BNO==2?455.4:732)/1024),IZ1=V2Z((BNO==2?350.2:525.1)/1024);const zo=Math.min(E,IZ1)-Math.max(C,IZ0)>.02,xo=Math.min(B,IX1)-Math.max(A,IX0)>.02;
    if((zo&&(Math.abs(B-IX0)<.03||Math.abs(A-IX1)<.03))||(xo&&(Math.abs(C-IZ1)<.03||Math.abs(E-IZ0)<.03))){mb(mt(0xf3f2ee,{roughness:.95}),A,B,y,y+1.6,C,E);mb(mt(0x2b2d2f),A,B,y+1.6,y+1.64,C,E);continue}}const g=new T.BoxGeometry(w,1.6,dz);const P=g.attributes.position,U=g.attributes.uv,N=g.attributes.normal;
    for(let i=0;i<U.count;i++){const nx=Math.abs(N.getX(i)),ny=Math.abs(N.getY(i));const a=ny>.5?P.getX(i):nx>.5?P.getZ(i):P.getX(i);U.setXY(i,a/.6,(P.getY(i)+.8)/1.2)}
    const me=new T.Mesh(g,CM);me.position.set((x0+x1)/2,y+.8,(z0+z1)/2);me.castShadow=me.receiveShadow=true;DIO.add(me);mb(mt(0x2b2d2f),Math.min(x0,x1),Math.max(x0,x1),y+1.6,y+1.64,Math.min(z0,z1),Math.max(z0,z1));mb(mt(0x111111,{roughness:.3}),Math.min(x0,x1)-.006,Math.max(x0,x1)+.006,y+1.094,y+1.106,Math.min(z0,z1)-.006,Math.max(z0,z1)+.006);/* בתוך חדר המדרגות — טיח לבן על הפנים הפנימיות */{const PL=mt(0xf3f2ee,{roughness:.95}),A=Math.min(x0,x1),B=Math.max(x0,x1),C=Math.min(z0,z1),E=Math.max(z0,z1),IX0=U2X((BNO==2?616:577.5)/1024),IX1=U2X((BNO==2?415.3:380.6)/1024),IZ0=V2Z((BNO==2?455.4:732)/1024),IZ1=V2Z((BNO==2?350.2:525.1)/1024),t=.014;
     const ca=Math.max(C,IZ0),cb=Math.min(E,IZ1),xa=Math.max(A,IX0),xb=Math.min(B,IX1);
     if(cb-ca>.02){if(Math.abs(B-IX0)<.03)mb(PL,B,B+t,y,y+1.6,ca,cb);if(Math.abs(A-IX1)<.03)mb(PL,A-t,A,y,y+1.6,ca,cb)}
     if(xb-xa>.02){if(Math.abs(C-IZ1)<.03)mb(PL,xa,xb,y,y+1.6,C-t,C);if(Math.abs(E-IZ0)<.03)mb(PL,xa,xb,y,y+1.6,E,E+t)}}}
   {/* ארונות פח בדיוק כמו lobby.html (פח #b9bcbd, דלת לכל ארון, ידית מגולוונת) — בכל הפירים */const MET=mt(0xb9bcbd,{metalness:.25,roughness:.45}),GAL=mt(0xa9adb0,{metalness:.7,roughness:.35}),GP=mt(0x2a2c2e,{roughness:.6}),IN=mt(0xeeeae4,{roughness:.95});
    for(const B of window.__BANKS||[]){const mbB=(m,x0,x1,y0,y1,z0,z1)=>B.h?mb(m,z0,z1,y0,y1,x0,x1):mb(m,x0,x1,y0,y1,z0,z1);const fx=B.f?B.a1:B.a0,sg=B.f?1:-1;mbB(IN,Math.min(B.a0,B.a1),Math.max(B.a0,B.a1),y,y+1.55,Math.min(...B.zs.map(q=>q[0])),Math.max(...B.zs.map(q=>q[1])));
     for(const [q0,q1] of B.zs){const nd=q1-q0>.95?2:1,dw=(q1-q0)/nd;for(let k=0;k<nd;k++){const d0=q0+k*dw+.006,d1=q0+(k+1)*dw-.006;mbB(MET,Math.min(fx,fx+sg*.025),Math.max(fx,fx+sg*.025),y+.02,y+1.55,d0,d1);mbB(GAL,Math.min(fx+sg*.025,fx+sg*.04),Math.max(fx+sg*.025,fx+sg*.04),y+.96,y+1.04,(k%2?d0+.03:d1-.06),(k%2?d0+.06:d1-.03))}
      mbB(GP,Math.min(fx,fx+sg*.027),Math.max(fx,fx+sg*.027),y,y+1.55,q1-.004,q1+.004)}}}
   {/* דלתות: כניסה לדירות (פלדלת כהה + עינית + ידית), דלתות אש לחדרי מדרגות ולחדר אשפה, דלתות עשן בלובי פתוחות על מגנט */
    const DA=mt(0x3b3f43,{roughness:.45}),DF=mt(0x8a8f93,{roughness:.5,metalness:.2}),FR=mt(0x2b2d2f,{roughness:.5}),CHR=mt(0xc8ccce,{metalness:.8,roughness:.2}),GLV=mt(0xbfe3ee,{transparent:true,opacity:.4,roughness:.05}),RB=mt(0x9aa0a4,{metalness:.6,roughness:.3});
    const L=(ax,p,t0,t1,a,b,h0,h1,m)=>ax=='x'?mb(m,p+t0,p+t1,y+h0,y+h1,a,b):mb(m,a,b,y+h0,y+h1,p+t0,p+t1);
    for(const D of window.__DOORS||[]){const {ax,p,a0,a1,t}=D;
     if(t=='smk'){/* דלת עשן פתוחה 90° — מונחת צמוד לקיר שמעליה (מגנט), ידית מנוף, חלון קטן */const zz=p;mb(DF,a0+.02,a1-.02,y,y+1.6,zz+.005,zz+.055);mb(GLV,a0+.25,a1-.25,y+1.1,y+1.45,zz,zz+.06);mb(RB,a0+.1,a1-.12,y+.95,y+1.0,zz+.055,zz+.085);mb(FR,a0,a0+.05,y,y+1.6,zz,zz+.07);mb(FR,a1-.05,a1,y,y+1.6,zz,zz+.07);continue}
     L(ax,p,-.05,.05,a0,a0+.05,0,1.6,FR);L(ax,p,-.05,.05,a1-.05,a1,0,1.6,FR);
     if(t=='apt'){L(ax,p,-.03,.03,a0+.05,a1-.05,0,1.6,DA);for(const sd of [-1,1]){L(ax,p,sd*.03,sd*.036,a1-.16,a1-.12,.95,1.12,CHR);L(ax,p,sd*.03,sd*.034,(a0+a1)/2-.012,(a0+a1)/2+.012,1.48,1.51,CHR);[.5,.9,1.3].forEach(h=>L(ax,p,sd*.03,sd*.033,a0+.15,a1-.25,h,h+.012,CHR))}}
     else{L(ax,p,-.03,.03,a0+.05,a1-.05,0,1.6,DF);for(const sd of [-1,1]){L(ax,p,sd*.03,sd*.034,a0+.25,a1-.25,1.1,1.45,GLV);L(ax,p,sd*.03,sd*.06,a0+.1,a1-.12,.95,1.0,RB)}}}}
   {/* חדר מדרגות כמו הרכיב המאושר (m3d0.js 1056): פודסט פורצלן אפור כהה 60×60, מדרגות גרניט מלח-פלפל, שיפולים כהים, מאחז יד צינור אפור משני הצדדים, צנרת כיבוי אדומה + ברז שריפה + שלט אש */const SR=window.__SR;if(SR){
    const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t};
    const gr=window.__grn||(window.__grn=cv(256,256,g=>{g.fillStyle='#b9b9b6';g.fillRect(0,0,256,256);let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){const v=r();g.fillStyle=v<.38?'#1f2022':v<.6?'#f4f4f1':v<.8?'#7b7d80':'#9c9ea0';const q=.6+r()*1.8;g.fillRect(r()*256,r()*256,q,q)}}));
    const tl=window.__stt||(window.__stt=cv(256,256,g=>{g.fillStyle='#5f6266';g.fillRect(0,0,256,256);let sd=9;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){g.fillStyle='rgba('+(80+r()*30|0)+','+(84+r()*30|0)+','+(88+r()*30|0)+',.35)';g.fillRect(r()*256,r()*256,2,2)}g.strokeStyle='#8a8d90';g.lineWidth=3;g.strokeRect(0,0,256,256)}));
    const GR=new T.MeshStandardMaterial({map:gr,roughness:.38}),SK=mt(0x4d5054,{roughness:.6}),HR=mt(0x8f9396,{metalness:.45,roughness:.4}),RED=mt(0x9a0c08,{roughness:.35,metalness:.1}),STL=mt(0xb9bcbe,{metalness:.75,roughness:.3}),WHT=mt(0xf2f2f0,{roughness:.92});GR.userData.own=1;
    const uvb=(m,x0,x1,y0,y1,z0,z1,sc)=>{const me=mb(m,x0,x1,y0,y1,z0,z1);const P=me.geometry.attributes.position,U=me.geometry.attributes.uv,N=me.geometry.attributes.normal;for(let i=0;i<U.count;i++){const px=P.getX(i)+me.position.x,py=P.getY(i)+me.position.y,pz=P.getZ(i)+me.position.z;U.setXY(i,(Math.abs(N.getX(i))>.5?pz:px)/sc,(Math.abs(N.getY(i))>.5?pz:py)/sc)}return me};
    const PM=new T.MeshStandardMaterial({map:gr,roughness:.38});PM.userData.own=1;for(const [a,b,c,d] of SR.pod){uvb(PM,a,b,y,y+.04,c,d,.35);mb(SK,a,b,y+.04,y+.11,c,c+.012);mb(SK,a,b,y+.04,y+.11,d-.012,d)}
    const NS=16,FF=3.0,RS=FF/NS;
    if(SR.ax=='x'){/* בניין 2: מדרגות ספירלה (U) — שני מהלכים של חצי קומה, פודסט ביניים */
     {const [a,b,c,d]=SR.mid;uvb(PM,a,b,y+1.46,y+1.5,c,d,.35);mb(WHT,a,b,y+1.3,y+1.46,c,d);mb(SK,a,a+.012,y+1.5,y+1.57,c,d);mb(SK,a,b,y+1.5,y+1.57,c,c+.012);mb(SK,a,b,y+1.5,y+1.57,d-.012,d)}
     for(const L of SR.lanes){const n=8,dir=Math.sign(L.xe-L.xs),len=Math.abs(L.xe-L.xs),RN=len/n;
      const hTop=k=>{let t=L.h0+(k+1)*RS;return t>1.56?t-FF:t};
      for(let i=0;i<n;i++){const xa=L.xs+dir*i*RN,xb=xa+dir*RN,x0=Math.min(xa,xb),x1=Math.max(xa,xb),top=hTop(i),low=top>0?0:-FF;
       uvb(GR,x0-.003,x1+.003,y+top-RS,y+top,L.c0,L.c1,.5);mb(WHT,x0,x1,y+low,y+top-RS,L.c0+.002,L.c1-.002);for(const z of [L.c0+.006,L.c1-.006])mb(SK,x0,x1,y+top-.02,y+top+.07,z-.006,z+.006)}
      const rail=(z,kA,kB)=>{const xA=L.xs+dir*(kA+.5)*RN,xB=L.xs+dir*(kB+.5)*RN,hA=hTop(kA)+.9,hB=hTop(kB)+.9,Lh=Math.hypot(xB-xA,hB-hA);const c=new T.Mesh(new T.CylinderGeometry(.026,.026,Lh,12),HR);c.position.set((xA+xB)/2,y+(hA+hB)/2,z);c.rotation.z=Math.atan2(-(xB-xA),hB-hA);c.castShadow=true;DIO.add(c);
       for(let k=kA;k<=kB;k+=2){const x=L.xs+dir*(k+.5)*RN,h=hTop(k)+.9,zo=z<(L.c0+L.c1)/2?-.045:.045;mb(HR,x-.01,x+.01,y+h-.035,y+h-.02,Math.min(z,z+zo),Math.max(z,z+zo))}};
      for(const z of [L.c0+.07,L.c1-.07]){if(L.h0)rail(z,5,n-1);else rail(z,0,3)}}
     /* מעקה מרכזי בין המהלכים (מהתוכנית) */{const [a]=SR.mid,b=SR.pod[0][0];mb(SK,a+.05,b,y-.05,y+.02,SR.rl-.03,SR.rl+.03)}}
    else{

    for(const L of SR.lanes){const dir=Math.sign(L.ze-L.zs),len=Math.abs(L.ze-L.zs),RN=len/NS;
     for(let i=0;i<NS;i++){const za=L.zs+dir*i*RN,zb=za+dir*RN,z0=Math.min(za,zb),z1=Math.max(za,zb);let top=(i+1)*RS;if(top>1.56)top-=FF;/* מעל קו החיתוך — רואים את המהלך של הקומה שמתחת */
      const low=top>0?0:-FF;uvb(GR,L.x0,L.x1,y+top-RS,y+top,z0-.003,z1+.003,.5);mb(WHT,L.x0+.002,L.x1-.002,y+low,y+top-RS,z0,z1);for(const x of [L.x0+.006,L.x1-.006])mb(SK,x-.006,x+.006,y+top-.02,y+top+.07,z0,z1)}
     /* מאחז יד צינור אפור משני הצדדים (כמו ברכיב המאושר): על החלק העולה עד קו החיתוך, ועל המהלך היורד מהקומה שמתחת */
     const hTop=k=>{let t=(k+1)*RS;return t>1.56?t-FF:t};const rail=(x,kA,kB)=>{const zA=L.zs+dir*(kA+.5)*RN,zB=L.zs+dir*(kB+.5)*RN,hA=hTop(kA)+.9,hB=hTop(kB)+.9,Lh=Math.hypot(zB-zA,hB-hA);const c=new T.Mesh(new T.CylinderGeometry(.026,.026,Lh,12),HR);c.position.set(x,y+(hA+hB)/2,(zA+zB)/2);c.rotation.x=Math.atan2(zB-zA,hB-hA);c.castShadow=true;DIO.add(c);
      for(let k=kA;k<=kB;k+=2){const z=L.zs+dir*(k+.5)*RN,h=hTop(k)+.9,xo=x<(L.x0+L.x1)/2?-.045:.045;mb(HR,Math.min(x,x+xo),Math.max(x,x+xo),y+h-.035,y+h-.02,z-.01,z+.01)}};
     const kc=Math.floor(1.56/RS)-1;for(const x of [L.x0+.07,L.x1-.07]){rail(x,0,Math.max(1,kc-4));rail(x,kc+1,NS-1)}}
    /* תריס לבן 60×60 בקיר פיר הדיחוס — מול כל מהלך */{const LV=mt(0xf4f4f2,{roughness:.5}),LS=mt(0xdcdcd8,{roughness:.6});for(const L of SR.lanes){const O=SR.lanes[0]===L?SR.lanes[1]:SR.lanes[0],oc=(O.x0+O.x1)/2;let zc=(L.zs+L.ze)/2;
     let wx=Math.abs(L.x0-oc)<Math.abs(L.x1-oc)?L.x0:L.x1;const dd=wx===L.x0?1:-1;{const dir=Math.sign(L.ze-L.zs);zc=L.zs+dir*.45;}for(const r of (window.__WR||[])){const a=Math.min(r[0],r[1]),b=Math.max(r[0],r[1]);if(Math.min(r[2],r[3])<zc-.3&&Math.max(r[2],r[3])>zc+.3){const f=dd>0?b:a;if(Math.abs(f-wx)<.3&&(dd>0?f>wx:f<wx))wx=f}}/* dd = כיוון אל תוך המהלך */
     const A=Math.min(wx,wx+dd*.02),B=Math.max(wx,wx+dd*.02);mb(LV,A,B,y+.85,y+1.45,zc-.3,zc+.3);const C=wx+dd*.02;
     for(let k=0;k<9;k++){const h=y+.89+k*.062;mb(LS,Math.min(C,C+dd*.014),Math.max(C,C+dd*.014),h,h+.028,zc-.27,zc+.27)}}}
    }
    /* צנרת כיבוי אדומה בפינת הפודסט + חבקים + ברז שריפה + שלט "אש" */const [px,pz]=SR.pipe;const pc=new T.Mesh(new T.CylinderGeometry(.05,.05,1.6,16),RED);pc.position.set(px,y+.8,pz);DIO.add(pc);
    for(const h of [.5,1.4]){const cl=new T.Mesh(new T.CylinderGeometry(.058,.058,.03,16),STL);cl.position.set(px,y+h,pz);DIO.add(cl)}
    const vb=new T.Mesh(new T.CylinderGeometry(.03,.03,.22,12),RED);vb.rotation.x=Math.PI/2;vb.position.set(px,y+1.0,pz-.13);DIO.add(vb);const vv=new T.Mesh(new T.CylinderGeometry(.045,.045,.06,12),STL);vv.rotation.x=Math.PI/2;vv.position.set(px,y+1.0,pz-.24);DIO.add(vv);const wh=new T.Mesh(new T.CylinderGeometry(.05,.05,.012,16),RED);wh.position.set(px,y+1.22,pz-.13);DIO.add(wh);
    {const t=cv(100,180,g=>{g.fillStyle='#f2e25c';g.fillRect(0,0,100,180);g.fillStyle='#c2211a';g.font='800 40px Heebo,Arial';g.textAlign='center';g.fillText('אש',50,80);g.font='700 22px Arial';g.fillText('FIRE',50,125)});const sg=new T.Mesh(new T.PlaneGeometry(.1,.18),new T.MeshBasicMaterial({map:t}));sg.position.set(px-.03,y+1.48,pz-.25);sg.rotation.y=-Math.PI/2;sg.userData.ns=1;DIO.add(sg)}}}}
  const KX=CFG.kx||[],VX=CFG.vx||[];
  for(const n in P9.K){const ok=!KX.includes(+n);for(const [a,b,c,d] of P9.K[n]){const x0=cx(a),x1=cx(c),z0=cz(b),z1=cz(d);
   if(!ok||(FOC&&FOC.in4(x0,x1,z0,z1)&&!FOC.has(36)&&(ghostN(x0,x1,z0,z1,.9),1)) /* 1069: לפני הרכבת מטבח — רק קו המקום */){if(ok)continue;ghost(x0,x1,z0,z1,.9);continue}
   mb(mt(0xf4f2ec,{roughness:.5}),x0+.02,x1-.02,y,y+.86,z0+.02,z1-.02);mb(mt(0xb07a45,{roughness:.45}),x0,x1,y+.86,y+.9,z0,z1);{const L=Math.max(Math.abs(x1-x0),Math.abs(z1-z0));if(L>1.6){const hz=Math.abs(x1-x0)>Math.abs(z1-z0);const c1=hz?[(x0+x1)/2-.35,(z0+z1)/2]:[(x0+x1)/2,(z0+z1)/2-.35],c2=hz?[(x0+x1)/2+.45,(z0+z1)/2]:[(x0+x1)/2,(z0+z1)/2+.45];mb(mt(0x16181a,{roughness:.3}),c1[0]-.28,c1[0]+.28,y+.9,y+.915,c1[1]-.25,c1[1]+.25);mb(mt(0xc9ced2,{roughness:.2,metalness:.4}),c2[0]-.25,c2[0]+.25,y+.9,y+.91,c2[1]-.2,c2[1]+.2)}}}}
  for(const n in P9.V){const ok=!VX.includes(+n);for(const [a,b,c,d] of P9.V[n]){const x0=cx(a),x1=cx(c),z0=cz(b),z1=cz(d);
   if(!ok||(FOC&&FOC.in4(x0,x1,z0,z1)&&!FOC.has(41)&&(ghostN(x0,x1,z0,z1,.85),1)) /* 1069: לפני ארונות אמבטיה */){if(ok)continue;ghost(x0,x1,z0,z1,.85);continue}
   mb(mt(0x8b6a4a,{roughness:.6}),x0+.01,x1-.01,y,y+.8,z0+.01,z1-.01);mb(mt(0xffffff,{roughness:.2}),x0,x1,y+.8,y+.84,z0,z1);
   const sk=new T.Mesh(new T.CylinderGeometry(.16,.16,.01,20),mt(0xc9ced2,{roughness:.2,metalness:.3}));sk.scale.set(Math.min(1.4,Math.abs(x1-x0)/.4),1,Math.min(1,Math.abs(z1-z0)/.4));sk.position.set((x0+x1)/2,y+.845,(z0+z1)/2);DIO.add(sk)}}
  /* סקיצה 1060: כלים סניטריים מהתוכנית — ארון+כיור, אסלה, אמבטיה, מקלחון */
  const WH=mt(0xffffff,{roughness:.25}),CH=mt(0xc9ced2,{roughness:.2,metalness:.4});
  /* הצמדה לקירות: מרחק מכל צלע של הכלי לפני הקיר הקרוב (עם חפיפה) */
  const wallD=(x0,x1,z0,z1)=>{const R={xn:[9,0],xp:[9,0],zn:[9,0],zp:[9,0]};for(const r of window.__WR||[]){const oz=Math.min(z1,r[3])-Math.max(z0,r[2]),ox=Math.min(x1,r[1])-Math.max(x0,r[0]);
    if(oz>.05){if(r[1]<=x0+.06&&x0-r[1]<R.xn[0])R.xn=[x0-r[1],r[1]];if(r[0]>=x1-.06&&r[0]-x1<R.xp[0])R.xp=[r[0]-x1,r[0]]}if(ox>.05){if(r[3]<=z0+.06&&z0-r[3]<R.zn[0])R.zn=[z0-r[3],r[3]];if(r[2]>=z1-.06&&r[2]-z1<R.zp[0])R.zp=[r[2]-z1,r[2]]}}return R};
  const snapR=(x0,x1,z0,z1,lim)=>{const R=wallD(x0,x1,z0,z1);if(R.xn[0]<lim)x0=R.xn[1];if(R.xp[0]<lim)x1=R.xp[1];if(R.zn[0]<lim)z0=R.zn[1];if(R.zp[0]<lim)z1=R.zp[1];return[x0,x1,z0,z1,R]};
  const backOf=R=>Object.entries(R).sort((p,q)=>p[1][0]-q[1][0])[0];
  const grp=(face,dir,ca)=>{/* קבוצה מקומית: z=0 על פני הקיר, +z לכיוון החדר */const g=new T.Group();const r={xn:[1,0],xp:[-1,0],zn:[0,1],zp:[0,-1]}[dir];g.rotation.y=Math.atan2(r[0],r[1]);if(dir[0]=='x')g.position.set(face,y,ca);else g.position.set(ca,y,face);DIO.add(g);return g};
  const lb=(g,m,w,h,d,px,py,pz)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const lc=(g,m,r0,r1,h,px,py,pz,sx,sz)=>{const o=new T.Mesh(new T.CylinderGeometry(r0,r1,h,28),m);o.scale.set(sx||1,1,sz||1);o.position.set(px,py,pz);o.castShadow=true;g.add(o);return o};
  for(const [k,n,a,b,c,d] of P9.S||[]){let x0=Math.min(cx(a),cx(c)),x1=Math.max(cx(a),cx(c)),z0=Math.min(cz(b),cz(d)),z1=Math.max(cz(b),cz(d)),mx=(x0+x1)/2,mz=(z0+z1)/2,w=x1-x0,dz=z1-z0;
   if(FOC&&FOC.in4(x0,x1,z0,z1)&&!FOC.has(k=='t'?12:k=='v'?41:47)){ghostN(x0,x1,z0,z1,k=='t'?.55:.85);continue} /* 1069: כלים לפי השלב — אמבטיה מריצוף רטובים, אסלה ומקלחון מהתקנת ברזים */
   if(k=='v'){if(VX.includes(n)){ghost(x0,x1,z0,z1,.85);continue}{const R=wallD(x0,x1,z0,z1),[dr,[dd,fc]]=backOf(R);if(dd<.3){const sh={xn:()=>{x1+=fc-x0;x0=fc},xp:()=>{x0+=fc-x1;x1=fc},zn:()=>{z1+=fc-z0;z0=fc},zp:()=>{z0+=fc-z1;z1=fc}}[dr];sh&&sh();mx=(x0+x1)/2;mz=(z0+z1)/2}}mb(mt(0x8b6a4a,{roughness:.6}),x0+.01,x1-.01,y,y+.8,z0+.01,z1-.01);mb(mt(0xffffff,{roughness:.2}),x0,x1,y+.8,y+.84,z0,z1);const sk=new T.Mesh(new T.CylinderGeometry(.16,.16,.01,20),CH);sk.scale.set(Math.min(1.3,w/.4),1,Math.min(1.3,dz/.4));sk.position.set(mx,y+.845,mz);DIO.add(sk)}
   else if(k=='t'){/* אמבטיה: ממלאת את הנישה מקיר לקיר */const [X0,X1,Z0,Z1]=snapR(x0,x1,z0,z1,.35);const W2=X1-X0,D2=Z1-Z0,lng=W2>D2;mb(WH,X0,X1,y,y+.55,Z0,Z1);
    mb(mt(0xe9f1f4,{roughness:.12}),X0+.07,X1-.07,y+.3,y+.552,Z0+.07,Z1-.07);const R=wallD(X0,X1,Z0,Z1);const f=new T.Mesh(new T.CylinderGeometry(.022,.022,.16,12),CH);const ex=lng?(R.xn[0]<R.xp[0]?X0+.12:X1-.12):(X0+X1)/2,ez=lng?(Z0+Z1)/2:(R.zn[0]<R.zp[0]?Z0+.12:Z1-.12);f.position.set(ex,y+.68,ez);DIO.add(f);mb(CH,ex-.05,ex+.05,y+.75,y+.78,ez-.05,ez+.05)}
   else if(k=='w'){(window.__WCs=window.__WCs||[]).push([n,mx,y,mz]);/* אסלה תלויה + ניאגרה סמויה (קופסת גבס) + לחצן הדחה, גב צמוד לקיר */const R=wallD(x0,x1,z0,z1),[dir,[dd,face]]=backOf(R);const ca=dir[0]=='x'?mz:mx;const g=grp(face,dir,ca);
    lb(g,mt(0xf3f1ec,{roughness:.6}),.62,1.12,.2,0,.56,.1);lb(g,CH,.24,.15,.012,0,.98,.206);lb(g,mt(0xe8eaec,{roughness:.25}),.1,.11,.014,-.055,.98,.212);lb(g,mt(0xe8eaec,{roughness:.25}),.1,.11,.014,.055,.98,.212);
    lc(g,WH,.19,.15,.3,0,.27,.44,1,1.45);lb(g,WH,.34,.3,.14,0,.27,.27);lc(g,mt(0xffffff,{roughness:.2}),.2,.2,.035,0,.437,.45,1,1.42);lc(g,mt(0xf7f7f5,{roughness:.2}),.2,.2,.025,0,.47,.44,.98,1.38)}
   else if(k=='s'){/* מקלחון: מגש מקיר לקיר, זכוכית רק בצדדים הפתוחים, דלת הזזה, ראש גשם על הקיר */const [X0,X1,Z0,Z1,R]=snapR(x0,x1,z0,z1,.35);mb(WH,X0,X1,y,y+.05,Z0,Z1);mb(mt(0xd5e3ea,{roughness:.1}),X0+.04,X1-.04,y+.05,y+.055,Z0+.04,Z1-.04);
    const GL=mt(0xbfe3ee,{transparent:true,opacity:.28,roughness:.05,depthWrite:false}),PR=mt(0xc9ced2,{roughness:.2,metalness:.6});const R2=wallD(X0,X1,Z0,Z1),op=k2=>R2[k2][0]>.08;
    if(op('zn')){mb(GL,X0,X1,y+.05,y+1.55,Z0,Z0+.012);mb(PR,X0,X1,y+1.53,y+1.55,Z0-.004,Z0+.016)}if(op('zp')){mb(GL,X0,X1,y+.05,y+1.55,Z1-.012,Z1);mb(PR,X0,X1,y+1.53,y+1.55,Z1-.016,Z1+.004)}
    if(op('xn')){mb(GL,X0,X0+.012,y+.05,y+1.55,Z0,Z1);mb(PR,X0-.004,X0+.016,y+1.53,y+1.55,Z0,Z1)}if(op('xp')){mb(GL,X1-.012,X1,y+.05,y+1.55,Z0,Z1);mb(PR,X1-.016,X1+.004,y+1.53,y+1.55,Z0,Z1)}
    const [wd,[,wf]]=backOf(R2);const sx=wd[0]=='x'?wf+(wd=='xn'?.05:-.05):(X0+X1)/2,sz=wd[0]=='z'?wf+(wd=='zn'?.05:-.05):(Z0+Z1)/2;const hd=new T.Mesh(new T.CylinderGeometry(.11,.11,.015,20),CH);hd.position.set(wd[0]=='x'?wf+(wd=='xn'?.16:-.16):sx,y+1.5,wd[0]=='z'?wf+(wd=='zn'?.16:-.16):sz);DIO.add(hd);mb(CH,sx-.04,sx+.04,y+1.0,y+1.12,sz-.04,sz+.04)}}

 }

 if(CFG.walls&&Z===ZT){/* סקיצה 1060: מרפסות + מספר דירה על הרצפה */
  const ftx=(t,sub,col,x,z,w,h,hy,rot)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');if(t=='מרפסת'){g.fillStyle='rgba(255,252,240,.82)';g.beginPath();g.roundRect?g.roundRect(14,58,484,140,40):g.rect(14,58,484,140);g.fill()}g.textAlign='center';g.textBaseline='middle';g.font='900 '+(t.length>4?118:150)+'px Heebo,Arial';g.lineWidth=14;g.strokeStyle='rgba(255,255,255,.9)';g.strokeText(t,256,sub?110:128);g.fillStyle=col;g.fillText(t,256,sub?110:128);if(sub){g.font='800 58px Heebo,Arial';g.lineWidth=10;g.strokeText(sub,256,215);g.fillText(sub,256,215)}const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=ANI;const m=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false});m.userData.own=1;const pg=new T.PlaneGeometry(w,h);pg.rotateX(-Math.PI/2);if(rot)pg.rotateY(-Math.PI/2);const me=new T.Mesh(pg,m);me.position.set(x,y+(hy||.07),z);me.renderOrder=3;me.userData.ns=1;me.userData.up=rot?[1,0]:[0,-1] /* 1070: כיוון "למעלה" של הטקסט — מתהפך כשמסתכלים מהצד השני */;DIO.add(me)};
  const cu=x=>(x*2.13571-23)/2960,cvv=v=>(v*2.13571-36)/2888;
  const BAL=BNO==2?[[490,700,20,205,4],[705,925,20,205,0],[12,200,665,758,4],[12,200,765,858,3],[1305,1390,505,600,0],[1305,1390,615,770,1],[490,700,1170,1385,3],[705,930,1170,1385,2]]:[[480,695,22,165,4],[712,925,22,165,0],[12,200,667,750,4],[12,200,762,848,3],[1310,1388,532,612,0],[1310,1390,622,750,1],[475,700,1215,1385,3],[712,935,1215,1385,2]];
  const bm=new T.MeshStandardMaterial({color:0xffffff,map:window.__tiB,roughness:.6});bm.userData.own=1;
  for(const [a,b,c,d,k] of BAL){const x0=U2X(cu(b)),x1=U2X(cu(a)),z0=V2Z(cvv(d)),z1=V2Z(cvv(c));const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y+.02,(z0+z1)/2);const uv=g.attributes.uv,P=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,P.getX(i)/2,P.getZ(i)/2);const me=new T.Mesh(g,bm);me.receiveShadow=true;const an=apts[k];me.userData.z=an?{n:an.n}:null;DIO.add(me);if(an)ZPICK.push(me);
   const w=Math.abs(x1-x0),h=Math.abs(z1-z0),nar=h>w*.9,L=Math.max(1.9,Math.min((nar?h:w)*.92,3.2));ftx('מרפסת','',"#5a4526",(x0+x1)/2,(z0+z1)/2,L,L/2,.04,nar)}
  const TC={0:'#b07d12',1:'#2f6fae',2:'#3f8a2c',3:'#b8443a',4:'#6f4bb8'};
  for(const z of ZT){if(z.i=='L')continue;const a=apts[z.i];if(!a)continue;const NP=(BNO==2?{0:[1050,180],1:[1150,640],2:[800,1000],3:[330,1190],4:[330,200]}:{0:[1040,190],1:[1075,725],2:[950,1115],3:[330,1255],4:[345,240]})[z.i];ftx(String(a.n),'דירה',TC[z.i],U2X(cu(NP[0])),V2Z(cvv(NP[1])),3.3,1.65,.09)}
  ftx('לובי','','#3c3f42',U2X(cu(BNO==2?715:690)),V2Z(cvv(BNO==2?704:645)),2.2,1.1,.1);{}
 }
 DIO.traverse(o=>{if(o.isMesh&&!o.userData.ns){o.castShadow=true;o.receiveShadow=true}})}

// ---------- מצב תצוגה ----------
let OPEN=null,CUT=0,CUTG=0;
function applyMode(){SK=skInfo();const sk=MODE=='today'&&SK;
 for(const m of MESHES){const k=m.userData.k;m.visible=!(sk&&SKHIDE[k]);m.userData.base=sk&&SKM[k]?SKM[k]:M[k]}
 FG.forEach((g,f)=>{g.visible=!sk||(f<SK.cur)});if(sk&&SK.cur<=PH)FG[RF].visible=false;
 FEN.visible=!!sk;SKG.visible=!!sk;if(sk)buildSkel();else clear(SKG);
 const md=q('.fcd-md');md.innerHTML=SK?'<button data-m="today" class="'+(MODE=='today'?'on':'')+'">היום · שלד</button><button data-m="fin" class="'+(MODE=='fin'?'on':'')+'">בסיום</button>':'';
 q('.fcd-ttl small').textContent=SK&&MODE=='today'?'שלד: קומה '+(SK.cur==0?'קרקע':SK.cur)+' בעבודה · לפי סימוני מנהל העבודה':(CFG.sub||'לפי הצילומים והתוכניות · ≈');
 setCut(CUT);R.shadowMap.needsUpdate=true;dirty=true}
function setCut(c){CUT=c;const f=OPEN;
 FG.forEach((g,i)=>{const above=f!=null&&i>f;g.position.y=above?c*38:0;
  g.children.forEach(m=>{const base=m.userData.base||M[m.userData.k];if(above&&c>0){const gm=ghost(m.userData.k);gm.map=base.map;gm.color.copy(base.color);gm.opacity=Math.max(0,1-c*1.1);m.material=gm;m.castShadow=false}else{m.material=base;m.castShadow=!['pave','earth','asph','glass','shop','mesh'].includes(m.userData.k)}});
  const bv=!(MODE=='today'&&SK)||i<SK.cur;g.visible=(f!=null&&i==f)?(c<.02&&bv):bv})
 SKG.position.y=(f!=null&&MODE=='today'&&SK)?c*38:0;DIO.visible=f!=null&&c>.02;dirty=true}

// ---------- מצלמה ----------
const VIEWS={front:{yaw:-.22,pit:.06,dist:104,ty:30},photo:{yaw:.16,pit:-.5,dist:64,ty:43},corner:{yaw:-.8,pit:.2,dist:88,ty:29},street:{yaw:.42,pit:.1,dist:46,ty:11},roof:{yaw:.6,pit:.42,dist:56,ty:52},trees:{yaw:.22,pit:.06,dist:46,ty:5}};
let V=Object.assign({},VIEWS[CFG.view]||VIEWS.front),goal=null,dirty=true,dead=false;
const tgt=new T.Vector3();
function place(){const TX=V.tx||0,TZ=V.tz||0;tgt.set(TX,V.ty,TZ);const c=Math.cos(V.pit);cam.position.set(TX+V.dist*Math.sin(V.yaw)*c,V.ty+V.dist*Math.sin(V.pit),TZ+V.dist*Math.cos(V.yaw)*c);if(cam.position.y<1.6)cam.position.y=1.6;cam.lookAt(tgt)}
function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?55:42;cam.updateProjectionMatrix();dirty=true}
const RO=window.ResizeObserver?new ResizeObserver(resize):null;if(RO)RO.observe(host);addEventListener('resize',resize);resize();
const pts=new Map();let drag=null,pinch=null,mid=null,mv=0,multi=false;
const hint=q('.fcd-hint'),hideHint=()=>hint.classList.add('gone');
host.addEventListener('pointerdown',e=>{if(!pts.size){mv=0;multi=false}try{host.setPointerCapture(e.pointerId)}catch(x){}pts.set(e.pointerId,[e.clientX,e.clientY]);goal=null;if(pts.size==1)drag=[e.clientX,e.clientY];if(pts.size==2){multi=true;const v=[...pts.values()];pinch=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);mid=(v[0][1]+v[1][1])/2}});
host.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pts.size==2&&pinch){const v=[...pts.values()],d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]),m=(v[0][1]+v[1][1])/2;V.dist=Math.max(14,Math.min(170,V.dist*pinch/d));pinch=d;V.ty=Math.max(2,Math.min(66,V.ty+(m-mid)*V.dist*.0025));mid=m;dirty=true;hideHint();return}
 if(drag){const dx=e.clientX-drag[0],dy=e.clientY-drag[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv<8)return;V.yaw-=dx*.006;V.pit=Math.max(-.35,Math.min(1.4,V.pit+dy*.004));drag=[e.clientX,e.clientY];dirty=true;hideHint()}});
const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(!pts.size&&!multi&&mv<8&&e.type=='pointerup')tap(e.clientX,e.clientY);if(pts.size<2)pinch=null;if(!pts.size)drag=null;else{const v=[...pts.values()][0];drag=[v[0],v[1]]}};
host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
host.addEventListener('wheel',e=>{e.preventDefault();V.dist=Math.max(14,Math.min(170,V.dist*(1+Math.sign(e.deltaY)*.08)));dirty=true},{passive:false});
ROOT.querySelectorAll('.fcd-vw button').forEach(b=>b.onclick=()=>{ROOT.querySelectorAll('.fcd-vw button').forEach(x=>x.classList.toggle('on',x==b));if(OPEN!=null)closeFloor(1);goal=Object.assign({},VIEWS[b.dataset.v]);hideHint()});
q('.fcd-md').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;MODE=b.dataset.m;if(OPEN!=null)closeFloor(1);applyMode()});
q('.fcd-x').onclick=()=>{q('.fcd-sh').classList.remove('on');closeFloor()};
setTimeout(hideHint,4500);

// ---------- נגיעה ----------
const BB=new T.Box3(new T.Vector3(-W/2-.4,0,-D/2-.4),new T.Vector3(W/2+.4,TOP,D/2+.4)),RC=new T.Raycaster(),HV=new T.Vector3();
function tap(cx,cy){const r=host.getBoundingClientRect();RC.setFromCamera(new T.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),cam);
 if(OPEN!=null&&CUT>.5){const h=RC.intersectObjects(ZPICK,false)[0];if(h){const z=h.object.userData.z,go=()=>{if(z.L!=null)CFG.onLobby&&CFG.onLobby(z.L);else CFG.onApt&&CFG.onApt(z.n,OPEN)};if(CFG.sk){for(const m of ZPICK){const same=JSON.stringify(m.userData.z)==JSON.stringify(z);if(!m.userData.m0)m.userData.m0=m.material;if(same){const hm=m.userData.m0.clone();hm.userData.own=1;hm.emissive=new T.Color(0x22a05f);hm.emissiveIntensity=.8;m.material=hm}else m.material=m.userData.m0}dirty=true;CFG.onPick&&CFG.onPick(z);setTimeout(go,550)}else go();return}}
 const h=RC.ray.intersectBox(BB,HV);if(!h){if(OPEN!=null)closeFloor();return}
 const f=h.y<GH?0:Math.min(PH,Math.floor((h.y-GH)/FH)+1);
 if(OPEN!=null&&f>=OPEN){const hh=RC.intersectObjects(ZPICK,false)[0];if(!hh)closeFloor();return}
 openFloor(f)}
function sheet(f){const fd=(DATA.fl||{})[f]||{},apts=fd.apts||[],sk=MODE=='today'&&SK;
 q('.fcd-sT').textContent=f==0?'קומת קרקע':'קומה '+f;
 let sub=f==0?(PH==17?'חנויות · לובי ראשי · דירות גן':'לובי ראשי · דירת גן'):f==PH?'פנטהאוזים':apts.length+' דירות';let h='';
 if(sk&&f>=SK.cur){const els=SK.fl[f]||[];sub='שלד · '+(f==SK.cur?'בעבודה':'עוד לא התחיל');
  h+='<div class="fcd-sk">'+(els.length?els.map(e=>{const st=elSt(e);return '<div><b>'+esc(e.n)+'</b><span class="l'+st.lv+'">'+(st.lv==4?'✓ יצוק':st.lv==3?'יצוק · תבנית עדיין':st.nx?esc(st.nx):'—')+'</span></div>'}).join(''):'<div class="mu">אין סימונים לקומה הזאת</div>')+'</div>'}
 else{h+='<div class="fcd-ap">'+(f>=1?'<button data-l="'+f+'"><b>לובי קומה '+f+'</b><small>שטח משותף</small></button>':'')+apts.map(a=>'<button data-n="'+a.n+'"><b>דירה '+a.n+'</b><small>'+(a.typ?a.typ+' · ':'')+(a.pc!=null?(a.pc|0)+'%':esc(a.stg||''))+'</small></button>').join('')+'</div>'} /* 984 (יהב): שורה אחת נמוכה — ההדמיה נשארת גלויה */
 {const L=(DATA.wk||{})[f];if(L&&L.length){const tot=L.reduce((a,x)=>a+(+x.n||0),0);h='<div class="fcd-wk">ביומן היום'+(tot?': '+tot+' פועלים':'')+' — '+esc(L.map(x=>(x.n?x.n+' ':'')+x.tr).join(', '))+'</div>'+h}}
 q('.fcd-sS').textContent=sub;const B=q('.fcd-sB');B.innerHTML=h;
 B.querySelectorAll('button[data-n]').forEach(b=>b.onclick=()=>CFG.onApt&&CFG.onApt(+b.dataset.n,f));
 B.querySelectorAll('button[data-l]').forEach(b=>b.onclick=()=>CFG.onLobby&&CFG.onLobby(+b.dataset.l));
 q('.fcd-sh').classList.add('on')}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let anim=null,saveV=null,HOMEG=null; /* A18 (Codex 7840917885): מבט הפתיחה של החתך — "מבט כללי" חוזר אליו */
function openFloor(f){hideHint();f=Math.max(0,Math.min(PH,f|0));if(MODE=='today'&&SK&&f>=SK.cur){if(OPEN!=null)closeFloor();sheet(f);return}if(OPEN!=null&&OPEN!=f)setCut(0);OPEN=f;buildDio(f);sheet(f);
 if(!saveV)saveV=Object.assign({},V);goal={yaw:CFG.walls?0:V.yaw,pit:CFG.walls?1.32:.95,dist:MOB?(CFG.walls?46:50):44,ty:yF(f)-(MOB?8:3)};HOMEG=Object.assign({},goal);anim={from:CUT,to:1,t0:performance.now()};CUTG=1}
/* 1067 (יהב 4.12): "מבט על" מתוך דירה — הקומה כולה (שכנים, לובי, חזית), עם זום על הדירה */
function focusApt(n,d){const bx=new T.Box3();let k=0;ZPICK.forEach(m=>{if(m.userData.z&&String(m.userData.z.n)==String(n)){bx.expandByObject(m);k++}});if(!k)return false;const c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3());if(V.tx==null)V.tx=0;if(V.tz==null)V.tz=0;goal={yaw:V.yaw,pit:1.05,dist:d||Math.max(14,Math.max(sz.x,sz.z)*(MOB?2.4:2)),ty:c.y,tx:c.x,tz:c.z};HOMEG=Object.assign({},goal);dirty=true;return true}
function closeFloor(quick){if(OPEN==null)return;q('.fcd-sh').classList.remove('on');CUTG=0;anim={from:CUT,to:0,t0:performance.now(),end:1};if(saveV&&!quick)goal=saveV;saveV=null;HOMEG=null;if(quick){setCut(0);OPEN=null;clear(DIO);ZPICK.length=0;anim=null;R.shadowMap.needsUpdate=true}}

// ---------- לולאה ----------
function loop(){if(dead)return;requestAnimationFrame(loop);
 if(anim){const k=Math.min(1,(performance.now()-anim.t0)/650),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;setCut(anim.from+(anim.to-anim.from)*e);if(k>=1){if(anim.end){OPEN=null;clear(DIO);ZPICK.length=0;setCut(0)}anim=null;R.shadowMap.needsUpdate=true}}
 if(window.__dbgV){goal=null;V=Object.assign({},window.__dbgV);window.__dbgV=null;dirty=true} if(goal){let done=true;for(const k in goal){const d=goal[k]-V[k];if(Math.abs(d)>1e-3){V[k]+=d*.12;done=false}}if(done){V=Object.assign({},goal);goal=null}dirty=true}
 if(WKT.length){const t=performance.now();if(t-(WKT.t||0)>66){WKT.t=t;wkTick(t);dirty=true}}if(!dirty)return;dirty=false;place();try{const fw=cam.getWorldDirection(new T.Vector3());DIO.children.forEach(m=>{const u=m.userData&&m.userData.up;if(u)m.rotation.y=(u[0]*fw.x+u[1]*fw.z)<0?Math.PI:0})}catch(e){} /* 1070 (יהב 4.12): כתובות הרצפה תמיד קריאות, לא הפוכות */R.render(scene,cam);FCD.frames=(FCD.frames||0)+1}
/* 932 (יהב): יומן העבודה של היום על החזית — פועלים בווסטים במרפסות של הקומה שרשומה ביומן + תווית כמה ומי. data.wk = {קומה:[{tr,n}]} */
const WKM={v1:new T.MeshStandardMaterial({color:0xff7a1a,roughness:.7}),v2:new T.MeshStandardMaterial({color:0xe6d21e,roughness:.7}),pn:new T.MeshStandardMaterial({color:0x34404c,roughness:.9}),sk:new T.MeshStandardMaterial({color:0xc69a74,roughness:.8}),hm:new T.MeshStandardMaterial({color:0xf5f5f0,roughness:.5})};
/* 937 (יהב): פועלים איכותיים — גוף חלק בפרופורציות אמיתיות, פנים, קסדה עם מצחייה, ווסט עם פסים מחזירי אור, כפפות, חגורת כלים ומגפיים. 6 סוגים קבועים לפי עבודה, עם תנועת עבודה עדינה */
const MW=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r==null?.75:r,metalness:m||0});
const WKX={skin:MW(0xc89a76,.6),skin2:MW(0x9a6b4c,.6),pants:MW(0x1c2530,.9),shirt:MW(0x283646,.85),vY:MW(0xe8e02a,.55),vO:MW(0xff6a13,.55),refl:MW(0xe9eef2,.25,.4),boot:MW(0x3b2a1e,.7),glove:MW(0x6d5a3e,.85),belt:MW(0x4a3424,.7),hatW:MW(0xf4f4f0,.35),hatY:MW(0xf1d21c,.35),hair:MW(0x2a211c,.9),eye:new T.MeshBasicMaterial({color:0x161616}),steel:MW(0xcfd5da,.35,.6),wood:MW(0x8a6236,.7),grn:MW(0x1d7a3e,.5),dark:MW(0x2c3238,.5,.3),bucket:MW(0xe0e3e6,.6),brush:MW(0xc9a25a,.9)};
function lath(pts,mat,seg){const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||18);const m=new T.Mesh(g,mat);m.castShadow=true;return m}
function limbM(r0,r1,L,mat){/* איבר חלק: גליל מעוגל בקצוות */const pts=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pts.push([r0*Math.sin(a),-r0*Math.cos(a)+r0])}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pts.push([r1*Math.cos(a),L-r1+r1*Math.sin(a)])}const m=lath(pts,mat,14);return m}
const WKT=[];/* פועלים לאנימציה */
function man(x,y,z,i,rot){
 const ty=i%6,g=new T.Group(),VS=i%2?WKX.vY:WKX.vO,SK=i%3==2?WKX.skin2:WKX.skin,add=(o,px,py,pz)=>{o.position.set(px||0,py||0,pz||0);o.castShadow=true;g.add(o);return o};
 /* רגליים ומגפיים */
 const legs=[];for(const s of [-1,1]){const lg=new T.Group();lg.position.set(s*.1,.95,0);lg.rotation.z=s*.035;const L=lath([[0,0],[.06,0],[.068,.06],[.066,.2],[.072,.32],[.07,.42],[.082,.6],[.092,.78],[.094,.86],[0,.9]],WKX.pants,16);L.position.y=-.9;lg.add(L);const bt=lath([[0,0],[.075,0],[.08,.03],[.075,.11],[.06,.12],[0,.12]],WKX.boot,14);bt.scale.set(1,1,1.6);bt.position.set(0,-.95,.04);lg.add(bt);g.add(lg);legs.push(lg)}
 /* אגן, חגורת כלים, גוף (חולצה), ווסט עם פסים */
 add(lath([[0,0],[.17,0],[.18,.06],[.17,.14],[0,.14]],WKX.pants),0,.88,0);
 add(lath([[0,0],[.185,0],[.19,.06],[0,.06]],WKX.belt),0,.96,0);add(new T.Mesh(new T.BoxGeometry(.11,.12,.06),WKX.belt),.13,.93,.1);
 add(lath([[0,0],[.17,0],[.18,.14],[.2,.3],[.22,.42],[.2,.5],[.1,.55],[0,.56]],WKX.shirt),0,.97,0).scale.set(1,1,.68);
 const vest=add(lath([[0,0],[.178,0],[.19,.14],[.21,.3],[.228,.42],[.205,.48],[.11,.53],[0,.535]],VS),0,1.0,0);vest.scale.set(1,1,.71);
 for(const [yy,rr] of [[1.12,.196],[1.27,.218]]){const b=add(lath([[0,0],[rr,0],[rr,.035],[0,.035]],WKX.refl),0,yy,0);b.scale.set(1.02,1,.73)}
 /* צוואר וראש */
 add(limbM(.05,.05,.09,SK),0,1.5,0);
 const hd=new T.Group();hd.position.set(0,1.6,0);g.add(hd);const head=new T.Mesh(new T.SphereGeometry(.105,20,16),SK);head.scale.set(.92,1.12,1);head.castShadow=true;hd.add(head);
 const jaw=new T.Mesh(new T.SphereGeometry(.08,14,10),SK);jaw.position.set(0,-.06,.025);jaw.scale.set(1,.8,1);hd.add(jaw);
 const nose=new T.Mesh(new T.ConeGeometry(.018,.045,8),SK);nose.rotation.x=Math.PI/2;nose.position.set(0,.0,.105);hd.add(nose);
 for(const s of [-1,1]){const e=new T.Mesh(new T.SphereGeometry(.013,8,6),WKX.eye);e.position.set(s*.036,.025,.094);hd.add(e);const br=new T.Mesh(new T.BoxGeometry(.035,.008,.01),WKX.hair);br.position.set(s*.036,.048,.097);hd.add(br);const ear=new T.Mesh(new T.SphereGeometry(.022,8,6),SK);ear.scale.set(.5,1,.8);ear.position.set(s*.097,0,0);hd.add(ear)}
 {const hr=new T.Mesh(new T.SphereGeometry(.108,16,12,0,6.283,0,2.0),WKX.hair);hr.position.set(0,.0,-.012);hr.scale.set(.95,1.1,1);hd.add(hr)}
 const HT=i%4==1?WKX.hatY:WKX.hatW,hat=new T.Mesh(new T.SphereGeometry(.125,20,12,0,6.283,0,1.5),HT);hat.position.y=.035;hat.scale.set(1,.92,1.08);hat.castShadow=true;hd.add(hat);
 const brim=new T.Mesh(new T.CylinderGeometry(.14,.145,.012,24),HT);brim.position.set(0,.04,.03);brim.scale.set(1,1,1.18);hd.add(brim);const rdg=new T.Mesh(new T.BoxGeometry(.03,.02,.2),HT);rdg.position.set(0,.15,0);hd.add(rdg);
 /* ידיים: כתף ← מרפק ← כפפה, עם כלי לפי הסוג */
 const arms=[];for(const s of [-1,1]){const sh=new T.Group();sh.position.set(s*.225,1.42,0);g.add(sh);const sb=new T.Mesh(new T.SphereGeometry(.066,12,10),WKX.shirt);sb.castShadow=true;sh.add(sb);const up=limbM(.058,.05,.3,WKX.shirt);up.rotation.x=Math.PI;sh.add(up);const el=new T.Group();el.position.y=-.27;const elb=new T.Mesh(new T.SphereGeometry(.05,10,8),WKX.shirt);el.add(elb);sh.add(el);const fa=limbM(.05,.04,.27,WKX.shirt);fa.rotation.x=Math.PI;fa.position.y=.02;el.add(fa);const hn=new T.Mesh(new T.SphereGeometry(.05,10,8),WKX.glove);hn.scale.set(.85,1.1,.7);hn.position.y=-.3;el.add(hn);const hand=new T.Group();hand.position.y=-.31;el.add(hand);arms.push({sh,el,hand,s})}
 const R=arms[1],Lf=arms[0],tool=new T.Group();R.hand.add(tool);
 if(ty==0){/* טייח: מאלג' מול הקיר */R.sh.rotation.set(-1.9,0,.15);R.el.rotation.x=-.5;const pl=new T.Mesh(new T.BoxGeometry(.12,.01,.26),WKX.steel);pl.position.set(0,-.04,.06);const hdl=new T.Mesh(new T.CylinderGeometry(.015,.015,.1,8),WKX.wood);hdl.position.set(0,0,.02);tool.add(pl,hdl);Lf.sh.rotation.set(-.5,0,-.15);Lf.el.rotation.x=-.9;const hawk=new T.Mesh(new T.BoxGeometry(.26,.01,.26),WKX.steel);hawk.position.y=-.02;Lf.hand.add(hawk)}
 else if(ty==1){/* מברגה */R.sh.rotation.set(-1.25,0,.1);R.el.rotation.x=-.35;const bd=new T.Mesh(new T.BoxGeometry(.07,.1,.2),WKX.grn);bd.position.set(0,0,.06);const gr=new T.Mesh(new T.BoxGeometry(.05,.13,.06),WKX.dark);gr.position.set(0,-.08,0);const bt=new T.Mesh(new T.BoxGeometry(.07,.05,.08),WKX.dark);bt.position.set(0,-.16,0);const bit=new T.Mesh(new T.CylinderGeometry(.008,.004,.1,6),WKX.steel);bit.rotation.x=Math.PI/2;bit.position.z=.21;tool.add(bd,gr,bt,bit);Lf.sh.rotation.set(-.2,0,-.1);Lf.el.rotation.x=-.4}
 else if(ty==2){/* פטיש */R.sh.rotation.set(-2.3,0,.2);R.el.rotation.x=-.7;const hd2=new T.Mesh(new T.CylinderGeometry(.016,.016,.3,8),WKX.wood);hd2.rotation.x=Math.PI/2;hd2.position.z=.12;const hh=new T.Mesh(new T.BoxGeometry(.05,.05,.13),WKX.dark);hh.rotation.y=Math.PI/2;hh.position.z=.27;tool.add(hd2,hh);Lf.sh.rotation.set(-.9,0,-.2);Lf.el.rotation.x=-.6}
 else if(ty==3){/* דלי ביד שמאל */Lf.sh.rotation.set(0,0,-.12);const bk=lath([[0,0],[.1,0],[.12,.22],[.115,.22],[.095,.01],[0,.01]],WKX.bucket);bk.position.y=-.26;Lf.hand.add(bk);const hb=new T.Mesh(new T.TorusGeometry(.1,.006,6,16,Math.PI),WKX.dark);hb.position.y=-.04;Lf.hand.add(hb);R.sh.rotation.set(.15,0,.12);R.el.rotation.x=-.25}
 else if(ty==4){/* מטאטא — ניקיון */R.sh.rotation.set(-.6,0,.05);R.el.rotation.x=-.6;Lf.sh.rotation.set(-.9,0,-.05);Lf.el.rotation.x=-.3;tool.rotation.x=1.2;const st=new T.Mesh(new T.CylinderGeometry(.012,.012,1.3,8),WKX.wood);st.position.set(0,-.45,.12);st.rotation.x=.28;tool.add(st);const br=new T.Mesh(new T.BoxGeometry(.34,.06,.09),WKX.brush);br.position.set(0,-1.05,.3);tool.add(br)}
 else{/* קרש על הכתף */R.sh.rotation.set(-2.6,0,.35);R.el.rotation.x=-1.6;const pk=new T.Mesh(new T.BoxGeometry(.05,.1,2.2),WKX.wood);pk.position.set(.23,1.66,.1);pk.rotation.y=.12;pk.castShadow=true;g.add(pk);Lf.sh.rotation.set(-.15,0,-.08);Lf.el.rotation.x=-.3}
 g.position.set(x,y,z);g.rotation.y=rot+((i*.37)%1-.5)*.6;g.userData.wk={ty,R,Lf,hd,ph:i*1.7,b:{rx:R.sh.rotation.x,ex:R.el.rotation.x,lx:Lf.sh.rotation.x}};WKT.push(g);return g}
function wkTick(t){/* תנועת עבודה עדינה */for(let k=WKT.length-1;k>=0;k--){const g=WKT[k];if(!g.parent){WKT.splice(k,1);continue}const u=g.userData.wk,s=Math.sin(t*.0034+u.ph),f=Math.sin(t*.0062+u.ph);
  if(u.ty==0){u.R.sh.rotation.x=u.b.rx+s*.18;u.R.sh.rotation.z=.15+f*.08}else if(u.ty==1){u.R.el.rotation.x=u.b.ex+f*.03}else if(u.ty==2){u.R.el.rotation.x=u.b.ex+Math.max(0,s)*.9}else if(u.ty==4){u.R.sh.rotation.x=u.b.rx+s*.25;u.Lf.sh.rotation.x=u.b.lx+s*.2}else u.hd.rotation.y=s*.25}}
function buildWk(){FG.forEach(g=>{for(let i=g.children.length-1;i>=0;i--)if(g.children[i].userData.wk){const c=g.children[i];g.remove(c);c.traverse(o=>{if(o.isSprite&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}});
 const W0=DATA.wk||{};for(const f in W0){const fi=+f,L=W0[f]||[];if(!(fi>=0&&fi<=PH)||!FG[fi]||!L.length)continue;const tot=L.reduce((a,x)=>a+(+x.n||0),0),n=Math.min(14,tot||L.length),y=yF(fi)+.02,grp=new T.Group();grp.userData.wk=1;
  for(let i=0;i<n;i++){const bk=i>=7,k=bk?i-7:i;grp.add(man(-3+(k%7),y,(bk?-D/2+1.05:D/2-1.05)+(k%2?(bk?.35:-.35):0),i,bk?Math.PI:0))}
  /* 961 (יהב): בלי תווית "N פועלים" על החזית — רואים רק את הפועלים עצמם */FG[fi].add(grp)}
 R.shadowMap.needsUpdate=true;dirty=true}
let SKSEEN=!!skInfo();MODE=SKSEEN?'today':'fin';applyMode();try{buildWk()}catch(e){}
R.shadowMap.needsUpdate=true;loop();
return{
 refresh(d){DATA=d||DATA;try{buildWk()}catch(e){}const si=skInfo();if(!si&&MODE=='today')MODE='fin';if(si&&!SKSEEN)MODE='today';SKSEEN=!!si;applyMode();if(OPEN!=null){buildDio(OPEN);sheet(OPEN);setCut(CUT)}},
 openFloor,closeFloor,focusApt,
 home(){if(OPEN==null||!HOMEG)return false;goal=Object.assign({},HOMEG);dirty=true;return true},
 view(v){if(VIEWS[v])goal=Object.assign({},VIEWS[v])},
 mode(m){MODE=m;applyMode()},
 st(){return{open:OPEN,cut:CUT,mode:MODE,sk:SK?{cur:SK.cur}:null,zones:ZPICK.map(m=>m.userData.z),skel:SKG.children.length,frames:FCD.frames||0}},
 destroy(){dead=true;try{RO&&RO.disconnect()}catch(e){}removeEventListener('resize',resize);scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});R.dispose();try{R.forceContextLoss()}catch(e){}MOUNT.innerHTML=''}};
};
/* נתונים משותפים (מבט חוץ ב-apt.html, בדיקות) */
Object.assign(window.FCD,{GAP,DIM,FACP,BLDS,flA,zonesOf,CORE,ZT:ZT1,ZT2,ZG,ZP});
window.FCD.css='.fcd{position:absolute;inset:0;overflow:hidden;font:15px/1.45 Heebo,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#1f2328;direction:rtl;-webkit-user-select:none;user-select:none;background:#cfd8df}'+
'.fcd-st{position:absolute;inset:0;touch-action:none}.fcd-st canvas{display:block;width:100%;height:100%}'+
'.fcd-top{position:absolute;top:10px;right:10px;left:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;z-index:2;pointer-events:none}.fcd-top>*{pointer-events:auto}'+
'.fcd-ttl{background:rgba(255,255,255,.94);border-radius:14px;padding:6px 12px;border:1px solid #d8dcd5}.fcd-ttl b{display:block;font-weight:800}.fcd-ttl small{display:block;font-size:12px;color:#5d625e}'+
'.fcd-md{display:flex;gap:6px}.fcd button{font:700 14px inherit;color:#1f2328;cursor:pointer}'+
'.fcd-md button,.fcd-vw button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #d8dcd5;background:rgba(255,255,255,.94)}.fcd-md button.on,.fcd-vw button.on{background:#0F4C2F;border-color:#0F4C2F;color:#fff}'+
'.fcd-vw{position:absolute;bottom:calc(12px + env(safe-area-inset-bottom));right:10px;left:10px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;z-index:2}'+
'.fcd-hint{position:absolute;top:74px;right:50%;transform:translateX(50%);z-index:2;background:rgba(20,23,28,.84);color:#fff;border-radius:12px;padding:6px 12px;font-size:13px;transition:opacity .6s;pointer-events:none;white-space:nowrap}.fcd-hint.gone{opacity:0}'+
'.fcd-sh{position:absolute;right:10px;left:10px;bottom:calc(66px + env(safe-area-inset-bottom));z-index:4;max-width:440px;margin:0 auto;background:rgba(255,255,255,.74);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgba(255,255,255,.85);border-radius:20px;box-shadow:0 8px 28px rgba(0,0,0,.22);padding:6px 10px 8px;display:none;max-height:30%;overflow:auto}.fcd-sh.on{display:block}'+
'.fcd-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.fcd-h b{font-size:17px}.fcd-h small{display:block;color:#5d625e;font-size:12.5px}'+
'.fcd-x{width:40px;height:40px;border-radius:50%;border:1px solid #d8dcd5;background:rgba(255,255,255,.9)}'+
'.fcd-ap{display:flex;gap:6px;margin-top:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}.fcd-ap::-webkit-scrollbar{display:none}.fcd-ap button{flex:none;min-width:104px;min-height:46px;border-radius:12px;border:1px solid #d8dcd5;background:rgba(255,255,255,.92);text-align:right;padding:4px 9px;font-size:13px}.fcd-ap small{display:block;font-weight:500;color:#5d625e;font-size:11.5px;white-space:nowrap}'+
'.fcd-lb{width:100%;min-height:44px;margin-top:8px;border-radius:14px;border:0;background:#0F4C2F!important;color:#fff!important}'+
'.fcd-wk{background:#fff3e6;border:1px solid #f5c79a;color:#7a3d06;border-radius:12px;padding:8px 10px;margin:4px 0 8px;font-weight:700;font-size:14px}'+
'.fcd-sk{display:grid;gap:4px;margin-top:8px}.fcd-sk div{display:flex;justify-content:space-between;gap:8px;background:rgba(255,255,255,.9);border-radius:12px;padding:8px 10px}.fcd-sk span{font-weight:700;font-size:13px}.fcd-sk .l4{color:#2f6b43}.fcd-sk .l3{color:#2f6b43}.fcd-sk .l2,.fcd-sk .l1{color:#a0661c}.fcd-sk .l0{color:#8a8178}.fcd .mu{color:#5d625e;font-size:13px}';
})();
