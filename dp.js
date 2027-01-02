try{try{var _p=JSON.parse(localStorage.getItem("sm3_pf")||"{}");if(!localStorage.getItem("sm3_thm1")){_p.theme="tech";localStorage.setItem("sm3_pf",JSON.stringify(_p));localStorage.setItem("sm3_thm1","1")}if(!localStorage.getItem("sm3_thm2")){var t=_p.theme||"tech";if(t=="night"||t=="dark")_p.theme="auto";else if(t=="light"||t=="cream"||t=="gray"){_p.theme="tech";_p.ac="clean"}else if(t=="tech"&&_p.ac!="go"&&_p.ac!="clean")_p.ac="clean";localStorage.setItem("sm3_pf",JSON.stringify(_p));localStorage.setItem("sm3_thm2","1")}document.documentElement.dataset.theme=(window.NEW9&&/^(night|dark|auto)$/.test(_p.theme||""))?"tech":(_p.theme||"tech");if((_p.ac=="go"||_p.ac=="clean")&&(_p.theme||"tech")=="tech")document.documentElement.dataset.ac=_p.ac}catch(e){}
}catch(e){}
try{/* 879 theme — עיצוב חדש כברירת מחדל (סקיצה 879, יהב אישר). שכבת מראה בלבד: html.th879 (הגדרות → עיצוב: חדש / קלאסי, sm3_theme). קלאסי / ערכה כהה = בלי המחלקה = המראה של היום. קטן ולא מוצפן — כדי שהמחלקה תהיה לפני הציור הראשון. */
(function(){var H=document.documentElement,K="sm3_theme";
function pref(){try{return localStorage.getItem(K)!="classic"}catch(e){return true}}
function dk(){var t=H.dataset.theme;return t=="night"||t=="dark"}
function sync(){var on=pref()&&!dk();if(H.classList.contains("th879")!=on)H.classList.toggle("th879",on);if(!on)H.classList.remove("th879h","th9sc","t9dk");try{if(window.__t9)window.__t9()}catch(e){}}
sync();try{new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:["data-theme","data-ac"]})}catch(e){}
window.th879On=pref;
window.th879Set=function(v){try{localStorage.setItem(K,v?"new":"classic")}catch(e){}sync();try{render()}catch(e){}try{prefs()}catch(e){}};
})();
}catch(e){}
try{/* 879 theme — שמיים חיים בראש הבית לפי מזג האוויר של הפרויקט הפעיל (WX: weather_code + is_day), לוגו ושורת מזג אוויר מתחת ללוגו. נעצר כשהדף מוסתר / לא בבית / גלול / גיליון פתוח; פחות תנועה = פריים אחד. */
(function(){
var H=document.documentElement;
function V9(){try{return V}catch(e){return ""}}
function wxk(){try{if(window.TH879W)return window.TH879W;if(typeof WX=="undefined"||!WX||!WX.j||!WX.j.current)return "";var c=WX.j.current,code=+c.weather_code,day=+c.is_day;
 if(code>=95)return "storm";if(code>=51)return "rain";if(code==45||code==48)return "fog";if(!day)return "night";
 var h=WX.j.hourly,now=Date.now();if(code<3&&h&&h.time&&h.is_day){for(var i=0;i<h.time.length;i++){var t=new Date(h.time[i]).getTime();if(t<now)continue;if(t>now+2*3600000)break;if(+h.is_day[i]==0){if(t-now<=75*60000)return "sunset";break}}}
 return code>=3?"cloud":"sun"}catch(e){return ""}}
var bg=null,sky=null,rc=null,sc=null,rx=null,reduce=false;
function mk(){if(bg||!document.body)return;bg=document.createElement("div");bg.id="th9bg";bg.setAttribute("aria-hidden","true");
 bg.innerHTML='<div class="t9base"></div><canvas class="t9sky"></canvas><canvas class="t9rain"></canvas><div class="t9veil"></div>';
 var sd=document.createElement("div");sd.id="th9side";sd.setAttribute("aria-hidden","true");sd.innerHTML='<i class="a"></i><i class="b"></i><i class="c"></i>';
 document.body.insertBefore(sd,document.body.firstChild);document.body.insertBefore(bg,document.body.firstChild);
 sky=bg.querySelector(".t9sky");rc=bg.querySelector(".t9rain");sc=sky.getContext("2d");rx=rc.getContext("2d");
 try{reduce=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}}
/* כותרת הבית: לוגו (רק כשאין לוגו של העוזר); שורת מזג האוויר המקורית (אותו כפתור, אותו טקסט) מוצבת מתחת ללוגו כמו בסקיצה */
function deco(){var hd=document.querySelector("#main .crhd2");if(!hd)return;var cw=hd.parentElement;
 if(!hd.querySelector(".ast9lc,.ast9lt,.th9lg")){var l=document.createElement("span");l.className="th9lg";l.setAttribute("aria-hidden","true");hd.appendChild(l)}
 var lg=hd.querySelector(".ast9lt")||hd.querySelector(".th9lg"),w=cw&&cw.querySelector(":scope>.wxline");if(!lg||!w)return;
 w.classList.add("th9wl");hd.style.paddingBottom="";
 var cr=cw.getBoundingClientRect(),lr=lg.getBoundingClientRect(),sb=hd.querySelector(".crsub"),sr=sb?sb.getBoundingClientRect():lr,L=Math.max(0,Math.round(lr.left-cr.left)),T=Math.round(Math.max(lr.bottom-6,sr.bottom-12)-cr.top);
 w.style.left=L+"px";w.style.top=T+"px";w.style.setProperty("--t9mw",(cr.width-L)+"px");
 var hb=hd.getBoundingClientRect().bottom-cr.top,need=T+w.offsetHeight-hb;if(need>0)hd.style.paddingBottom=(parseFloat(getComputedStyle(hd).paddingBottom)+need)+"px"}
function sheet(){var s=document.getElementById("sh");return !!(s&&s.style.display&&s.style.display!="none")||!!document.getElementById("dz")||!!document.getElementById("qdm")}
function upd(){var on=H.classList.contains("th879"),home=on&&V9()=="home"&&!!document.querySelector("#main .crhd2");H.classList.toggle("th879h",home);if(!home){var w9=document.querySelector("#main .wxline.th9wl"),h9=document.querySelector("#main .crhd2");if(w9){w9.classList.remove("th9wl");w9.style.left=w9.style.top=""}if(h9)h9.style.paddingBottom=""}
 if(!on)return stop();mk();if(home){try{deco()}catch(e){}setW(wxk()||"cloud")}scr();if(window.SKY905)try{SKY905.upd(home)}catch(e){}go()}
window.__t9=function(){if(document.body){upd();TGA=1;tag()}};
function scr(){var s=(window.scrollY||0)>8;if(H.classList.contains("th9sc")!=s)H.classList.toggle("th9sc",s)}

/* ================= שמיים (מהסקיצה 879): רעש מחזורי מחושב פעם אחת; בכל פריים דוגמים בהזזה איטית, ברזולוציה מופחתת ================= */
var buf=document.createElement("canvas"),bx=buf.getContext("2d"),img=null,BS=.42,CF=0,dpr=1,W=0,SH=405,BW=0,BH=0,RH=560,FA=null,FB=null,NA=512,NB=128;
function rnd32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function field(N,freqs,seed){var R=rnd32(seed),F=new Float32Array(N*N),amp=1;
 freqs.forEach(function(f){var G=new Float32Array(f*f*2);for(var i=0;i<f*f;i++){var a=R()*6.2832;G[2*i]=Math.cos(a);G[2*i+1]=Math.sin(a)}var cell=N/f;
  for(var y=0;y<N;y++){var fy=y/cell,iy=Math.floor(fy),ty=fy-iy,y0=iy%f,y1=(iy+1)%f,sy=ty*ty*ty*(ty*(ty*6-15)+10);
   for(var x=0;x<N;x++){var fx=x/cell,ix=Math.floor(fx),tx=fx-ix,x0=ix%f,x1=(ix+1)%f,sx=tx*tx*tx*(tx*(tx*6-15)+10);
    var g00=2*(y0*f+x0),g10=2*(y0*f+x1),g01=2*(y1*f+x0),g11=2*(y1*f+x1);
    var n00=G[g00]*tx+G[g00+1]*ty,n10=G[g10]*(tx-1)+G[g10+1]*ty,n01=G[g01]*tx+G[g01+1]*(ty-1),n11=G[g11]*(tx-1)+G[g11+1]*(ty-1);
    var a0=n00+(n10-n00)*sx,a1=n01+(n11-n01)*sx;F[y*N+x]+=amp*(a0+(a1-a0)*sy)}}amp*=.5});
 var mn=1e9,mx=-1e9;for(var i=0;i<F.length;i++){if(F[i]<mn)mn=F[i];if(F[i]>mx)mx=F[i]}for(i=0;i<F.length;i++)F[i]=(F[i]-mn)/(mx-mn);return F}
function smp(F,N,x,y){x%=N;if(x<0)x+=N;y%=N;if(y<0)y+=N;var x0=x|0,y0=y|0,fx=x-x0,fy=y-y0,x1=x0+1===N?0:x0+1,y1=y0+1===N?0:y0+1,r0=y0*N,r1=y1*N,a=F[r0+x0]+(F[r0+x1]-F[r0+x0])*fx,b=F[r1+x0]+(F[r1+x1]-F[r1+x0])*fx;return a+(b-a)*fy}
function mix3(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}
function rgbS(c,a){return "rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+Math.max(0,Math.min(1,a)).toFixed(3)+")"}
var PRE={
 sun:{z:[30,88,166],m:[84,146,210],lo:[150,192,228],h:[214,229,240],sx:.06,sy:-.015,sun:1,moon:0,gl:[255,244,220],gA:.64,cov:.57,soft:.13,lit:[252,253,255],sh:[156,174,200],lin:[255,248,232],linA:.55,farA:.38,nearA:.97,star:0,rain:0,dark:.5,gain:5,fog:0,puff:.35},
 cloud:{z:[104,128,156],m:[150,168,188],h:[208,216,224],sx:.2,sy:.04,sun:0,moon:0,gl:[250,248,240],gA:.38,cov:.36,soft:.2,lit:[244,246,249],sh:[128,140,158],lin:[255,255,255],linA:.35,farA:.55,nearA:.98,star:0,rain:0,dark:.65,gain:4,fog:0,puff:1},
 rain:{z:[50,57,68],m:[76,85,98],h:[128,136,147],sx:.58,sy:0,sun:0,moon:0,gl:[214,222,236],gA:.06,cov:.15,soft:.38,lit:[136,144,156],sh:[54,61,73],lin:[200,208,220],linA:.05,farA:.8,nearA:.99,star:0,rain:1.25,dark:.74,gain:3.4,fog:0,puff:.7},
 sunset:{z:[34,44,98],m:[104,86,150],lo:[214,112,128],h:[244,132,66],sx:.44,sy:.36,sun:1,moon:0,gl:[252,150,84],gA:.34,cov:.5,soft:.12,lit:[238,132,104],sh:[70,58,104],lin:[255,152,82],linA:.9,farA:.55,nearA:.95,star:0,rain:0,dark:.5,gain:5.5,fog:0,puff:.3,hk:.42,ub:1},
 fog:{z:[150,162,176],m:[188,196,204],h:[224,228,231],sx:.2,sy:.07,sun:0,moon:0,gl:[255,250,238],gA:.6,cov:.30,soft:.5,lit:[240,242,244],sh:[172,180,190],lin:[252,252,248],linA:.3,farA:.85,nearA:.72,star:0,rain:0,dark:.6,gain:2.5,fog:1,puff:.8},
 storm:{z:[46,52,62],m:[72,80,92],h:[124,132,142],sx:.55,sy:0,sun:0,moon:0,gl:[214,222,236],gA:.06,cov:.14,soft:.38,lit:[132,140,152],sh:[52,58,70],lin:[200,208,220],linA:.05,farA:.8,nearA:.99,star:0,rain:1.3,dark:.75,gain:3.4,fog:0,puff:.7},
 night:{z:[14,24,50],m:[30,46,82],h:[78,94,128],sx:.18,sy:.09,sun:0,moon:1,gl:[196,212,240],gA:.3,cov:.56,soft:.16,lit:[118,134,166],sh:[34,44,70],lin:[214,226,248],linA:.7,farA:.3,nearA:.78,star:1,rain:0,dark:.4,gain:4,fog:0,puff:.45}};
(function(){var D={sr:7,core:[255,246,224],ray:.35,set:0,storm:0,hk:1,ub:0,lt0:8,lt1:20};for(var k in PRE){var o=PRE[k];if(!o.lo)o.lo=mix3(o.m,o.h,.55);for(var d in D)if(o[d]==null)o[d]=Array.isArray(D[d])?D[d].slice():D[d]}
 PRE.storm.storm=1;PRE.rain.storm=1;PRE.rain.lt0=12;PRE.rain.lt1=25;PRE.sunset.sr=13;PRE.sunset.core=[214,60,34];PRE.sunset.ray=0;PRE.sunset.set=1})();
function cp(o){var r={};for(var k in o)r[k]=Array.isArray(o[k])?o[k].slice():o[k];return r}
function mixP(a,b,k){var r={};for(var n in a){if(Array.isArray(a[n])){r[n]=[];for(var i=0;i<a[n].length;i++)r[n][i]=a[n][i]+(b[n][i]-a[n][i])*k}else r[n]=a[n]+(b[n]-a[n])*k}return r}
var cur=null,from=null,tgt=null,t0=0,TT=40,CW="",STARS=[],SUNC=0,SUNP=0,FL=0,SS=null,SSN=2.5,LT=null,LTN=3.5;
function size(){if(!sky)return;dpr=Math.min(window.devicePixelRatio||1,1.25);W=sky.clientWidth||document.documentElement.clientWidth;if(!W)return;
 sky.width=Math.round(W*dpr);sky.height=Math.round(SH*dpr);BW=Math.round(W*BS);BH=Math.round(SH*BS);buf.width=BW;buf.height=BH;img=bx.createImageData(BW,BH);
 rc.width=Math.round(W*dpr);rc.height=Math.round(RH*dpr);
 var R=rnd32(3);STARS=[];for(var i=0;i<46;i++)STARS.push({x:R()*W,y:Math.pow(R(),1.4)*SH*.62,r:.35+R()*R()*.9,a:.25+R()*.6,p:R()*6.28,sp:.5+R()*1.9});initRain()}
function clouds(P){var d=img.data,sxp=P.sx*BW,syp=P.sy*BH,rr=Math.pow(BW*.55,2),S=150,tn=TT*2.9,tf=TT*.9,scv=0,scn=0,hk=P.hk,row=[],y,x,i=0;
 for(y=0;y<BH;y++){var v=y/BH;row.push(v<.42*hk?mix3(P.z,P.m,v/(.42*hk)):v<.7*hk?mix3(P.m,P.lo,(v-.42*hk)/(.28*hk)):mix3(P.lo,P.h,Math.min(1,(v-.7*hk)/(.22*hk))))}
 for(y=0;y<BH;y++){var v=y/BH,el=1-v*.78,t=1/(el*.92+.08),sk=row[y];
  for(x=0;x<BW;x++,i+=4){var u=x/BW-.5,nx=u*t*S+tn,ny=t*S*1.9+tn*.18;
   var w=smp(FB,NB,nx*.25+TT*.13,ny*.25-TT*.09)-.5,w2=smp(FB,NB,nx*.25+61-TT*.08,ny*.25+37+TT*.11)-.5;nx+=w*46;ny+=w2*30;
   var dn=smp(FA,NA,nx,ny),an=(dn-P.cov)/P.soft;an=an<=0?0:an>=1?1:an*an*(3-2*an);
   var fx=u*t*S*.5+300+tf+w2*14,fy=t*S*2.4+120+w*8,df=smp(FA,NA,fx,fy),af=(df-P.cov-.1)/(P.soft*1.2);af=af<=0?0:af>=1?1:af*af*(3-2*af);af*=P.farA*(1-an);
   an*=P.nearA;if(x>sxp-4&&x<sxp+4&&y>syp-4&&y<syp+4){scv+=an+af;scn++}
   var dx=sxp-x,dy=syp-y,dd=dx*dx+dy*dy,ln=Math.sqrt(dd)||1,pr=Math.exp(-dd/rr),r=0,g=0,b=0;
   if(an>.002){var d2=smp(FA,NA,nx+dx/ln*7,ny+dy/ln*7),s=.6+(dn-d2)*P.gain-(dn-P.cov)*P.dark;s=s<0?0:s>1?1:s;
    r=P.sh[0]+(P.lit[0]-P.sh[0])*s;g=P.sh[1]+(P.lit[1]-P.sh[1])*s;b=P.sh[2]+(P.lit[2]-P.sh[2])*s;
    var e=an*(1-an)*4*pr*P.linA,ee=pr*.28*P.linA;
    if(P.ub>.01){var db=smp(FA,NA,nx,ny+5),ubk=(dn-db)*7;ubk=ubk<0?0:ubk>1?1:ubk;var uw=P.ub*(.35+.65*Math.exp(-dd/(rr*2.2)))*(1-an*.55);e=Math.max(e,ubk*uw);ee+=P.ub*.1*(v>.3?1:v/.3)}
    var m=Math.min(1,e*.85+ee);r+=(P.lin[0]-r)*m;g+=(P.lin[1]-g)*m;b+=(P.lin[2]-b)*m;
    var hz=.12+v*.3;r+=(sk[0]-r)*hz;g+=(sk[1]-g)*hz;b+=(sk[2]-b)*hz}
   var fr=P.lit[0]*.55+sk[0]*.45,fg=P.lit[1]*.55+sk[1]*.45,fb=P.lit[2]*.55+sk[2]*.45;
   fr+=(P.lin[0]-fr)*pr*.5*P.linA;fg+=(P.lin[1]-fg)*pr*.5*P.linA;fb+=(P.lin[2]-fb)*pr*.5*P.linA;
   var a=an+af;if(a>.001){d[i]=(r*an+fr*af)/a;d[i+1]=(g*an+fg*af)/a;d[i+2]=(b*an+fb*af)/a;d[i+3]=a*255}else d[i+3]=0}}
 SUNC=scn?Math.min(1,scv/scn):0;bx.putImageData(img,0,0)}
function rays(P,c,cw,ch,X,Y){var br=.78+.22*Math.sin(TT*.785)*(.7+.3*Math.sin(TT*.23)),op=1-SUNC*.75,A=P.sun*P.gA*br*op*P.ray;
 c.save();c.globalCompositeOperation="screen";c.translate(X,Y);var L=cw*1.5,base=.62;
 [[-.16,.05,.22],[-.02,.035,.3],[.12,.06,.19],[.27,.03,.16],[.4,.045,.12]].forEach(function(r,i){var a=base+r[0]+.025*Math.sin(TT*(.11+i*.03)+i*1.7),wd=r[1]*(1+.15*Math.sin(TT*.17+i)),al=A*r[2];
  var g=c.createLinearGradient(0,0,Math.cos(a)*L,Math.sin(a)*L);g.addColorStop(0,rgbS(P.gl,al));g.addColorStop(.35,rgbS(P.gl,al*.45));g.addColorStop(1,rgbS(P.gl,0));
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-wd)*L,Math.sin(a-wd)*L);c.lineTo(Math.cos(a+wd)*L,Math.sin(a+wd)*L);c.closePath();c.fill()});c.restore();
 if(SUNP>.35&&SUNC<.15&&FL<.2)FL=1;SUNP=SUNP+(SUNC-SUNP)*.08;
 if(FL>.01){var f=Math.sin(Math.min(1,FL)*Math.PI)*P.sun,dx=cw*.5-X,dy=ch*.75-Y;c.save();c.globalCompositeOperation="screen";
  [[.32,10,.10],[.55,5,.14],[.78,16,.06],[1.05,8,.08]].forEach(function(o){var px=X+dx*o[0],py=Y+dy*o[0],rr=o[1]*dpr,g=c.createRadialGradient(px,py,0,px,py,rr);
   g.addColorStop(0,rgbS(P.gl,o[2]*f));g.addColorStop(.7,rgbS(P.gl,o[2]*f*.5));g.addColorStop(1,rgbS(P.gl,0));c.fillStyle=g;c.fillRect(px-rr,py-rr,rr*2,rr*2)});c.restore()}}
function tick(dt){if(!dt||reduce)return;FL=Math.max(0,FL-dt/2.6);
 SSN-=dt;if(SSN<0&&!SS&&cur&&cur.star>.5){SSN=7+Math.random()*5;SS={x:W*(.45+Math.random()*.5),y:18+Math.random()*SH*.2,t:0,d:.9+Math.random()*.3,a:2.6+Math.random()*.2}}
 if(SS){SS.t+=dt;if(SS.t>SS.d)SS=null}
 LTN-=dt;if(LTN<0&&!LT&&cur&&cur.storm>.5){LTN=cur.lt0+Math.random()*(cur.lt1-cur.lt0);LT=mkBolt()}
 if(LT){LT.t+=dt;if(LT.t>1.1)LT=null}}
/* ברק: הבזק ראשי ~0.15 שנ' + הבזק חוזר אחד — לכל היותר 2 הבזקים בשנייה; לא כשמבקשים פחות תנועה */
function mkBolt(){var x=W*(.15+Math.random()*.7),y=SH*(.12+Math.random()*.12),bolt=Math.random()<.4,segs=[];
 if(bolt){(function br(x0,y0,ang,len,w,depth){var px=x0,py=y0,n=Math.round(len/9),pts=[[px,py]];
  for(var i=0;i<n;i++){ang+=(Math.random()-.5)*1.1;ang=1.57+(ang-1.57)*.8;px+=Math.cos(ang)*9;py+=Math.sin(ang)*9;pts.push([px,py]);
   if(depth<2&&Math.random()<.09)br(px,py,ang+(Math.random()<.5?-.6:.6),len*.35*(1-i/n),w*.5,depth+1)}segs.push({p:pts,w:w})})(x,y,1.57,SH*.95,1.5,0)}
 return {x:x,y:y,t:0,bolt:bolt,dur:.12+Math.random()*.08,re:.38+Math.random()*.1,segs:segs}}
function lI(L){var t=L.t,a=t<.03?t/.03:Math.exp(-(t-.03)/.09),b=t<L.re?0:t<L.re+.03?(t-L.re)/.03*.55:.55*Math.exp(-(t-L.re-.03)/.07);return Math.max(a,b)}
function lightning(P,c,cw,ch){if(!LT||P.storm<.3)return;var I=lI(LT)*P.storm,X=LT.x*dpr,Y=LT.y*dpr;if(I<.01)return;
 c.save();c.globalCompositeOperation="screen";var g=c.createRadialGradient(X,Y,0,X,Y,cw*.6);g.addColorStop(0,"rgba(226,232,255,"+(.75*I).toFixed(3)+")");g.addColorStop(.35,"rgba(200,210,240,"+(.22*I).toFixed(3)+")");g.addColorStop(1,"rgba(180,190,230,0)");
 c.fillStyle=g;c.fillRect(0,0,cw,ch);c.fillStyle="rgba(190,200,230,"+(.18*I).toFixed(3)+")";c.fillRect(0,0,cw,ch);
 if(LT.bolt){var vis=LT.t<LT.dur?1:(LT.t>LT.re&&LT.t<LT.re+.07?.7:0);if(vis){c.lineCap="round";c.lineJoin="round";
  LT.segs.forEach(function(s){[[s.w*5,.14],[s.w*2,.35],[s.w*.8,1]].forEach(function(q){c.strokeStyle="rgba(240,244,255,"+(q[1]*vis*Math.min(1,I*1.4)).toFixed(3)+")";c.lineWidth=q[0]*dpr;
   c.beginPath();s.p.forEach(function(p,i){i?c.lineTo(p[0]*dpr,p[1]*dpr):c.moveTo(p[0]*dpr,p[1]*dpr)});c.stroke()})})}}c.restore()}
function shoot(P,c){if(!SS)return;var k=SS.t/SS.d,e=1-Math.pow(1-k,2),len=110,dist=210,hx=(SS.x+Math.cos(SS.a)*dist*e)*dpr,hy=(SS.y+Math.sin(SS.a)*dist*e)*dpr,tx=hx-Math.cos(SS.a)*len*dpr*Math.min(1,k*3),ty=hy-Math.sin(SS.a)*len*dpr*Math.min(1,k*3),
 al=Math.min(1,Math.sin(k*Math.PI)*1.15)*P.star,g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,"rgba(235,240,255,0)");g.addColorStop(.7,"rgba(240,244,255,"+(al*.45).toFixed(3)+")");g.addColorStop(1,"rgba(250,252,255,"+al.toFixed(3)+")");
 c.save();c.strokeStyle=g;c.lineWidth=1.5*dpr;c.lineCap="round";c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy);c.stroke();c.restore()}
