/* YH · ערכת הגימור (שחור מוברש + זהב, עוזר מונפש, תמונת הבניינים) — 1074, יהב 6.12 "זה פשוט נראה מדהים, לעלות לאתר".
   שכבת מראה בלבד מעל האפליקציה: לא משנה פעולות, נתונים או הרשאות. ?skin=0 = המראה הקודם. ?th=light = בהיר.
   נבנה מ-demo/yhgate.js בלי מסך הכניסה המדומה (באתר — הכניסה האמיתית). */
(function () {
  'use strict';
  var D = document, W = window, Q = new URLSearchParams(location.search);
  function th0() {
    var q = Q.get('th'); if (q === 'light' || q === 'dark') return q;
    try { var t = localStorage.getItem('yh_th'); if (t === 'light') return 'light'; if (t === 'auto') return W.matchMedia && !matchMedia('(prefers-color-scheme: dark)').matches ? 'light' : 'dark'; /* שיפור 94: לפי הטלפון */ } catch (e) { }
    return 'dark'; /* יהב 6.12: "הכל שחור, יפה" — שחור קבוע; ?th=light רק להשוואה */
  }
  var TH = th0();
  /* שיפור 94: "לפי הטלפון" נקבע בכל פתיחה של האפליקציה, בלי טעינה באמצע עבודה */

  /* שכבת עיצוב GPT (yh-skin.css): בהיר/כהה משלנו; ערכת lux נשארת "בהיר" כבסיס. ?skin=0 = המראה הקודם להשוואה */
  var SKIN = Q.get('skin') !== '0', HT = D.documentElement;
  /* 1133: שמיים 2 (ירח, כוכבים, שקיעה, עננים וגשם משודרגים · yhsky2.js) — מתג כבוי עד "מאושר" של יהב. לראות: ?sky2=1. להדליק לכולם: SKY2_ON = 1 */
  var SKY2_ON = 0, SKY4 = Q.get('sky4') === '1', SKY5 = Q.get('sky5') !== '0', SKY2 = SKY5 || SKY4 || Q.get('sky2') === '1' || (SKY2_ON && Q.get('sky2') !== '0');
  /* איזו תמונת בניינים להוריד מראש: יום או ערב — לפי גובה השמש ומזג האוויר האחרון שנשמר (רק הערכה; הבחירה הסופית ב-yhsky2.js) */
  function hero2() { var j = null, R = Math.PI / 180; try { j = JSON.parse(localStorage.getItem('sm3_wx')).j; } catch (e) { } var la = (j && +j.latitude) || 31.77, lo = (j && +j.longitude) || 35.21, d = Date.now() / 864e5 - 10957.5, g = (357.53 + .9856 * d) * R, l = (280.46 + .98565 * d + 1.915 * Math.sin(g)) * R, de = Math.asin(.3978 * Math.sin(l)), ra = Math.atan2(.9175 * Math.sin(l), Math.cos(l)), H = (280.46 + 360.98565 * d + lo) * R - ra, el = Math.asin(Math.sin(la * R) * Math.sin(de) + Math.cos(la * R) * Math.cos(de) * Math.cos(H)) / R, c = j && j.current ? +j.current.weather_code : 0, S = W.YH_SCENE || {}; return el > 4 && !(c >= 51 && c <= 67) && !(c >= 80 && c <= 82) && c < 95 ? S.day || 'yh-hero-day.webp' : S.eve || 'yh-hero-eve.webp'; }
  /* מהירות: תמונת הבניינים והעוזר מתחילות לרדת מיד, בעדיפות גבוהה, כדי שיהיו מוכנות כשנכנסים */
  if (SKIN && Q.get('hero') !== 'live' && !SKY5) [SKY2 ? hero2() : 'yh-hero-tw.webp'].forEach(function (u) { try { var l = D.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = u; l.setAttribute('fetchpriority', 'high'); D.head.appendChild(l); var im = new Image(); im.fetchPriority = 'high'; im.src = u; (W.__yhpre = W.__yhpre || []).push(im); } catch (e) { } });
  function skin() {
    if (!SKIN) return;
    try { localStorage.setItem('lux_th', 'light'); } catch (e) { }
    HT.classList.remove('lux-dark', 'lux-wx'); HT.classList.add('lux-light', 'yhs'); HT.classList.toggle('yhphoto', Q.get('hero') !== 'live'); HT.classList.toggle('yhd', TH === 'dark'); var PAL = Q.get('pal'); HT.classList.toggle('yhpal', PAL === 'a' || PAL === 'b' || PAL === 'c' || PAL === 'd'); HT.classList.toggle('yhpal-b', PAL === 'b'); HT.classList.toggle('yhpal-c', PAL === 'c' || PAL === 'd'); HT.classList.toggle('yhpal-d', PAL === 'd'); HT.classList.toggle('yhfin', !PAL || PAL === 'fin'); /* לומי (19.12): הגוש הישן (yhast.js + yh-advisor.webp) לא נטען יותר — הדמות היחידה היא לומי */ var SK = Q.get('sk') === '1'; HT.classList.toggle('yhsk', SK); if (SK && !D.getElementById('yhskc')) { var LS = D.createElement('link'); LS.id = 'yhskc'; LS.rel = 'stylesheet'; LS.href = 'sk-bot.css?v=2'; (D.head || HT).appendChild(LS); var RS = D.createElement('script'); RS.src = 'yhrain.js?v=2'; RS.defer = true; (D.head || HT).appendChild(RS); }
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.content = TH === 'dark' ? '#0A0B0D' : '#F3F4F6';
  }

  /* כהה: האפליקציה מלאה רקעים לבנים "קשיחים". בדמה בלבד — מעבר אוטומטי שמחליף רקע בהיר בכרטיס כהה וטקסט כהה בבהיר (צבעי סטטוס נשמרים) */
  function rgb(c) { var m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; var a = m[1].split(',').map(parseFloat); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; }
  function lum(o) { return (0.299 * o.r + 0.587 * o.g + 0.114 * o.b) / 255; }
  function sat(o) { var mx = Math.max(o.r, o.g, o.b), mn = Math.min(o.r, o.g, o.b); return mx ? (mx - mn) / mx : 0; }
  var SKIP = /^(CANVAS|IMG|VIDEO|SVG|PATH|SCRIPT|STYLE|IFRAME|Y-L)$/i;
  /* כרטיסים שהעיצוב שלנו כבר צובע (שחור מוברש) — לא דורסים אותם בצבע קבוע */
  var YCARD = '.hmt,.crt3,.tkcard,.msbox,.crsec,.card,.crcard,.lqrow,.box,.lcard,.lst,.lstile,.it,.seg,.colbar,summary.hmsum,.k3,.lslob,.qrec,.t9sec';
  /* 1141 (יהב 2.1: "לוקח זמן"): קודם קוראים את כל הצבעים ורק אחר כך כותבים. קריאה וכתיבה לסירוגין הכריחו את הדפדפן לחשב מחדש את כל המסך על כל אלמנט, אחרי כל לחיצה.
     אותה תוצאה: מי שיורש צבע מהורה שהשתנה נבדק בסבב הבא, אחרי שהצבע של ההורה כבר נכתב */
  function darkPass() {
    if (!SKIN || TH !== 'dark') return;
    var roots = [].filter.call(D.body.children, function (x) { return !/^(luxh|yhg|th9bg|luxsat)$/.test(x.id) && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName) && !(x.id === 'sh' && x.style.display !== 'flex'); /* 1141: חלון סגור נשאר מוסתר עם אלפי אלמנטים. נצבע כשנפתח (shw) */ }), L = [];
    for (var k = 0; k < roots.length; k++) {
      var all = [roots[k]].concat([].slice.call(roots[k].getElementsByTagName('*')));
      for (var i = 0; i < all.length; i++) {
        var e = all[i]; if (SKIP.test(e.tagName) || e.closest('#luxh,.ast9lc,.ast9in,.nav,[data-yhkeep],#yhh') || (e.matches && e.matches(YCARD)) || e.closest('.pr,.t9pri,.wknew,.cmbgo,.gearb,.msbox button,.chip.sel,.chip.on,.myfrow,[data-wag="1"]'/* 1133 · D4: כפתור וואטסאפ ירוק, הטקסט הכהה שלו נשאר כהה */)) continue;
        L.push(e);
      }
    }
    for (var rd = 0; L.length && rd < 12; rd++) {
      var WR = [], next = [], ch = new Map(); /* אלמנט שצבעו ישתנה (או מחכה) ← הצבע שהיה לו */
      for (var n = 0; n < L.length; n++) {
        var x = L[n], cs = getComputedStyle(x), cc = cs.color, pa = x.parentElement;
        if (ch.size && pa && ch.get(pa) === cc) { ch.set(x, cc); next.push(x); continue; }
        var b = rgb(cs.backgroundColor), bi = cs.backgroundImage, c = rgb(cc), bt = cs.borderTopColor, bw = cs.borderTopWidth, nc = null;
        if (b && b.a > 0.35 && lum(b) > 0.72 && sat(b) < 0.25) WR.push([x, 'background-color', '#1B2026']);
        if (bi.indexOf('gradient') > -1 && /rgba?\((2[3-5]\d|1[89]\d), ?(2[3-5]\d|1[89]\d)/.test(bi)) { WR.push([x, 'background-image', 'none']); if (!b || b.a < 0.35) WR.push([x, 'background-color', '#1B2026']); }
        if (c && lum(c) < 0.42 && sat(c) < 0.35) nc = lum(c) < 0.3 ? '#F3F5F7' : '#9BA3AE';
        else if (c && lum(c) < 0.34) nc = 'rgb(' + [c.r, c.g, c.b].map(function (v) { return Math.round(v + (255 - v) * 0.55); }).join(',') + ')';
        if (nc) { WR.push([x, 'color', nc]); ch.set(x, cc); }
        var bc = nc && bt === cc ? (nc === '#F3F5F7' ? { r: 243, g: 245, b: 247 } : nc === '#9BA3AE' ? { r: 155, g: 163, b: 174 } : rgb(nc)) : rgb(bt); /* מסגרת בצבע הטקסט */
        if (bc && bw !== '0px' && lum(bc) > 0.75 && sat(bc) < 0.2) WR.push([x, 'border-color', 'rgba(255,255,255,.09)']);
      }
      for (var w = 0; w < WR.length; w++) WR[w][0].style.setProperty(WR[w][1], WR[w][2], 'important');
      L = next;
    }
  }
  var dpT = 0;
  function dpSoon() { if (dpT) return; dpT = setTimeout(function () { dpT = 0; try { darkPass(); } catch (x) { } }, 120); }
  if (SKIN) { var mo = new MutationObserver(dpSoon); var st0 = function () { mo.observe(D.body, { childList: true, subtree: true }); var sh = D.getElementById('sh'); if (sh) new MutationObserver(function () { if (sh.style.display === 'flex') dpSoon(); }).observe(sh, { attributes: true, attributeFilter: ['style'] }); dpSoon(); }; if (D.body) st0(); else D.addEventListener('DOMContentLoaded', st0); }
  if (SKIN) { var L = D.createElement('link'); L.rel = 'stylesheet'; L.href = 'yh-skin.css?v=66'; (D.head || HT).appendChild(L); skin(); var HS = D.createElement('script'); HS.src = 'yhhome.js?v=28'; (D.head || HT).appendChild(HS);
    new MutationObserver(function () { if (HT.classList.contains('lux-dark') || !HT.classList.contains('yhs') || (Q.get('hero') !== 'live' && !HT.classList.contains('yhphoto'))) skin(); }).observe(HT, { attributes: true, attributeFilter: ['class'] }); }
  /* תמונת GPT + שמיים חיים: המנוע מצייר רק שמיים/עננים/גשם לפי מזג האוויר האמיתי, והבניינים של GPT (בלי שמיים) מעליו */
  function photoSky() {
    if (!SKIN || Q.get('hero') === 'live') return;
    if (SKY2) { HT.classList.add('yhsky2'); var S2 = D.createElement('script'); S2.src = 'yhsky2.js?v=1'; S2.onerror = function () { SKY2 = 0; HT.classList.remove('yhsky2'); vSky(); }; (D.head || HT).appendChild(S2); if (SKY4) { /* שמיים 4: סרטונים אמיתיים והבניין באור שלהם — כבוי, רק ב-?sky4=1 */ S2.onload = function () { var S4 = D.createElement('script'); S4.src = 'yhsky4.js?v=1'; S4.onerror = function () { SKY4 = 0; }; (D.head || HT).appendChild(S4); }; } if (SKY5) { /* שמיים 5: סרטון לכל מצב, ירח וברקים — כבוי, רק ב-?sky5=1. נכשל: חוזרים לשמיים 2 */ var S2o = S2.onload; S2.onload = function () { if (S2o) S2o(); var S5 = D.createElement('script'); S5.src = 'yhsky5.js?v=3'; S5.onload = function () { try { var s5 = raw5(); W.yhSky5.pre(W.yhSky5.pick(W.yhSky2.kind(s5), s5), SCN); } catch (e) { } vSky(); }; S5.onerror = function () { SKY5 = 0; vSky(); }; (D.head || HT).appendChild(S5); }; } if (Q.get('sky3') === '1' && !SKY5) { /* שמיים 3: שכבת אור ומזג אוויר מעל שמיים 2 — כבויה, רק ב-?sky3=1 */ var S3 = D.createElement('script'); S3.src = 'yhsky3.js?v=1'; S3.onload = function () { if (W.yhSkyGo) W.yhSkyGo(); }; (D.head || HT).appendChild(S3); } }
    var n = 0, iv = setInterval(function () {
      var e = W.__lux && W.__lux.eng; if (!e && ++n < 120) return; clearInterval(iv); if (!e) return;
      try { e.setBuildingVisible(false); } catch (x) { }
      /* איכות גבוהה קבועה (יהב 6.12: "שהגרפיקה תהיה ממש גבוהה") — בלי הורדת איכות אוטומטית */
      try { e.o.quality = 1; e.yhHQ = 1; e.quality = 1; e.maxDpr = 2; e.cloudScaleOpt = 1; /* 1076 (יהב "איכות העננים"): עננים בחדות מלאה */ e.fScene = null; e.resize(); } catch (x) { }
      /* מזג האוויר הנוכחי כמחלקה — לגשם מלפני המגדלים ולרוח בעצים */
      wxCls(); vSky(); var wO = null; setInterval(function () { var a = wxCls(); if (SKY2) { var w = null; try { w = (0, eval)('typeof WX!=="undefined"?WX:null'); } catch (x) { } if (w !== wO) { wO = w; a = true; } } if (a) vSky(); }, 1000); /* 1133: מזג האוויר השתנה — השמיים מתחלפים יחד עם הגשם, לא אחרי עד דקה */
    }, 400);
    var lastWx = '';
    function wxCls() { var e = W.__lux && W.__lux.eng, n2 = ''; if (!e) return false; try { n2 = e.weatherName(); } catch (x) { } if (!n2 || n2 === lastWx) return false; if (lastWx) HT.classList.remove('yhwx-' + lastWx); HT.classList.add('yhwx-' + n2); lastWx = n2; return true; }
    /* סצנה: תמונת המגדלים + עצים שזזים ברוח (כל עץ שכבה נפרדת, באותו מיקום בדיוק כמו בתמונה) */
    var TR = [[4.391, 75.195, 12.294, 10.742], [17.563, 75.977, 11.526, 9.961], [33.589, 76.465, 10.867, 8.984], [48.299, 77.148, 12.075, 8.008], [79.912, 78.125, 8.782, 6.641], [89.462, 78.613, 7.684, 6.152], [97.475, 79.297, 2.525, 5.273]];
    var sn = 0, siv = setInterval(function () {
      var h = D.getElementById('luxh'); if (!h && ++sn < 100) return; clearInterval(siv); if (!h || h.querySelector('.yhscn')) return;
      var sc = D.createElement('div'); sc.className = 'yhscn'; sc.setAttribute('aria-hidden', 'true');
      var bx = D.createElement('div'); bx.className = 'yhscb'; sc.appendChild(bx);
      TR.forEach(function (t, i) { var im = D.createElement('i'); im.className = 'yhtr'; im.style.cssText = 'left:' + t[0] + '%;top:' + t[1] + '%;width:' + t[2] + '%;height:' + t[3] + '%;' + (SKY2 ? '' : 'background-image:url(trees/t' + i + '.webp);') + 'animation-delay:' + (-i * 0.73).toFixed(2) + 's;animation-duration:' + (3.1 + (i % 3) * 0.55).toFixed(2) + 's'; bx.appendChild(im); });
      var rn = D.createElement('div'); rn.className = 'yhrain'; sc.appendChild(rn);
      if (Q.get('sk') === '1') { var sk1 = D.createElement('div'); sk1.className = 'yhsky'; var sk2 = D.createElement('div'); sk2.className = 'yhmist'; sc.insertBefore(sk2, bx); sc.insertBefore(sk1, sk2); var fl = D.createElement('div'); fl.className = 'yhflash'; sc.appendChild(fl); }
      h.appendChild(sc); HT.classList.add('yhscene');
      function fit() { var r = sc.getBoundingClientRect(), k = Math.max(r.width / 911, r.height / 1024), w = 911 * k, hh = 1024 * k; bx.style.cssText = 'width:' + w + 'px;height:' + hh + 'px;left:' + ((r.width - w) / 2) + 'px;top:0'; }
      fit(); try { var ro = new ResizeObserver(fit); ro.observe(h); ro.observe(sc); } catch (x) { W.addEventListener('resize', fit); }
    }, 300);
    /* 1133: שעון, זריחה ושקיעה לפי מיקום הפרויקט (wxCfg, אותו חישוב שמש של lux/wx.js) — לא שעות קבועות ולא שעון הטלפון.
       אותם מרווחים כמו שהיו נכונים בדצמבר: זריחה מ-36 דק' לפני עד 48 אחרי, שקיעה משעה לפני עד 42 דק' אחרי */
    function prjLoc() { var c = null; try { c = (0, eval)('typeof wxCfg=="function"?wxCfg():null'); } catch (e) { } return { lat: c && isFinite(+c.lat) ? +c.lat : 31.7683, lon: c && isFinite(+c.lon) ? +c.lon : 35.2137, tz: (c && c.tz) || 'Asia/Jerusalem' }; }
    function skyMs(P) { var tm = Q.get('t'), now = Date.now(); if (!tm || !/^\d{1,2}:\d{2}$/.test(tm)) return now; var S = W.LUXWX.sun, q = S.localParts(now, P.tz), p = tm.split(':'); return S.localToUTC(q.y, q.m, q.d, +p[0], +p[1], P.tz); }
    function sunNow(ms, P) {
      var S = W.LUXWX && W.LUXWX.sun; if (!S) return null; P = P || prjLoc(); if (ms == null) ms = skyMs(P);
      var q = S.localParts(ms, P.tz), d = S.day(ms, P.lat, P.lon, P.tz), H = 36e5, c;
      if (d.rise == null || d.set == null) c = S.position(ms, P.lat, P.lon).el > 0 ? 'day' : 'night';
      else c = ms >= d.rise + .8 * H && ms < d.set - H ? 'day' : ms >= d.rise - .6 * H && ms < d.set + .7 * H ? 'dusk' : 'night';
      return { h: q.h + q.mi / 60, tod: c, am: ms < d.noon, rise: d.rise, set: d.set, ms: ms };
    }
    W.yhSun = sunNow;
    function clk() { var s = sunNow(); if (s) return s; var tm = Q.get('t'), h; if (tm && /^\d{1,2}:\d{2}$/.test(tm)) { var p = tm.split(':'); h = +p[0] + p[1] / 60; } else { var d = new Date(); h = d.getHours() + d.getMinutes() / 60; } return { h: h, am: h < 12, tod: h >= 7.2 && h < 15.6 ? 'day' : (h >= 5.8 && h < 7.2) || (h >= 15.6 && h < 17.3) ? 'dusk' : 'night' }; } /* המנוע עוד לא נטען — השעות הישנות, ומתעדכן לפני שהשמיים מוצגים */
    function tod() {
      var c = clk().tod; if (HT.classList.contains('yhtod-' + c)) return;
      HT.classList.remove('yhtod-day', 'yhtod-dusk', 'yhtod-night'); HT.classList.add('yhtod-' + c);
    }
    tod(); setInterval(tod, 60000);
    /* 1084 (יהב 7.12 "מאושר"): שמיים אמיתיים — סרטון שמיים (sky/) לפי מזג האוויר והשעה, מאחורי תמונת המגדלים, במקום העננים המצוירים */
    /* רק סרטונים בלי קרקע/ים בולטים בתחתית (נבחרו מול הצילומים) */
    var VS = { rain: ['rain-9624'], storm: ['storm-9704'], cloudy: ['cloudy-9680', 'cloudy-118'], partly: ['noon-26108', 'morning-51105'],
      morning: ['morning-51105', 'noon-51102'], noon: ['noon-26108', 'noon-51102'], sunrise: ['sunrise-26532', 'sunrise-21143'], sunset: ['sunset-4119', 'partly-3133'],
      night: ['night-4148', 'night-1704'], nightc: ['night-45587'] };
    var vNow = '', vn = 0;
    function vClip() {
      var c = HT.className, d = new Date(), K = clk();
      var ph = /yhtod-night/.test(c) ? 'night' : /yhtod-dusk/.test(c) ? (K.am ? 'sunrise' : 'sunset') : (K.h < 10.5 ? 'morning' : 'noon');
      var w = (/yhwx-(\w+)/.exec(c) || [])[1] || 'clear', k;
      if (/storm/.test(w)) k = 'storm'; else if (/rain|drizzle/.test(w)) k = ph === 'night' ? 'night' : 'rain';
      else if (/cloud|overcast|fog|haze/.test(w)) k = ph === 'night' ? 'nightc' : 'cloudy'; else if (/partly/.test(w)) k = ph === 'night' ? 'night' : 'partly'; else k = ph;
      var L = VS[k], day = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); return L[day % L.length];
    }
    function nCloud() { var w = (/yhwx-(\w+)/.exec(HT.className) || [])[1] || 'clear'; return /storm|rain|drizzle/.test(w) ? 3 : /cloud|overcast|fog|haze/.test(w) ? 2 : /partly/.test(w) ? 1 : 0; }
    var NS = null;
    function nSkyOff(box) { if (NS) { NS.stop = 1; NS = null; } var c = box.querySelector('.yhnsk'); if (c) c.remove(); }
    function nSky(box, cl) {
      nSkyOff(box);
      var cv = D.createElement('canvas'); cv.className = 'yhnsk'; cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; box.insertBefore(cv, box.querySelector('.yhvg')); /* 1133: מתחת לשכבה שנמסה */
      var g = cv.getContext('2d'), st = { stop: 0 }; NS = st;
      var sd = 7; function rnd() { sd = sd * 16807 % 2147483647; return (sd - 1) / 2147483646; }
      var W = 0, H = 0, R = 1, stars = [], clouds = [], bg = null, moonC = null;
      var NOMOON = 1;
      /* שלב הירח האמיתי לפי התאריך (מולד ידוע 6.1.2000) ומיקום לפי השעה */
      var now = new Date(), hh = clk().h;
      var ph = ((now.getTime() / 864e5 - 10957.76) / 29.530588853) % 1; if (ph < 0) ph += 1; if (Q.get('mp')) ph = +Q.get('mp');
      function mk(w, h) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
      function build() {
        var r = box.getBoundingClientRect(); R = Math.min(2, window.devicePixelRatio || 1);
        W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * R); cv.height = Math.round(H * R);
        bg = mk(W * R, H * R); var b = bg.getContext('2d'), gr = b.createLinearGradient(0, 0, 0, bg.height);
        gr.addColorStop(0, '#050a18'); gr.addColorStop(.35, '#0b1630'); gr.addColorStop(.7, '#16233f'); gr.addColorStop(1, '#2a2e40');
        b.fillStyle = gr; b.fillRect(0, 0, bg.width, bg.height);
        var gl = b.createRadialGradient(bg.width * .5, bg.height * 1.05, 0, bg.width * .5, bg.height * 1.05, bg.height * .75); gl.addColorStop(0, 'rgba(255,170,100,.16)'); gl.addColorStop(1, 'rgba(255,170,100,0)'); b.fillStyle = gl; b.fillRect(0, 0, bg.width, bg.height);
        sd = 7; stars = []; var n = cl >= 2 ? 14 : cl === 1 ? 32 : 46;
        for (var i = 0; i < n; i++) { var y = Math.pow(rnd(), 1.4) * .62; stars.push({ x: rnd(), y: y, s: .45 + rnd() * .75 + (i < 3 ? .6 : 0), a: .35 + rnd() * .5 + (i < 3 ? .2 : 0), f: .6 + rnd() * 1.6, o: rnd() * 6.3 }); }
        clouds = []; var cn = [3, 6, 10, 12][cl];
        for (var j = 0; j < cn; j++) { var cw = W * (.35 + rnd() * .45), ch = cw * .5, c = mk(cw * R, ch * R), x = c.getContext('2d'), al = cl >= 2 ? .2 + rnd() * .14 : .1 + rnd() * .1;
          for (var k = 0; k < 9; k++) { var bx = (.15 + rnd() * .7) * c.width, by = (.42 + rnd() * .16) * c.height, br = Math.min(c.height * .4, (.12 + rnd() * .14) * c.width), q = x.createRadialGradient(bx, by, 0, bx, by, br);
            q.addColorStop(0, 'rgba(150,163,190,' + al + ')'); q.addColorStop(1, 'rgba(150,163,190,0)'); x.fillStyle = q; x.fillRect(0, 0, c.width, c.height); }
          clouds.push({ c: c, x: rnd() * (W + cw) - cw, y: H * (-.04 + rnd() * (cl >= 2 ? .5 : .38)), v: 2.5 + rnd() * 4 }); }
        /* הירח: עיגול מואר לפי השלב, עם ים ירחי עדין */
        var mr = Math.max(7, Math.min(W, H) * .03); moonC = mk(mr * 2.4 * R, mr * 2.4 * R); var m = moonC.getContext('2d'), cx = moonC.width / 2, cy = moonC.height / 2, rr = mr * R, kk = Math.cos(2 * Math.PI * ph), wax = ph < .5;
        m.save(); if (!wax) { m.translate(moonC.width, 0); m.scale(-1, 1); }
        m.beginPath(); m.arc(cx, cy, rr, -Math.PI / 2, Math.PI / 2, false);
        if (kk < 0) m.ellipse(cx, cy, Math.abs(kk) * rr, rr, 0, Math.PI / 2, Math.PI * 1.5, false); else m.ellipse(cx, cy, Math.abs(kk) * rr, rr, 0, Math.PI / 2, -Math.PI / 2, true);
        m.closePath(); var mg = m.createRadialGradient(cx - rr * .3, cy - rr * .3, 0, cx, cy, rr); mg.addColorStop(0, '#fbf8ee'); mg.addColorStop(1, '#ddd8c8'); m.fillStyle = mg; m.fill(); m.clip();
        [[-.3, -.2, .32], [.25, .15, .26], [-.05, .38, .2], [.35, -.35, .15]].forEach(function (s) { m.fillStyle = 'rgba(150,150,140,.28)'; m.beginPath(); m.arc(cx + s[0] * rr, cy + s[1] * rr, s[2] * rr, 0, 7); m.fill(); });
        m.restore(); st.mr = mr; st.lit = (1 - kk) / 2;
      }
      function moonXY() { var tr = (12 + ph * 24.84) % 24, ha = hh - tr; while (ha > 12) ha -= 24; while (ha < -12) ha += 24; if (Math.abs(ha) > 6.2) return null; var a = Math.cos(ha / 6.2 * Math.PI / 2); return { x: W * (.78 + ha / 6.2 * .16), y: H * (.53 - a * .21) }; } /* מסלול הירח בפס השמיים שבין המגדלים, מתחת לכותרת */
      var last = 0, t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function frame(ts) {
        if (st.stop || (still && st.drawn)) return; if (!still && offHome()) { st.idle = 1; return; } if (!still) requestAnimationFrame(frame);
        if (ts - last < 45 && !still) return; var dt = Math.min(.2, (ts - last) / 1000); last = ts; if (D.hidden) return; st.drawn = 1;
        var r = box.getBoundingClientRect(); if (!r.width) return; if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 2) build();
        var t = (ts - t0) / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(R, 0, 0, R, 0, 0);
        /* 1127 (יהב 16.12 "מאושר: שמי לילה — לכבות ירח וכוכבים בשכבת השמיים של ערכת הגימור"): לא מציירים כוכבים וירח; הרקע והעננים כמו קודם */
        g.globalAlpha = 1; var mp = NOMOON ? null : moonXY();
        if (!NOMOON) for (var i = 0; i < stars.length; i++) { var s = stars[i], a = s.a * (.78 + .22 * Math.sin(t * s.f + s.o)); g.globalAlpha = a; g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(s.x * W, s.y * H, s.s, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        if (mp && st.lit > .03) { var gl = g.createRadialGradient(mp.x, mp.y, 0, mp.x, mp.y, st.mr * 7); gl.addColorStop(0, 'rgba(220,228,255,' + (.22 * st.lit) + ')'); gl.addColorStop(1, 'rgba(220,228,255,0)'); g.fillStyle = gl; g.fillRect(mp.x - st.mr * 7, mp.y - st.mr * 7, st.mr * 14, st.mr * 14); g.drawImage(moonC, mp.x - st.mr * 1.2, mp.y - st.mr * 1.2, st.mr * 2.4, st.mr * 2.4); }
        for (var j = 0; j < clouds.length; j++) { var c = clouds[j], cw = c.c.width / R; if (!still) c.x += c.v * dt; if (c.x > W) c.x = -cw; g.drawImage(c.c, c.x, c.y, cw, c.c.height / R); }
      }
      if (still) st.draw1 = function () { if (!st.stop && !st.drawn) frame(performance.now()); }; /* 1217: הפחתת תנועה — אם הפריים היחיד נפל כשהדף מוסתר, מציירים תמונה עומדת אחת בחזרה */
      st.wake = function () { if (st.idle && !st.stop) { st.idle = 0; last = performance.now(); requestAnimationFrame(frame); } };
      build(); requestAnimationFrame(frame);
    }
    function vSky() {
      var h = D.getElementById('luxh'); if (!h) { if (++vn < 300) setTimeout(vSky, 100); return; } tod(); /* 1133: קודם השעה הנכונה, אחר כך השמיים */ /* 1087 (יהב 7.12 "לוקח 3–4 שניות"): מתחילים מיד */
      var box = h.querySelector('.yhvsky'), v;
      if (SKY2) return sky2(h, box);
      if (!box) { box = D.createElement('div'); box.className = 'yhvsky'; box.setAttribute('aria-hidden', 'true'); v = D.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; box.appendChild(v); var sc = h.querySelector('.yhscn'); h.insertBefore(box, sc || null); v.addEventListener('playing', function () { HT.classList.add('yhvs'); box.classList.add('on'); }); }
      wxCls(); v = box.querySelector('video'); var f = vClip();
      /* 1089 (יהב 7.12 "בלילה טיפה כוכבים, ירח אמיתי, קצת עננים חולפים"): לילה = שמיים מצוירים בזמן אמת במקום סרטון שביל החלב */
      var cl = /yhtod-night/.test(HT.className) ? nCloud() : -1, key = cl >= 0 ? 'nsky' + cl : f;
      if (key !== vNow) {
        var first = !vNow; vNow = key; vSrc = '';
        if (cl >= 0) swap(box, v, first, null, function () { try { v.pause(); } catch (x) { } v.removeAttribute('src'); v.removeAttribute('poster'); box.style.backgroundImage = 'none'; box.style.backgroundColor = '#0a1226'; box.classList.remove('on'); HT.classList.add('yhvs'); nSky(box, cl); });
        else swap(box, v, first, 'sky/p/' + f + '.jpg', function () { nSkyOff(box); box.style.backgroundColor = ''; v.poster = 'sky/p/' + f + '.jpg'; box.style.backgroundImage = 'url(sky/p/' + f + '.jpg)'; HT.classList.add('yhvs'); box.classList.remove('on'); play(v, f); });
      } else if (cl < 0 && vSrc !== f) play(v, f);
    }
    /* 1133: חילוף שמיים רך — המראה הקודם (תמונה + פריים אחרון של הסרטון / ציור הלילה) נמס 1.5 שנ' מעל החדש, אחרי שהתמונה החדשה כבר ירדה. בלי קפיצה ובלי מסך ריק */
    function swap(box, v, first, img, apply) {
      if (first) return apply();
      var k = vNow, done = 0;
      function go() {
        if (done || k !== vNow) return; done = 1; [].forEach.call(box.querySelectorAll('.yhvg'), function (x) { x.remove(); });
        var g = D.createElement('div'), on = box.classList.contains('on'), nc = box.querySelector('.yhnsk'); g.className = 'yhvg'; g.style.backgroundImage = box.style.backgroundImage; g.style.backgroundColor = box.style.backgroundColor;
        if (nc) { if (NS) { NS.stop = 1; NS = null; } g.appendChild(nc); nc.className = 'yhvo'; }
        else if (on) try { var c = D.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); g.appendChild(c); } catch (x) { }
        box.appendChild(g); apply(); g.getBoundingClientRect(); g.style.opacity = 0; setTimeout(function () { g.remove(); }, 1600);
      }
      if (!img) return go(); var im = new Image(); im.onload = im.onerror = go; im.src = img; setTimeout(go, 3000);
    }
    /* 1133: סרטון (1–3 מ"ב) יורד רק כשמזג האוויר ידוע ועדכני — קודם ירד סרטון "בהיר" ומיד הוחלף; עד אז התמונה שלו (מקסימום 12 שנ') */
    var vSrc = '', vT0 = performance.now();
    /* שמיים 2: גובה השמש, וגבולות השמיים הפתוחים (מימין למגדל, מעל הבניין הנמוך, מתחת לשורות הכותרת) */
    function sunEl(ms) { var P = prjLoc(); return W.LUXWX && W.LUXWX.sun ? W.LUXWX.sun.position(ms, P.lat, P.lon).el : 20; }
    /* הסצנה של הפרויקט: תמונת הבניינים, מידותיה, פס הכביש והשמיים הפתוחים (בחלקים מהתמונה). פרויקט חדש = ערכים אחרים כאן בלבד */
    var SCN = Object.assign({ day: 'yh-hero-day.webp', eve: 'yh-hero-eve.webp', w: 911, h: 1024, horizon: .745, road: [.865, .95], open: [.615, .933, .363] }, W.YH_SCENE || {}), LOOK = null;
    function wxRaw() { var w = null, c; try { w = (0, eval)('typeof WX!=="undefined"?WX:null'); } catch (e) { } c = w && w.j && w.j.current; var hot = 32; try { hot = +(0, eval)('wxCfg().h') || 32; } catch (e) { } var tw = Q.get('wx'), TW = { clear: 0, partly: 2, cloudy: 3, haze: 45, drizzle: 51, rain: 63, pour: 65, storm: 95, snow: 73, wind: 0, sharav: 0 };
      if (tw && TW[tw] != null) return { code: TW[tw], pr: 0, wind: tw === 'wind' ? 45 : 10, gust: tw === 'wind' ? 60 : 15, temp: tw === 'sharav' ? 39 : 20, hot: hot }; return c ? { code: +c.weather_code, pr: +c.precipitation || 0, wind: +c.wind_speed_10m || 0, gust: +c.wind_gusts_10m || 0, temp: c.temperature_2m == null ? 20 : +c.temperature_2m, hot: hot } : { code: 0, pr: 0, wind: 8, gust: 12, temp: 20, hot: hot }; }
    function look2() { var ms = skyMs(prjLoc()), s = wxRaw(); s.el = sunEl(ms); s.am = clk().am; s.day = Math.floor((ms + 72e5) / 864e5); LOOK = W.yhSky2.look(s); if (W.yhSky4) LOOK = W.yhSky4.look(LOOK, s); if (W.yhSky3) W.yhSky3.clip(LOOK); return LOOK; }
    /* שמיים 5: אותם נתונים של שמיים 2. מזג האוויר עוד לא ירד: האחרון שנשמר בטלפון (עד 3 שעות), וברגע שמגיע חדש המעבר רך (הבדיקה כל שנייה למעלה) */
    function raw5() { var s = wxRaw(), ms = skyMs(prjLoc()), w = null, K = clk(); try { w = (0, eval)('typeof WX!=="undefined"?WX:null'); } catch (e) { } if (!Q.get('wx') && !(w && w.j && w.j.current)) try { var j = JSON.parse(localStorage.getItem('sm3_wx')), c = j && j.j && j.j.current; if (c && Date.now() - (j.t || 0) < 3 * 36e5) Object.assign(s, { code: +c.weather_code, pr: +c.precipitation || 0, wind: +c.wind_speed_10m || 0, gust: +c.wind_gusts_10m || 0, temp: +c.temperature_2m }); } catch (e) { } s.el = sunEl(ms); s.am = K.am; s.h = K.h; return s; }
    function sky2(h, box) {
      var sc = h.querySelector('.yhscn'), S2 = W.yhSky2; if (!S2 || (SKY4 && !W.yhSky4) || (SKY5 && !W.yhSky5) || !sc || !sc.querySelector('.yhscb').style.width) { clearTimeout(vSky.t); vSky.t = setTimeout(vSky, 60); return; }
      if (!box) { box = D.createElement('div'); box.className = 'yhvsky'; box.setAttribute('aria-hidden', 'true'); h.insertBefore(box, sc); HT.classList.add('yhvs'); }
      wxCls(); var r = sc.getBoundingClientRect(), top = r.top - h.getBoundingClientRect().top, k = Math.max(r.width / SCN.w, r.height / SCN.h), wt = wxWait(), nc = navigator.connection;
      if (SKY5) { W.yhSky5.frame({ h: h, box: box, sc: sc, scn: SCN, s: raw5(), sky: top + SCN.horizon * SCN.h * k, still: matchMedia('(prefers-reduced-motion: reduce)').matches || !!(nc && nc.saveData), ms: function () { return skyMs(prjLoc()); }, loc: prjLoc, band: band2 }); return; }
      S2.frame({ h: h, box: box, sc: sc, look: look2(), scn: SCN, sky: top + SCN.horizon * SCN.h * k, wait: wt, still: matchMedia('(prefers-reduced-motion: reduce)').matches || !!(nc && nc.saveData), off: offHome() || D.hidden, ms: function () { return skyMs(prjLoc()); }, loc: prjLoc, el: sunEl, band: band2 }); if (W.yhSky4) W.yhSky4.frame({ h: h, box: box, sc: sc, look: LOOK, scn: SCN, sky: top + SCN.horizon * SCN.h * k }); if (W.yhSky3) { var P3 = prjLoc(); W.yhSky3.frame({ h: h, box: box, sc: sc, look: LOOK, scn: SCN, sky: top + SCN.horizon * SCN.h * k, ms: skyMs(P3), loc: P3, raw: wxRaw(), hour: clk().h, still: matchMedia('(prefers-reduced-motion: reduce)').matches || !!(nc && nc.saveData), off: offHome() }); }
      if (wt) { clearTimeout(vSky.t); vSky.t = setTimeout(vSky, 300); }
    }
    function band2(w, h) {
      var top = (D.querySelector('#luxh .yhscn') || {}).offsetTop || 110, k = Math.max(w / SCN.w, (h - top) / SCN.h), x0 = (w - SCN.w * k) / 2, b0 = D.querySelector('#luxh .yhvsky').getBoundingClientRect(), tb = 0;
      [].forEach.call(D.querySelectorAll('#main .crhd2 .wxline,#main .crhd2 .al9,#yhtt h1,#yhtt small'), function (e) { var r = e.getBoundingClientRect(); if (r.width) tb = Math.max(tb, r.bottom - b0.top); });
      var y1 = top + SCN.open[2] * SCN.h * k, y0 = Math.min(y1, Math.max(top + 24, tb + 26)); return { x0: x0 + SCN.open[0] * SCN.w * k, x1: Math.min(w - 26, x0 + SCN.open[1] * SCN.w * k), y0: y0, y1: y1 };
    }
    function wxWait() { var e = W.__lux && W.__lux.eng; if (!e || e.state !== 'auto' || performance.now() - vT0 > 12000) return false; if (e.code == null) return true; var w = null; try { w = (0, eval)('typeof WX!=="undefined"?WX:null'); } catch (x) { } return !!w && Date.now() - w.t > 30 * 60000; }
    function play(v, f) {
      var lite = !!(navigator.connection && navigator.connection.saveData);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || lite) { vSrc = f; return; }
      if (wxWait()) { setTimeout(vSky, 300); return; }
      vSrc = f; v.src = 'sky/hq/' + f + '.mp4'; /* 1085: מואט, לולאה חלקה */ if (offHome()) return; try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (x) { }
    }
    /* 1133 (עומס על הטלפון): מחוץ למסך הבית הסרטון ושמי הלילה נעצרים; חוזרים לבית — ממשיכים מאותו מקום */
    function offHome() { return HT.classList.contains('lux') && !HT.classList.contains('lux-home'); }
    var offW = false;
    new MutationObserver(function () {
      var o = offHome(); if (o === offW) return; offW = o; var v = D.querySelector('#luxh .yhvsky video');
      if (o) { if (v) v.pause(); } else { if (NS && NS.wake) NS.wake(); if (v && v.src && !D.hidden) try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (x) { } }
    }).observe(HT, { attributes: true, attributeFilter: ['class'] });
    vSky(); setInterval(vSky, 60000); W.yhSkyGo = vSky; /* לבדיקות: לעדכן מיד אחרי שינוי שעה */
    D.addEventListener('visibilitychange', function () { if (!D.hidden && NS && NS.draw1) NS.draw1(); var v = D.querySelector('#luxh .yhvsky video'); if (!v || !v.src) return; if (D.hidden) v.pause(); else if (!offHome()) { try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (x) { } } });
  }
  photoSky();
  applyWx();
  /* מזג אוויר/שעה לתצוגה בלבד */
  function applyWx() {
    var wx = Q.get('wx'), tm = Q.get('t'); if (!wx && !tm) return;
    var n = 0, iv = setInterval(function () {
      var e = W.__lux && W.__lux.eng; if (!e && ++n < 60) return; clearInterval(iv); if (!e) return;
      try {
        if (tm && /^\d{1,2}:\d{2}$/.test(tm)) { var p = tm.split(':'), d = new Date(); d.setHours(+p[0], +p[1], 0, 0); e.setTime(d.getTime()); }
        if (wx) e.set(wx);
      } catch (x) { }
    }, 500);
  }
})();
