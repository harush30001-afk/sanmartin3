/* YH · ערכת הגימור (שחור מוברש + זהב, עוזר מונפש, תמונת הבניינים) — 1074, יהב 6.12 "זה פשוט נראה מדהים, לעלות לאתר".
   שכבת מראה בלבד מעל האפליקציה: לא משנה פעולות, נתונים או הרשאות. ?skin=0 = המראה הקודם. ?th=light = בהיר.
   נבנה מ-demo/yhgate.js בלי מסך הכניסה המדומה (באתר — הכניסה האמיתית). */
(function () {
  'use strict';
  var D = document, W = window, Q = new URLSearchParams(location.search);
  function th0() {
    var q = Q.get('th'); if (q === 'light' || q === 'dark') return q;
    try { if (localStorage.getItem('yh_th') === 'light') return 'light'; } catch (e) { }
    return 'dark'; /* יהב 6.12: "הכל שחור, יפה" — שחור קבוע; ?th=light רק להשוואה */
  }
  var TH = th0();

  /* שכבת עיצוב GPT (yh-skin.css): בהיר/כהה משלנו; ערכת lux נשארת "בהיר" כבסיס. ?skin=0 = המראה הקודם להשוואה */
  var SKIN = Q.get('skin') !== '0', HT = D.documentElement;
  /* מהירות: תמונת הבניינים והעוזר מתחילות לרדת מיד, בעדיפות גבוהה, כדי שיהיו מוכנות כשנכנסים */
  if (SKIN && Q.get('hero') !== 'live') ['yh-hero-tw3.webp', 'yh-advisor.webp?v=1'].forEach(function (u) { try { var l = D.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = u; l.setAttribute('fetchpriority', 'high'); D.head.appendChild(l); var im = new Image(); im.fetchPriority = 'high'; im.src = u; (W.__yhpre = W.__yhpre || []).push(im); } catch (e) { } });
  function skin() {
    if (!SKIN) return;
    try { localStorage.setItem('lux_th', 'light'); } catch (e) { }
    HT.classList.remove('lux-dark', 'lux-wx'); HT.classList.add('lux-light', 'yhs'); HT.classList.toggle('yhphoto', Q.get('hero') !== 'live'); HT.classList.toggle('yhd', TH === 'dark'); var PAL = Q.get('pal'); HT.classList.toggle('yhpal', PAL === 'a' || PAL === 'b' || PAL === 'c' || PAL === 'd'); HT.classList.toggle('yhpal-b', PAL === 'b'); HT.classList.toggle('yhpal-c', PAL === 'c' || PAL === 'd'); HT.classList.toggle('yhpal-d', PAL === 'd'); HT.classList.toggle('yhfin', !PAL || PAL === 'fin'); if (Q.get('bot') !== 'cube' && !D.getElementById('yhastjs')) { var AS = D.createElement('script'); AS.id = 'yhastjs'; AS.src = 'yhast.js?v=2'; AS.defer = true; (D.head || HT).appendChild(AS); } var SK = Q.get('sk') === '1'; HT.classList.toggle('yhsk', SK); if (SK && !D.getElementById('yhskc')) { var LS = D.createElement('link'); LS.id = 'yhskc'; LS.rel = 'stylesheet'; LS.href = 'sk-bot.css?v=2'; (D.head || HT).appendChild(LS); var RS = D.createElement('script'); RS.src = 'yhrain.js?v=2'; RS.defer = true; (D.head || HT).appendChild(RS); }
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.content = TH === 'dark' ? '#0A0B0D' : '#F3F4F6';
  }

  /* כהה: האפליקציה מלאה רקעים לבנים "קשיחים". בדמה בלבד — מעבר אוטומטי שמחליף רקע בהיר בכרטיס כהה וטקסט כהה בבהיר (צבעי סטטוס נשמרים) */
  function rgb(c) { var m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; var a = m[1].split(',').map(parseFloat); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; }
  function lum(o) { return (0.299 * o.r + 0.587 * o.g + 0.114 * o.b) / 255; }
  function sat(o) { var mx = Math.max(o.r, o.g, o.b), mn = Math.min(o.r, o.g, o.b); return mx ? (mx - mn) / mx : 0; }
  var SKIP = /^(CANVAS|IMG|VIDEO|SVG|PATH|SCRIPT|STYLE|IFRAME|Y-L)$/i;
  /* כרטיסים שהעיצוב שלנו כבר צובע (שחור מוברש) — לא דורסים אותם בצבע קבוע */
  var YCARD = '.hmt,.crt3,.tkcard,.msbox,.crsec,.card,.crcard,.lqrow,.box,.lcard,.lst,.lstile,.it,.seg,.colbar,summary.hmsum,.k3,.lslob,.qrec,.t9sec';
  function darkPass() {
    if (!SKIN || TH !== 'dark') return;
    var roots = [].filter.call(D.body.children, function (x) { return !/^(luxh|yhg|th9bg|luxsat)$/.test(x.id) && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName); });
    for (var k = 0; k < roots.length; k++) {
      var all = [roots[k]].concat([].slice.call(roots[k].getElementsByTagName('*')));
      for (var i = 0; i < all.length; i++) {
        var e = all[i]; if (SKIP.test(e.tagName) || e.closest('#luxh,.ast9lc,.ast9in,.nav,[data-yhkeep],#yhh') || (e.matches && e.matches(YCARD)) || e.closest('.pr,.t9pri,.wknew,.cmbgo,.gearb,.msbox button,.chip.sel,.chip.on,.myfrow')) continue;
        var cs = getComputedStyle(e);
        var b = rgb(cs.backgroundColor);
        if (b && b.a > 0.35 && lum(b) > 0.72 && sat(b) < 0.25) e.style.setProperty('background-color', b.a < 0.95 ? '#1B2026' : '#1B2026', 'important');
        if (cs.backgroundImage.indexOf('gradient') > -1 && /rgba?\((2[3-5]\d|1[89]\d), ?(2[3-5]\d|1[89]\d)/.test(cs.backgroundImage)) { e.style.setProperty('background-image', 'none', 'important'); if (!b || b.a < 0.35) e.style.setProperty('background-color', '#1B2026', 'important'); }
        var c = rgb(cs.color);
        if (c && lum(c) < 0.42 && sat(c) < 0.35) e.style.setProperty('color', lum(c) < 0.3 ? '#F3F5F7' : '#9BA3AE', 'important');
        else if (c && lum(c) < 0.34) e.style.setProperty('color', 'rgb(' + [c.r, c.g, c.b].map(function (v) { return Math.round(v + (255 - v) * 0.55); }).join(',') + ')', 'important');
        var bc = rgb(cs.borderTopColor);
        if (bc && cs.borderTopWidth !== '0px' && lum(bc) > 0.75 && sat(bc) < 0.2) e.style.setProperty('border-color', 'rgba(255,255,255,.09)', 'important');
      }
    }
  }
  var dpT = 0;
  function dpSoon() { if (dpT) return; dpT = setTimeout(function () { dpT = 0; try { darkPass(); } catch (x) { } }, 120); }
  if (SKIN) { var mo = new MutationObserver(dpSoon); var st0 = function () { mo.observe(D.body, { childList: true, subtree: true }); dpSoon(); }; if (D.body) st0(); else D.addEventListener('DOMContentLoaded', st0); }
  if (SKIN) { var L = D.createElement('link'); L.rel = 'stylesheet'; L.href = 'yh-skin.css?v=54'; (D.head || HT).appendChild(L); skin(); var HS = D.createElement('script'); HS.src = 'yhhome.js?v=16'; (D.head || HT).appendChild(HS);
    new MutationObserver(function () { if (HT.classList.contains('lux-dark') || !HT.classList.contains('yhs') || (Q.get('hero') !== 'live' && !HT.classList.contains('yhphoto'))) skin(); }).observe(HT, { attributes: true, attributeFilter: ['class'] }); }
  /* תמונת GPT + שמיים חיים: המנוע מצייר רק שמיים/עננים/גשם לפי מזג האוויר האמיתי, והבניינים של GPT (בלי שמיים) מעליו */
  function photoSky() {
    if (!SKIN || Q.get('hero') === 'live') return;
    var n = 0, iv = setInterval(function () {
      var e = W.__lux && W.__lux.eng; if (!e && ++n < 120) return; clearInterval(iv); if (!e) return;
      try { e.setBuildingVisible(false); } catch (x) { }
      /* איכות גבוהה קבועה (יהב 6.12: "שהגרפיקה תהיה ממש גבוהה") — בלי הורדת איכות אוטומטית */
      try { e.o.quality = 1; e.yhHQ = 1; e.quality = 1; e.maxDpr = 2; e.cloudScaleOpt = 1; /* 1076 (יהב "איכות העננים"): עננים בחדות מלאה */ e.fScene = null; e.resize(); } catch (x) { }
      /* מזג האוויר הנוכחי כמחלקה — לגשם מלפני המגדלים ולרוח בעצים */
      var lastWx = '';
      setInterval(function () { var n2 = ''; try { n2 = e.weatherName(); } catch (x) { } if (n2 && n2 !== lastWx) { if (lastWx) HT.classList.remove('yhwx-' + lastWx); HT.classList.add('yhwx-' + n2); lastWx = n2; } }, 1000);
    }, 400);
    /* סצנה: תמונת המגדלים + עצים שזזים ברוח (כל עץ שכבה נפרדת, באותו מיקום בדיוק כמו בתמונה) */
    var TR = [[4.391, 75.195, 12.294, 10.742], [17.563, 75.977, 11.526, 9.961], [33.589, 76.465, 10.867, 8.984], [48.299, 77.148, 12.075, 8.008], [79.912, 78.125, 8.782, 6.641], [89.462, 78.613, 7.684, 6.152], [97.475, 79.297, 2.525, 5.273]];
    var sn = 0, siv = setInterval(function () {
      var h = D.getElementById('luxh'); if (!h && ++sn < 100) return; clearInterval(siv); if (!h || h.querySelector('.yhscn')) return;
      var sc = D.createElement('div'); sc.className = 'yhscn'; sc.setAttribute('aria-hidden', 'true');
      var bx = D.createElement('div'); bx.className = 'yhscb'; sc.appendChild(bx);
      TR.forEach(function (t, i) { var im = D.createElement('i'); im.className = 'yhtr'; im.style.cssText = 'left:' + t[0] + '%;top:' + t[1] + '%;width:' + t[2] + '%;height:' + t[3] + '%;background-image:url(trees/t' + i + '.webp);animation-delay:' + (-i * 0.73).toFixed(2) + 's;animation-duration:' + (3.1 + (i % 3) * 0.55).toFixed(2) + 's'; bx.appendChild(im); });
      var rn = D.createElement('div'); rn.className = 'yhrain'; sc.appendChild(rn);
      if (Q.get('sk') === '1') { var sk1 = D.createElement('div'); sk1.className = 'yhsky'; var sk2 = D.createElement('div'); sk2.className = 'yhmist'; sc.insertBefore(sk2, bx); sc.insertBefore(sk1, sk2); var fl = D.createElement('div'); fl.className = 'yhflash'; sc.appendChild(fl); }
      h.appendChild(sc); HT.classList.add('yhscene');
      function fit() { var r = sc.getBoundingClientRect(), k = Math.max(r.width / 911, r.height / 1024), w = 911 * k, hh = 1024 * k; bx.style.cssText = 'width:' + w + 'px;height:' + hh + 'px;left:' + ((r.width - w) / 2) + 'px;top:0'; }
      fit(); try { var ro = new ResizeObserver(fit); ro.observe(h); ro.observe(sc); } catch (x) { W.addEventListener('resize', fit); }
    }, 300);
    function tod() {
      var tm = Q.get('t'), h;
      if (tm && /^\d{1,2}:\d{2}$/.test(tm)) { var p = tm.split(':'); h = +p[0] + p[1] / 60; } else { var d = new Date(); h = d.getHours() + d.getMinutes() / 60; }
      var c = h >= 7.2 && h < 15.6 ? 'day' : (h >= 5.8 && h < 7.2) || (h >= 15.6 && h < 17.3) ? 'dusk' : 'night';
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
      var c = HT.className, tm = Q.get('t'), h, d = new Date();
      if (tm && /^\d{1,2}:\d{2}$/.test(tm)) { var p = tm.split(':'); h = +p[0] + p[1] / 60; } else h = d.getHours() + d.getMinutes() / 60;
      var ph = /yhtod-night/.test(c) ? 'night' : /yhtod-dusk/.test(c) ? (h < 12 ? 'sunrise' : 'sunset') : (h < 10.5 ? 'morning' : 'noon');
      var w = (/yhwx-(\w+)/.exec(c) || [])[1] || 'clear', k;
      if (/storm/.test(w)) k = 'storm'; else if (/rain|drizzle/.test(w)) k = ph === 'night' ? 'night' : 'rain';
      else if (/cloud|overcast|fog|haze/.test(w)) k = ph === 'night' ? 'nightc' : 'cloudy'; else if (/partly/.test(w)) k = ph === 'night' ? 'night' : 'partly'; else k = ph;
      var L = VS[k], day = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); return L[day % L.length];
    }
    function vSky() {
      var h = D.getElementById('luxh'); if (!h) { if (++vn < 300) setTimeout(vSky, 100); return; } /* 1087 (יהב 7.12 "לוקח 3–4 שניות"): מתחילים מיד */
      var box = h.querySelector('.yhvsky'), v;
      if (!box) { box = D.createElement('div'); box.className = 'yhvsky'; box.setAttribute('aria-hidden', 'true'); v = D.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; box.appendChild(v); var sc = h.querySelector('.yhscn'); h.insertBefore(box, sc || null); v.addEventListener('playing', function () { HT.classList.add('yhvs'); box.classList.add('on'); }); }
      v = box.querySelector('video'); var f = vClip(); if (f === vNow) return; vNow = f;
      v.poster = 'sky/p/' + f + '.jpg'; box.style.backgroundImage = 'url(sky/p/' + f + '.jpg)'; HT.classList.add('yhvs');
      var lite = !!(navigator.connection && navigator.connection.saveData);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || lite) return;
      box.classList.remove('on'); v.src = 'sky/hq/' + f + '.mp4'; /* 1085: מואט, לולאה חלקה */ try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (x) { }
    }
    vSky(); setInterval(vSky, 60000);
    D.addEventListener('visibilitychange', function () { var v = D.querySelector('#luxh .yhvsky video'); if (!v || !v.src) return; if (D.hidden) v.pause(); else { try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (x) { } } });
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