function fogBands(P,c,cw,ch){c.save();c.fillStyle="rgba(232,235,238,"+(.22*P.fog).toFixed(3)+")";c.fillRect(0,0,cw,ch);
 [[.3,.16,5,.5],[.52,.2,8,.6],[.74,.22,11,.7],[.9,.18,7,.55]].forEach(function(b,i){var y=ch*b[0],r=ch*b[1],sp=b[2]*dpr,span=cw*1.8,xo=((TT*sp+i*211*dpr)%span+span)%span-cw*.4;
  for(var k=-1;k<=1;k++){var x=xo+k*span;c.save();c.translate(x,y);c.scale(3.4,1);var g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,"rgba(240,242,244,"+(b[3]*P.fog).toFixed(3)+")");g.addColorStop(.55,"rgba(238,241,243,"+(b[3]*.45*P.fog).toFixed(3)+")");g.addColorStop(1,"rgba(236,239,242,0)");
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()}});c.restore()}
function drawSky(P){var c=sc,cw=sky.width,ch=sky.height,X=P.sx*cw,Y=P.sy*ch,hk=P.hk,g,R;
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.globalAlpha=1;
 g=c.createLinearGradient(0,0,0,ch);g.addColorStop(0,rgbS(P.z,1));g.addColorStop(.42*hk,rgbS(P.m,1));g.addColorStop(.7*hk,rgbS(P.lo,1));g.addColorStop(.92*hk,rgbS(P.h,1));g.addColorStop(1,rgbS(mix3(P.h,P.lo,1-hk),1));c.fillStyle=g;c.fillRect(0,0,cw,ch);
 if(P.set>.01){g=c.createLinearGradient(0,Y-ch*.09,0,Y+ch*.07);g.addColorStop(0,"rgba(252,170,92,0)");g.addColorStop(.62,"rgba(252,174,96,"+(.5*P.set).toFixed(3)+")");g.addColorStop(1,"rgba(246,150,84,0)");c.fillStyle=g;c.fillRect(0,Y-ch*.09,cw,ch*.16)}
 R=cw*(P.set>.5?1.25:1.05);c.save();if(P.set>.5){c.translate(X,Y);c.scale(1.6,.55);c.translate(-X,-Y)}g=c.createRadialGradient(X,Y,0,X,Y,R);
 [[0,1],[.03,.78],[.08,.5],[.16,.28],[.28,.14],[.45,.06],[.7,.02],[1,0]].forEach(function(s){g.addColorStop(s[0],rgbS(P.gl,P.gA*s[1]*.72))});c.fillStyle=g;c.fillRect(-cw,-ch,cw*3,ch*3);c.restore();
 if(P.star>.01){STARS.forEach(function(s){var tw=reduce?1:.68+.32*Math.sin(TT*s.sp+s.p)*(.6+.4*Math.sin(TT*s.sp*.37+s.p*2));c.fillStyle="rgba(235,240,255,"+(s.a*P.star*tw).toFixed(3)+")";c.beginPath();c.arc(s.x*dpr,s.y*dpr,s.r*dpr,0,6.283);c.fill()})}
 if(P.moon>.01){var mx=X,my=Y,mr=8.5*dpr;g=c.createRadialGradient(mx,my,0,mx,my,mr*7);g.addColorStop(0,"rgba(220,230,250,"+(.22*P.moon)+")");g.addColorStop(1,"rgba(220,230,250,0)");c.fillStyle=g;c.fillRect(mx-mr*7,my-mr*7,mr*14,mr*14);
  c.save();c.beginPath();c.arc(mx,my,mr,0,6.283);c.arc(mx+mr*.55,my-mr*.32,mr*.92,0,6.283);c.clip("evenodd");g=c.createRadialGradient(mx-mr*.4,my+mr*.2,0,mx,my,mr);g.addColorStop(0,"rgba(252,250,242,"+P.moon+")");g.addColorStop(.8,"rgba(236,236,230,"+P.moon+")");g.addColorStop(1,"rgba(226,230,236,"+.2*P.moon+")");
  c.fillStyle=g;c.fillRect(mx-mr,my-mr,mr*2,mr*2);c.restore()}
 if(P.sun>.01){var r=P.sr*dpr;
  if(P.set>.5){var gr=r*5.5;c.save();c.translate(X,Y);c.scale(1.5,.8);g=c.createRadialGradient(0,0,r*.9,0,0,gr);g.addColorStop(0,"rgba(255,150,80,"+(.42*P.sun).toFixed(3)+")");g.addColorStop(.25,"rgba(252,132,76,"+(.16*P.sun).toFixed(3)+")");g.addColorStop(1,"rgba(240,120,80,0)");c.fillStyle=g;c.fillRect(-gr,-gr,gr*2,gr*2);c.restore();
   c.save();c.beginPath();c.rect(0,0,cw,Y+r*.28);c.clip();c.translate(X,Y);c.scale(1,.93);g=c.createRadialGradient(-r*.15,-r*.25,0,0,0,r);g.addColorStop(0,rgbS([252,150,78],P.sun));g.addColorStop(.55,rgbS([238,100,50],P.sun));g.addColorStop(.92,rgbS(P.core,P.sun));g.addColorStop(1,rgbS(mix3(P.core,[170,48,34],.35),P.sun));
   c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();c.restore();
   g=c.createLinearGradient(0,Y-r*.35,0,Y+r*.32);g.addColorStop(0,rgbS(P.h,0));g.addColorStop(1,rgbS(mix3(P.h,[250,168,104],.5),.92*P.sun));c.fillStyle=g;c.fillRect(X-r*1.6,Y-r*.35,r*3.2,r*.67)}
  else{g=c.createRadialGradient(X,Y,0,X,Y,r*2.2);g.addColorStop(0,rgbS(P.core,.9*P.sun));g.addColorStop(.42,rgbS(P.core,.82*P.sun));g.addColorStop(.55,rgbS(P.gl,.38*P.sun));g.addColorStop(1,rgbS(P.gl,0));c.fillStyle=g;c.fillRect(X-r*3,Y-r*3,r*6,r*6)}}
 c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality="high"}catch(e){}c.drawImage(buf,0,0,cw,ch);
 if(P.gA>.05){c.globalCompositeOperation="screen";g=c.createRadialGradient(X,Y,0,X,Y,cw*.42);g.addColorStop(0,rgbS(P.gl,P.gA*.3*Math.max(P.sun,P.moon*.6,.35)));g.addColorStop(.2,rgbS(P.gl,P.gA*.12));g.addColorStop(.5,rgbS(P.gl,P.gA*.03));g.addColorStop(1,rgbS(P.gl,0));c.fillStyle=g;c.fillRect(0,0,cw,ch);c.globalCompositeOperation="source-over"}
 if(P.fog>.01)fogBands(P,c,cw,ch);
 if(P.set>.01){g=c.createLinearGradient(0,Y-ch*.02,0,ch);g.addColorStop(0,rgbS(P.h,0));g.addColorStop(.06,rgbS(mix3(P.h,[250,170,110],.4),.42*P.set));g.addColorStop(.3,rgbS(mix3(P.h,P.lo,.35),.5*P.set));g.addColorStop(1,rgbS(mix3(P.lo,P.m,.3),.55*P.set));c.fillStyle=g;c.fillRect(0,Y-ch*.02,cw,ch)}
 if(P.sun>.01&&P.ray>.01)rays(P,c,cw,ch,X,Y);
 if(P.star>.01)shoot(P,c);
 g=c.createLinearGradient(0,ch*.5,0,ch);g.addColorStop(0,rgbS(P.h,0));g.addColorStop(1,rgbS(P.h,.35+P.rain*.3));c.fillStyle=g;c.fillRect(0,ch*.5,cw,ch*.5);
 lightning(P,c,cw,ch)}
