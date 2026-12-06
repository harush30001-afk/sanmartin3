/* YH — מסך טעינה + כניסה לדמה בלבד (יהב 5.12: "אתה עובד כרגע רק על הדמיה").
   שכבה מעל האפליקציה; לא נוגע בקוד האפליקציה. כפתור Google בדמה רק נכנס (אין התחברות אמיתית).
   ערכה: ?th=light|dark, או מה שנבחר בכפתור, או לפי הגדרת המכשיר.
   מזג אוויר לתצוגה: ?wx=morning|noon|sunset|night|cloudy|rain|storm|wind|haze  · ?t=HH:MM (שעה קבועה) */
(function () {
  'use strict';
  var D = document, W = window, Q = new URLSearchParams(location.search);
  function th0() {
    var q = Q.get('th'); if (q === 'light' || q === 'dark') return q;
    return 'dark'; /* יהב 6.12: "הכל שחור, יפה" — שחור קבוע; ?th=light רק להשוואה */
  }
  var TH = th0();

  /* שכבת עיצוב GPT (yh-skin.css): בהיר/כהה משלנו; ערכת lux נשארת "בהיר" כבסיס. ?skin=0 = המראה הקודם להשוואה */
  var SKIN = Q.get('skin') !== '0', HT = D.documentElement;
  /* מהירות: תמונת הבניינים והעוזר מתחילות לרדת מיד, בעדיפות גבוהה, כדי שיהיו מוכנות כשנכנסים */
  if (SKIN && Q.get('hero') !== 'live') ['yh-hero-tw.webp', 'yh-advisor.webp?v=1'].forEach(function (u) { try { var l = D.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = u; l.setAttribute('fetchpriority', 'high'); D.head.appendChild(l); var im = new Image(); im.fetchPriority = 'high'; im.src = u; (W.__yhpre = W.__yhpre || []).push(im); } catch (e) { } });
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
  if (SKIN) { var L = D.createElement('link'); L.rel = 'stylesheet'; L.href = 'yh-skin.css?v=51'; (D.head || HT).appendChild(L); skin(); var HS = D.createElement('script'); HS.src = 'yhhome.js?v=13'; (D.head || HT).appendChild(HS);
    new MutationObserver(function () { if (HT.classList.contains('lux-dark') || !HT.classList.contains('yhs') || (Q.get('hero') !== 'live' && !HT.classList.contains('yhphoto'))) skin(); }).observe(HT, { attributes: true, attributeFilter: ['class'] }); }
  var css = '' +
    '#yhg{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;font-family:Heebo,Assistant,system-ui,sans-serif;direction:rtl;transition:opacity .45s ease;-webkit-font-smoothing:antialiased;overflow:hidden}' +
    '#yhg.out{opacity:0;pointer-events:none}' +
    '#yhg.dark{background:#08080A;color:#F3F5F7;--d0:#3A414B}#yhg.light{background:#F3F4F6;color:#171C24;--d0:#C9CDD3}' +
    '#yhg .yg-top{margin-top:calc(env(safe-area-inset-top,0px) + 58px);font-size:15px;font-weight:600;letter-spacing:.2px}' +
    '#yhg.dark .yg-top{color:#9BA3AE}#yhg.light .yg-top{color:#5F6672}' +
    '#yhg .yg-tl{width:240px;height:1px;background:currentColor;opacity:.14;margin-top:18px}' +
    '#yhg .yg-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;width:100%}' +
    '#yhg .yg-lg{width:min(270px,66vw);height:auto;display:block;transition:width .4s ease;filter:drop-shadow(0 14px 30px rgba(0,0,0,.35));animation:ygLg 2.6s ease-in-out infinite}@keyframes ygLg{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.025);opacity:.9}}#yhg.login .yg-lg{animation:none}' +
    '#yhg.light .yg-lg{filter:drop-shadow(0 12px 26px rgba(23,28,36,.16))}' +
    '#yhg .yg-ld{display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '#yhg .yg-lt{font-size:16px;font-weight:600}#yhg.dark .yg-lt{color:#C7CDD6}#yhg.light .yg-lt{color:#3A414B}' +
    '#yhg .yg-dots{display:flex;gap:8px}#yhg .yg-dots i{width:7px;height:7px;border-radius:50%;background:var(--d0);animation:yhgd 1.2s infinite ease-in-out}' +
    '#yhg .yg-dots i:nth-child(2){animation-delay:.2s}#yhg .yg-dots i:nth-child(3){animation-delay:.4s}' +
    '@keyframes yhgd{0%,100%{background:var(--d0)}40%{background:#C9A96A}}' +
    '#yhg .yg-lgn{display:none;flex-direction:column;align-items:center;width:100%}' +
    '#yhg.login .yg-ld{display:none}#yhg.login .yg-lgn{display:flex}' +
    '#yhg.login .yg-lg{width:min(190px,48vw);height:auto}' +
    '#yhg .yg-gd{width:64px;height:2px;border-radius:2px;background:linear-gradient(90deg,#C9A46A,#A8875A);margin:4px 0 22px}' +
    '#yhg .yg-h1{font-size:28px;font-weight:800;letter-spacing:.3px}' +
    '#yhg .yg-sub{font-size:16px;margin-top:6px}#yhg.dark .yg-sub{color:#9BA3AE}#yhg.light .yg-sub{color:#5F6672}' +
    '#yhg .yg-gb{width:min(300px,84vw);height:56px;border:0;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:12px;font:600 17px Heebo,system-ui,sans-serif;margin-top:30px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.18)}' +
    '#yhg.dark .yg-gb{background:#F3F1EC;color:#171C24}#yhg.light .yg-gb{background:#1B2026;color:#F6F6F4}' +
    '#yhg .yg-gb svg{width:22px;height:22px}' +
    '#yhg .yg-ge{min-height:18px;margin-top:8px;font-size:13px;color:#b42318}' +
    '#yhg .yg-tg{margin-top:6px;min-height:44px;min-width:44px;padding:0 16px;border-radius:12px;background:transparent;font:600 14px Heebo,system-ui,sans-serif;cursor:pointer}' +
    '#yhg.dark .yg-tg{color:#C9A96A;border:1px solid rgba(201,169,106,.35)}#yhg.light .yg-tg{color:#8A6A3C;border:1px solid rgba(168,135,90,.4)}' +
    '#yhg .yg-ft{margin-bottom:calc(env(safe-area-inset-bottom,0px) + 34px);display:flex;flex-direction:column;align-items:center;gap:7px}' +
    '#yhg .yg-ft .yg-a{font-size:13px}#yhg.dark .yg-ft .yg-a{color:#7B828C}#yhg.light .yg-ft .yg-a{color:#6B7280}' +
    '#yhg .yg-ft .yg-b{font-size:11px;font-weight:600;letter-spacing:.4px;opacity:.55}#yhg .yg-ft .yg-b b{font-weight:800}' +
    '@media (prefers-reduced-motion:reduce){#yhg .yg-dots i{animation:none}#yhg,#yhg .yg-lg{transition:none}}';
  var G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.8-6.8C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.3 13.2 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.9 7.2l7.6 5.9c4.4-4.1 7.1-10.1 7.1-17.6z"/><path fill="#FBBC05" d="M10.5 28.3c-.5-1.4-.8-2.8-.8-4.3s.3-3 .8-4.3l-7.9-6.1C1 16.9 0 20.3 0 24s1 7.1 2.6 10.4l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.6-5.9c-2.1 1.4-4.8 2.3-7.6 2.3-6.3 0-11.7-3.7-13.5-9.1l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
  var st = D.createElement('style'); st.textContent = css; (D.head || D.documentElement).appendChild(st);
  var g = D.createElement('div'); g.id = 'yhg'; g.className = TH; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'כניסה למערכת');
  g.innerHTML =
    '<div class="yg-top">מערכת לניהול פרויקטי בנייה</div><div class="yg-tl"></div>' +
    '<div class="yg-mid">' +
    '<img class="yg-lg" src="yh-logo.webp?v=1" alt="YH">' +
    '<div class="yg-ld"><div class="yg-lt">טוען את סביבת העבודה…</div><div class="yg-dots"><i></i><i></i><i></i></div></div>' +
    '<div class="yg-lgn"><div class="yg-gd"></div><div class="yg-h1">כניסה למערכת</div><div class="yg-sub">התחברות לחשבון הארגוני</div>' +
    '<button type="button" class="yg-gb" id="ygb">' + G + '<span>התחברות עם Google</span></button><div class="yg-ge" id="yge"></div>' +
    '<button type="button" class="yg-tg" id="ytg"></button></div>' +
    '</div>' +
    '<div class="yg-ft"><div class="yg-a">ניהול ובקרת ביצוע</div><div class="yg-b">Crafted with precision by <b>יהב הרוש</b></div></div>';
  if (D.body) D.body.appendChild(g); else D.addEventListener('DOMContentLoaded', function () { D.body.appendChild(g); });
  function tgLabel() { var b = g.querySelector('#ytg'); if (b) b.textContent = TH === 'dark' ? '☀ מצב בהיר' : '☾ מצב כהה'; }
  tgLabel();
  g.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
    if (t.id === 'ytg') { TH = TH === 'dark' ? 'light' : 'dark'; g.classList.remove('dark', 'light'); g.classList.add(TH); try { localStorage.setItem('yhg_th', TH); } catch (x) { } tgLabel(); skin(); if (TH === 'light') { setTimeout(function () { location.reload(); }, 0); } else dpSoon(); }
    if (t.id === 'ygb') { g.classList.add('out'); setTimeout(function () { g.remove(); }, 500); applyWx(); }
  });
  /* טעינה: מוצג עד שהאפליקציה עלתה (ולפחות רגע קצר כדי לראות), ואז מסך הכניסה */
  var t0 = Date.now();
  /* מהירות: לא מחכים לכל התמונות (load) — רק שהאפליקציה עצמה מוכנה; התמונות ממשיכות לרדת ברקע */
  function toLogin() { setTimeout(function () { g.classList.add('login'); }, Math.max(0, 500 - (Date.now() - t0))); }
  if (D.readyState !== 'loading') toLogin(); else D.addEventListener('DOMContentLoaded', toLogin);

  /* תמונת GPT + שמיים חיים: המנוע מצייר רק שמיים/עננים/גשם לפי מזג האוויר האמיתי, והבניינים של GPT (בלי שמיים) מעליו */
  function photoSky() {
    if (!SKIN || Q.get('hero') === 'live') return;
    var n = 0, iv = setInterval(function () {
      var e = W.__lux && W.__lux.eng; if (!e && ++n < 120) return; clearInterval(iv); if (!e) return;
      try { e.setBuildingVisible(false); } catch (x) { }
      /* איכות גבוהה קבועה (יהב 6.12: "שהגרפיקה תהיה ממש גבוהה") — בלי הורדת איכות אוטומטית */
      try { e.o.quality = 1; e.yhHQ = 1; e.quality = 1; e.maxDpr = 2; e.cloudScaleOpt = 0.62; e.fScene = null; e.resize(); } catch (x) { }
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
  }
  photoSky();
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