var LAY=[{n:150,l:[12,22],w:.7,a:.34,v:[430,540]},{n:60,l:[30,50],w:1,a:.40,v:[760,920]},{n:14,l:[84,136],w:1.4,a:.32,v:[1300,1600]}],RP=[],SPR=[],ANG=.11;
function sprite(w,a){var s=document.createElement("canvas"),h=64;s.width=Math.ceil(w*dpr*2+2);s.height=h;var c=s.getContext("2d"),g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.45,"rgba(255,255,255,"+a*.8+")");g.addColorStop(.8,"rgba(255,255,255,"+a+")");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(s.width/2-w*dpr/2,0,w*dpr,h);return s}
function rp(li,any){var L=LAY[li];return {li:li,x:Math.random()*(W+120)-20,y:any?Math.random()*(RH+200)-100:-140-Math.random()*200,l:L.l[0]+Math.random()*(L.l[1]-L.l[0]),v:L.v[0]+Math.random()*(L.v[1]-L.v[0]),a:L.a*(.6+Math.random()*.4)}}
function initRain(){RP=[];SPR=LAY.map(function(L){return sprite(L.w,1)});LAY.forEach(function(L,li){for(var i=0;i<L.n;i++)RP.push(rp(li,true))})}
function drawRain(P,dt){var c=rx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,rc.width,rc.height);if(P.rain<.01)return;
 var an=ANG+.09*P.storm,cs=Math.cos(an),sn=Math.sin(an),vk=1+.3*P.storm;
 RP.forEach(function(p,i){p.y+=p.v*vk*dt*cs;p.x-=p.v*vk*dt*sn;if(p.y-p.l>RH||p.x<-40){RP[i]=p=rp(p.li,false)}
  var s=SPR[p.li];c.globalAlpha=p.a*P.rain;c.setTransform(cs,sn,-sn,cs,p.x*dpr,p.y*dpr);c.drawImage(s,-s.width/2,-p.l*dpr,s.width,p.l*dpr)});c.globalAlpha=1;c.setTransform(1,0,0,1,0,0)}
function render9(dt){if(!FA){FA=field(NA,[4,8,16,32,64,128],7);FB=field(NB,[2,4,8],19)}if(!img)size();if(!img||!cur)return;
 if(tgt){var k=Math.min(1,(performance.now()-t0)/1600);k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;cur=mixP(from,tgt,k);if(k>=1)tgt=null}
 TT+=dt;tick(dt);if(!dt||tgt||(CF++&1)==0)clouds(cur);drawSky(cur);drawRain(cur,dt)}
function setW(w){if(!PRE[w])w="cloud";if(bg)["sun","cloud","fog","rain","sunset","night","storm"].forEach(function(n){bg.classList.toggle("w-"+n,n===w)});if(!(window.SKY905&&SKY905.on()))H.classList.toggle("t9dk",w=="night");if(w===CW&&cur)return;CW=w;
 if(!cur||reduce){cur=cp(PRE[w]);tgt=null;DIRTY=1}else{from=cp(cur);tgt=PRE[w];t0=performance.now()}}
var last=0,run=false,DIRTY=1;
function live(){return H.classList.contains("th879h")&&!document.hidden&&(window.scrollY||0)<SH+40&&!sheet()&&!(window.SKY905&&SKY905.on())}
/* יהב 1.1: "שכבות על שכבות": השמיים הישנים רצו גם כשהשמיים החדשים מכסים אותם ואף אחד לא רואה. מוסתר = לא מצייר, ובודק פעם בשנייה אם חזר להיראות */
function frame(now){if(!run)return;if(!live()){run=false;return}if(!sky.getClientRects().length){last=0;setTimeout(function(){requestAnimationFrame(frame)},1000);return}requestAnimationFrame(frame);if(now-last<50)return;var dt=last?Math.min(.08,(now-last)/1000):0;last=now;render9(dt)}
function go(){if(!sky||!H.classList.contains("th879h")||window.SKY905&&SKY905.on())return stop();
 if(reduce){if(DIRTY){DIRTY=0;try{render9(0)}catch(e){}}return}
 if(live()&&!run){run=true;last=0;requestAnimationFrame(frame)}}
function stop(){run=false}
document.addEventListener("visibilitychange",go);
addEventListener("scroll",function(){scr();if(!run)go()},{passive:true});
var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){img=null;DIRTY=1;go()},150)});
/* צבע (יהב 27.11): ירוק רק לשליחה / וואטסאפ / שיתוף; כל שאר הכפתורים הראשיים — לבן עם זהב כמו "ליקוי חדש" בבית. רק מחלקה t9snd, בלי לגעת בטקסט או בפעולה */
var SNDR=/שלח|שתף|וואטסאפ|ווטסאפ|whatsapp/i,TGQ=0,TGR=new Set(),TGA=1,
 BQ='button,label,a.chip,a.btn,.chip[onclick],.btn[onclick],[role=button],.cmbgo,.resume',
 SQ='div,section,details,summary,form,header,ul,li,p,label,span,i,b,em',
 SELQ='.on,.a,.sel,[aria-pressed=true]',SELC='.wk3,.wkr4,.w86r,.w86rm,.spbt,.sq,.seg,.colbar,.qdst,.nav,#prvbar,.tl,#ast9lg,.ast9lc,#th9bg,.s9al';
function rgb(c){var m=c&&c.match(/[\d.]+/g);return m&&m.length>=3?[+m[0],+m[1],+m[2],m.length>3?+m[3]:1]:null}
function dg(c){return !!c&&c[3]>.5&&c[1]>c[0]*1.2&&c[1]>=c[2]*.95&&c[1]<175&&c[0]+c[1]+c[2]<390}
function dgl(c){return !!c&&c[3]>.4&&c[1]>c[0]*1.3&&c[1]>=c[2]*.95&&c[1]<135}
function bgc(cs){var c=rgb(cs.backgroundColor);if((!c||c[3]<.5)&&cs.backgroundImage&&cs.backgroundImage!='none'&&cs.backgroundImage.indexOf('url(')<0){var k=cs.backgroundImage.indexOf('rgb');if(k>=0)c=rgb(cs.backgroundImage.slice(k))}return c}
function bei(c){var t=c&&c[0]+c[1]+c[2];return !!c&&c[3]>.5&&c[0]>=c[2]+3&&c[0]>=c[1]-1&&t>600&&t<759&&c[0]-c[2]<=45}
function one(b){if(b.closest(SELC))return;var y=SNDR.test(b.textContent||"");if(b.classList.contains("t9snd")!=y){b.classList.toggle("t9snd",y);/* 1137: תיקון הניגודיות (crFix) רץ על הרקע הקודם והשאיר כתב אפור כהה על הירוק החדש */if(b.dataset.crf!=null){b.style.removeProperty("color");if(b.dataset.crf)b.style.setProperty("color",b.dataset.crf);delete b.dataset.crf}}if(y){b.classList.remove("t9pri","t9sec");return}
 if(b.classList.contains("t9pri")||b.classList.contains("t9sec")||b.classList.contains("t9on"))return;var cs=getComputedStyle(b),bg=bgc(cs);
 if(b.matches(SELQ)){if(dg(bg))b.classList.add("t9on");return}
 if(dg(bg))b.classList.add("t9pri");
 else if((parseFloat(cs.borderTopWidth)>=1&&dgl(rgb(cs.borderTopColor)))||(dgl(rgb(cs.color))&&!b.closest(".t9pri")))b.classList.add("t9sec")}
function srf(e){if(e.classList.contains("t9srf")||e.classList.contains("t9gfl")||!(e.className||e.getAttribute("style"))||e.closest(SELC)||e.closest(".t9pri,.t9snd,.t9on"))return;var c=rgb(getComputedStyle(e).backgroundColor);if(bei(c))e.classList.add("t9srf");else if(dg(c)&&!e.matches(BQ)&&!e.classList.contains("dlg9w")/* 1133: הכהיה שקופה מאחורי חלון, לא משטח ירוק */)e.classList.add("t9gfl")}
function sf1(f){return function(x){try{f(x)}catch(e){}}}
function scanR(r){if(!r||r.nodeType!=1||!r.matches)return;var a=sf1(one),b=sf1(srf);if(r.matches(BQ))a(r);r.querySelectorAll(BQ).forEach(a);if(r.matches(SQ))b(r);r.querySelectorAll(SQ).forEach(b)}
function tag(){TGQ=0;if(!H.classList.contains("th879")){TGR.clear();return}var all=TGA;TGA=0;if(all){TGR.clear();scanR(document.body);return}var L=[...TGR];TGR.clear();L.forEach(function(r){if(r.isConnected)scanR(r)})}
function tagS(m){if(m&&m.forEach)m.forEach(function(x){x.addedNodes&&x.addedNodes.forEach(function(n){if(n.nodeType==1)TGR.add(n);else if(n.parentElement)TGR.add(n.parentElement)})});else TGA=1;if(!TGQ)TGQ=requestAnimationFrame(tag)}
function init(){mk();var m=document.getElementById("main");if(m)try{var UPQ=0;new MutationObserver(function(){if(!UPQ)UPQ=requestAnimationFrame(function(){UPQ=0;upd()})}).observe(m,{childList:true})}catch(e){}/* 938: מהירות — עדכון אחד לכל פריים */
 try{new MutationObserver(tagS).observe(document.body,{childList:true,subtree:true})}catch(e){}tagS();var s=document.getElementById("sh");if(s)try{new MutationObserver(function(){if(!run)go()}).observe(s,{attributes:true,attributeFilter:["style"]})}catch(e){}
 try{new MutationObserver(function(){if(!run)go()}).observe(document.body,{childList:true})}catch(e){}
 upd()}
if(document.readyState=="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

}catch(e){}