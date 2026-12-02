/* ===== ערכת תצוגה YH (theme.html בלבד) =====
   שכבת מראה מעל האפליקציה האמיתית — לא משנה כפתורים, טקסטים, סדר או לוגיקה.
   מה יש כאן:
   1. בחירת ערכה (מזג אוויר / כהה / בהיר) — נשמרת במכשיר. בהגדרות: שלושת כפתורי "ערכת נושא" הקיימים מקבלים את שלוש הערכות (כמו בסקיצה שאושרה).
   2. מסך הבית: שמיים חיים לפי מזג האוויר והשעה במיקום הפרויקט (wx.js) + הבניינים מבלנדר; גלגל הגדרות וכדור העוזר למעלה.
      הברכה/התאריך/מזג האוויר תמיד על רצועת הקרקע — מתחת לבסיס הבניינים, בכל תפקיד ובכל גובה מסך (החישוב ב-layout()).
   3. כדור העוזר: ציור בלבד מעל הכפתור האמיתי (#ast9lg). תנועות קטנות במנוחה, סיבוב שמראה YH בגב, נעצר בנגיעה; "הפחתת תנועה" = מצמוץ בלבד.
   בלי סאונד בכלל. ?lux=0 בכתובת = כבוי לגמרי (להשוואה). */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  if (/[?&]lux=0\b/.test(location.search)) { H.classList.remove('lux', 'lux-wx', 'lux-dark', 'lux-light'); return; }
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
  var TH = lsGet('lux_th'); if (!/^(wx|dark|light)$/.test(TH || '')) TH = 'light';
  var qm = location.search.match(/[?&]lux=(wx|dark|light)\b/); if (qm) TH = qm[1];
  var LIGHTS = lsGet('lux_lt') !== '0';
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = 2340 / 2520, ROOF = 0.207, BASE = 0.70, HORIZON = 0.571, FOCUSX = 0.487;   // מידות תמונת הבניינים (bld.webp)
  var ASSET = (function () { var s = D.currentScript && D.currentScript.src || ''; return s ? s.replace(/[^/]*$/, '') : 'lux/'; })();

  function applyTheme() {
    H.classList.add('lux');
    ['wx', 'dark', 'light'].forEach(function (k) { H.classList.toggle('lux-' + k, k === TH); });
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', TH === 'dark' ? '#141414' : TH === 'light' ? '#F4EFE4' : '#eef0f2');
    if (D.body) ['wx', 'dark', 'light'].forEach(function (k) { D.body.classList.toggle('th-lux-' + k, k === TH); });
  }
  applyTheme();

  /* ---------- שמיים + בניינים ---------- */
  var hero = null, eng = null, ball = null, bsh = null, geo = {}, lastSig = '';
  function safeTop() {
    if (typeof W.__luxSAT === 'number') return W.__luxSAT;   // בדיקות בלבד: מדמה את שורת הסטטוס של אייפון
    var p = D.getElementById('luxsat');
    if (!p) { p = D.createElement('div'); p.id = 'luxsat'; p.setAttribute('aria-hidden', 'true'); p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none'; D.body.appendChild(p); }
    return p.getBoundingClientRect().height || 0;
  }
  function makeHero() {
    hero = D.createElement('div'); hero.id = 'luxh'; hero.setAttribute('aria-hidden', 'true');
    hero.innerHTML = '<div class="lxsky"></div><div class="lxtop"></div><div class="lxfade"></div><span class="lxbsh"></span><canvas class="lxball" width="80" height="80"></canvas>';
    var bg = D.getElementById('th9bg'); if (bg && bg.parentNode === D.body) D.body.insertBefore(hero, bg); else D.body.insertBefore(hero, D.body.firstChild);
    ball = hero.querySelector('.lxball'); bsh = hero.querySelector('.lxbsh');
    ballInit();
  }
  function project() {
    var c = null; try { c = (0, eval)('typeof wxCfg=="function"?wxCfg():null'); } catch (e) { }
    return { lat: c && isFinite(+c.lat) ? +c.lat : 31.7683, lon: c && isFinite(+c.lon) ? +c.lon : 35.2137, tz: (c && c.tz) || 'Asia/Jerusalem' };
  }
  function wxData() { try { return (0, eval)('typeof WX!=="undefined"?WX:null'); } catch (e) { return null; } }
  function mountEngine() {
    if (eng || !W.LUXWX) return;
    var P = project();
    eng = W.LUXWX.mount(hero.querySelector('.lxsky'), {
      building: ASSET + 'bld.webp?v=1', buildingMask: ASSET + 'mask.webp?v=1', trees: ASSET + 'trees.webp?v=1',
      frame: { horizon: HORIZON, base: BASE, edge: [.02, .98, .62, .62], focusX: FOCUSX, scale: 1, fitWidth: false, horizonAt: .6 },
      lat: P.lat, lon: P.lon, tz: P.tz, state: 'auto', lang: 'he', maxDpr: 2, cloudSpeed: 1.4, lights: LIGHTS
    });
    W.__lux = W.__lux || {}; W.__lux.eng = eng; throttle();
    syncWeather(); setInterval(syncWeather, 60000); setInterval(adapt, 2500);
  }
  var wxSig = '';
  function syncWeather() {
    if (!eng) return;
    var P = project(); eng.setLocation(P.lat, P.lon, P.tz);
    var w = wxData(), c = w && w.current;
    if (c && c.weather_code != null) {
      var sig = c.weather_code + '|' + c.wind_speed_10m + '|' + (w.t || '');
      if (sig !== wxSig) { wxSig = sig; eng.setWeatherCode(+c.weather_code, { wind: +c.wind_speed_10m || 0, gust: +c.wind_gusts_10m || 0 }); }
      try { if (w.daily && w.daily.sunrise) eng.setSunTimes(w.daily.sunrise[0], w.daily.sunset[0]); } catch (e) { }
    }
  }
  /* איכות מסתגלת: המנוע יורד ל-75% כשהקצב נמוך; אם עדיין נמוך — רזולוציה 1x ועננים קלים */
  var lowN = 0;
  function adapt() {
    if (!eng || !eng.ok || !eng.visible || D.hidden) return;
    var f = eng.fps || 0; if (!f) return;
    if (f < 28) lowN++; else lowN = 0;
    if (lowN >= 2 && eng.maxDpr > 1) { eng.maxDpr = 1; eng.quality = .75; eng.cloudScaleOpt = .3; eng.fScene = null; eng.resize(); lowN = 0; }
    else if (lowN >= 2 && (eng._thr || 0) < 50) { eng._thr = eng._thr ? 50 : 33; lowN = 0; }   // עדיין איטי: 30 ואז 20 פריימים בשנייה — משאיר זמן לאפליקציה
  }
  /* מגביל קצב (רק כשהמכשיר איטי) + עצירה כשהעוזר פתוח/מקשיב — השמיים לא גוזלים זמן מהעוזר */
  function throttle() {
    if (!eng || eng._thrOn) return; eng._thrOn = 1; var f0 = eng.frame_;
    eng.frame_ = function (t) {
      var busy = H.classList.contains('ast9v') || H.classList.contains('ast9-open') || H.classList.contains('ast9-qs');
      if (busy) { eng.lastT = 0; eng._paused = 1; return; }
      if (eng._thr && eng.lastT && t - eng.lastT < eng._thr - 2) { eng.raf = 0; eng.kick(); return; }
      return f0.call(eng, t);
    };
    new MutationObserver(function () { var busy = H.classList.contains('ast9v') || H.classList.contains('ast9-open') || H.classList.contains('ast9-qs'); if (!busy && eng._paused) { eng._paused = 0; eng.kick(); } }).observe(H, { attributes: true, attributeFilter: ['class'] });
  }
  function isHome() { var m = D.getElementById('main'); var h = m && m.querySelector('.crhd2.ast9h'); return h && h.offsetParent ? h : null; }
  function docTop(el) { return el.getBoundingClientRect().top + (W.scrollY || 0); }

  function layout() {
    var hd = isHome();
    H.classList.toggle('lux-home', !!hd);
    if (!hd) return;
    if (!hero) makeHero();
    mountEngine();
    var Wd = H.clientWidth || W.innerWidth, st = safeTop();
    var pb = D.getElementById('prvbar'); if (pb && pb.getClientRects().length) st = Math.max(st, pb.getBoundingClientRect().bottom);   // פס "תצוגה מקדימה" למעלה
    var ih = Math.round(Wd / AR * 1.02), iw = ih * AR;          // הבניינים ברוחב המסך (כמו בסקיצה שאושרה)
    var roofY = st + 10;                                          // הגג תמיד בתוך המסך, מתחת לשורת הסטטוס
    var y0 = roofY - ROOF * ih, baseY = y0 + BASE * ih;          // בסיס המגדלים
    var ctop = st + 12;                                           // גלגל וכדור
    var t0 = docTop(hd);
    var textTop = Math.ceil(baseY + 10);                          // הברכה מתחילה מתחת לבסיס — אף פעם לא על הבניינים
    H.style.setProperty('--lx-pt', Math.max(0, textTop - t0) + 'px');
    H.style.setProperty('--lx-ctop', (ctop - t0) + 'px');
    H.style.setProperty('--lx-ctopv', ctop + 'px');
    var hb = hd.getBoundingClientRect().bottom + (W.scrollY || 0);
    var Hh = Math.ceil(Math.max(hb + 4, textTop + 60));
    H.style.setProperty('--lx-h', Hh + 'px');
    H.style.setProperty('--lx-f0', Math.round(textTop - 6) + 'px');
    if (eng && eng.ok) {
      var fr = eng.frame; fr.scale = ih / Hh; fr.horizonAt = (y0 + HORIZON * ih) / Hh; fr.fitWidth = false; fr.focusX = FOCUSX;
      var sig = Wd + 'x' + Hh + ':' + ih + ':' + y0;
      if (sig !== lastSig) { lastSig = sig; eng.resize(); eng.settled = false; eng.kick(); }
    }
    // כשגיליון/תיקייה פתוחים מעל הבית — השמיים קופאים (חוסך סוללה); נסגרו — ממשיכים
    var sh = D.getElementById('sh'), cov = !!((sh && sh.style.display === 'flex') || D.getElementById('dz'));
    if (eng && eng.ok) { if (cov && !eng._cov) { eng._cov = 1; eng.visible = false; } else if (!cov && eng._cov) { eng._cov = 0; eng.visible = true; eng.kick(); } }
    geo = { safeTop: st, ih: ih, iw: iw, roofY: roofY, baseY: baseY, textTop: textTop, heroH: Hh, hdTop: t0 };
    W.__lux = W.__lux || {}; W.__lux.geo = geo; W.__lux.theme = TH;
    placeBall();
  }
  var lay = 0;
  function schedule() { if (lay) return; lay = requestAnimationFrame(function () { lay = 0; try { layout(); } catch (e) { } try { prefsSkin(); } catch (e) { } }); }

  /* ---------- כדור העוזר ---------- */
  var FRONT = null, BACK = null, BLINK = null, spinT = 0, idleT = 0, busy = 0;
  function tex(draw) { var c = D.createElement('canvas'); c.width = c.height = 240; draw(c.getContext('2d')); return c; }
  function bodyGrad(x) { var g = x.createRadialGradient(92, 78, 8, 120, 120, 120); g.addColorStop(0, '#fbf5e6'); g.addColorStop(.3, '#e4d2a6'); g.addColorStop(.62, '#b99d66'); g.addColorStop(.9, '#7c6640'); g.addColorStop(1, '#5e4d30'); return g; }
  function face(x, shut) {
    x.fillStyle = bodyGrad(x); x.fillRect(0, 0, 240, 240);
    var g = x.createLinearGradient(0, 96, 0, 152); g.addColorStop(0, '#26231d'); g.addColorStop(1, '#0b0a09');
    x.fillStyle = g; x.strokeStyle = '#cdb685'; x.lineWidth = 2.4; x.beginPath(); x.roundRect ? x.roundRect(73, 97, 94, 54, 27) : x.rect(73, 97, 94, 54); x.fill(); x.stroke();
    x.fillStyle = '#f3e1b4'; x.strokeStyle = '#f3e1b4'; x.lineCap = 'round';
    [98, 142].forEach(function (cx) {
      if (shut) { x.lineWidth = 4.2; x.beginPath(); x.moveTo(cx - 7, 126); x.quadraticCurveTo(cx, 129, cx + 7, 126); x.stroke(); }
      else { var e = x.createRadialGradient(cx, 119, 1, cx, 122, 10); e.addColorStop(0, '#fffaf0'); e.addColorStop(.55, '#f3e1b4'); e.addColorStop(1, '#d8bc7c'); x.fillStyle = e; x.beginPath(); x.ellipse(cx, 123, 6.6, 8.6, 0, 0, 7); x.fill(); }
    });
    x.strokeStyle = '#f0dca8'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(110, 141); x.quadraticCurveTo(120, 145, 130, 141); x.stroke();
  }
  function back(x) {
    x.fillStyle = bodyGrad(x); x.fillRect(0, 0, 240, 240);
    x.fillStyle = '#17120a'; x.font = '800 54px Heebo, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YH', 120, 124);
    x.strokeStyle = 'rgba(23,18,10,.45)'; x.lineWidth = 2.5; x.beginPath(); x.arc(120, 120, 56, 0, 7); x.stroke();
  }
  var tdat = {};
  function data(c) { return c.getContext('2d').getImageData(0, 0, 240, 240).data; }
  function sphere(yaw, front) {
    if (!ball) return;
    var S = ball.width, ctx = ball.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
    var fd = tdat[front] || (tdat[front] = data(front === 'b' ? BLINK : FRONT)), bd = tdat.k || (tdat.k = data(BACK));
    var R = S / 2 - 1, cx = S / 2, cy = S / 2, cs = Math.cos(yaw), sn = Math.sin(yaw), Lx = -.45, Ly = -.55, Lz = .7, hl = Math.hypot(Lx, Ly, Lz + 1);
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var nx = (x + .5 - cx) / R, ny = (y + .5 - cy) / R, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
      var nz = Math.sqrt(1 - r2), px = nx * cs + nz * sn, pz = -nx * sn + nz * cs, fc = pz >= 0, u = fc ? px : -px;
      var tx = Math.max(0, Math.min(239, Math.round(120 + u * 118))), ty = Math.max(0, Math.min(239, Math.round(120 + ny * 118)));
      var src = fc ? fd : bd, k = (ty * 240 + tx) * 4, r = src[k], g = src[k + 1], b = src[k + 2];
      var lam = Math.max(0, nx * Lx + ny * Ly + nz * Lz), sp = Math.pow(Math.max(0, (nx * Lx + ny * Ly + nz * (Lz + 1)) / hl), 40), rim = Math.pow(1 - nz, 3) * .35, sh = .55 + .55 * lam;
      var o = (y * S + x) * 4, a = Math.min(1, (1 - Math.sqrt(r2)) * R * 1.5);
      d[o] = Math.min(255, r * sh + 255 * sp * .8 + 255 * rim); d[o + 1] = Math.min(255, g * sh + 245 * sp * .8 + 225 * rim); d[o + 2] = Math.min(255, b * sh + 225 * sp * .8 + 170 * rim); d[o + 3] = 255 * a;
    }
    ctx.putImageData(img, 0, 0);
  }
  function ballInit() {
    var dpr = Math.min(2, W.devicePixelRatio || 1); ball.width = ball.height = Math.round(40 * dpr);
    FRONT = tex(function (x) { face(x, 0); }); BLINK = tex(function (x) { face(x, 1); }); BACK = tex(back);
    tdat = {}; sphere(0, 'f');
    var lg = function () { return D.getElementById('ast9lg'); };
    // נגיעה בעוזר עוצרת כל תנועה (הנגיעה עצמה עוברת לכפתור האמיתי כרגיל)
    D.addEventListener('pointerdown', function (e) { var a = lg(); if (a && (e.target === a || a.contains(e.target))) stopBall(); }, true);
    scheduleIdle(4000);
  }
  function placeBall() {
    var a = D.getElementById('ast9lg'); if (!a || !ball) return;
    var r = a.getBoundingClientRect(), sy = W.scrollY || 0, cx = r.left + r.width / 2, cy = r.top + sy + r.height / 2;
    ball.style.left = (cx - 20) + 'px'; ball.style.top = (cy - 20) + 'px';
    bsh.style.left = (cx - 13) + 'px'; bsh.style.top = (cy + 22) + 'px';
  }
  function stopBall() {
    busy = 0; cancelAnimationFrame(spinT); spinT = 0;
    if (ball && ball.getAnimations) ball.getAnimations().forEach(function (x) { x.cancel(); });
    sphere(0, 'f'); scheduleIdle(9000);
  }
  function blink() { sphere(0, 'b'); setTimeout(function () { sphere(0, 'f'); }, 140); }
  function spin() {
    var t0 = performance.now(), dur = 2600; busy = 1;
    (function f() {
      if (!busy) return; var u = Math.min(1, (performance.now() - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      sphere(e * 2 * Math.PI, 'f'); if (u < 1) spinT = requestAnimationFrame(f); else { busy = 0; spinT = 0; }
    })();
  }
  var MOVES = {
    hop: [[{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(1px) scale(1.14,.86)', offset: .15 }, { transform: 'translateY(-14px) scale(.92,1.1)', offset: .42 }, { transform: 'translateY(-16px)', offset: .5 }, { transform: 'translateY(0) scale(1.14,.86)', offset: .8 }, { transform: 'translateY(0) scale(1,1)' }], 900],
    nod: [[{ transform: 'rotate(0)' }, { transform: 'rotate(-12deg) translateY(1px)', offset: .25 }, { transform: 'rotate(9deg)', offset: .5 }, { transform: 'rotate(-5deg)', offset: .75 }, { transform: 'rotate(0)' }], 1100],
    sway: [[{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-4px) rotate(-8deg)', offset: .3 }, { transform: 'translateX(3px) rotate(6deg)', offset: .7 }, { transform: 'translateX(0) rotate(0)' }], 1800]
  };
  function idle() {
    if (!ball || D.hidden || !H.classList.contains('lux-home')) return scheduleIdle(6000);
    var r = Math.random();
    if (RM) { blink(); return scheduleIdle(7000 + Math.random() * 6000); }
    if (r < .3) spin();
    else if (r < .5) blink();
    else { var k = r < .7 ? 'hop' : r < .85 ? 'nod' : 'sway', m = MOVES[k]; ball.animate(m[0], { duration: m[1], easing: 'ease-in-out' }); if (k === 'hop') bsh.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.6)', opacity: .5, offset: .45 }, { transform: 'scale(1)', opacity: 1 }], { duration: m[1] }); }
    scheduleIdle(7000 + Math.random() * 7000);
  }
  function scheduleIdle(ms) { clearTimeout(idleT); idleT = setTimeout(idle, ms); }

  /* ---------- הגדרות: שלושת כפתורי "ערכת נושא" הקיימים = שלוש הערכות ---------- */
  var NAMES = ['מזג אוויר', 'כהה', 'בהיר'], KEYS = ['wx', 'dark', 'light'];
  function themeChips() {
    var sh = D.getElementById('shc'); if (!sh) return [];
    return [].slice.call(sh.querySelectorAll('.chip[onclick*="pfSet(\'theme\'"]'));
  }
  function prefsSkin() {
    var ch = themeChips(); if (ch.length !== 3) return;
    ch.forEach(function (c, i) {
      if (c.textContent !== NAMES[i]) c.textContent = NAMES[i];
      c.classList.toggle('on', KEYS[i] === TH); c.setAttribute('aria-pressed', String(KEYS[i] === TH));
    });
    var wk = ch[0].parentNode;
    if (!D.getElementById('luxlt') && wk && wk.parentNode) {
      var box = D.createElement('div'); box.id = 'luxlt';
      box.innerHTML = '<div class="mu" style="margin-top:10px">אורות בבניינים בלילה</div><div class="wk"><span class="chip" data-lt="1" style="min-height:44px" role="button" tabindex="0">דולקים</span><span class="chip" data-lt="0" style="min-height:44px" role="button" tabindex="0">כבויים</span></div>';
      wk.parentNode.insertBefore(box, wk.nextSibling);
    }
    var lt = D.getElementById('luxlt'); if (lt) [].forEach.call(lt.querySelectorAll('[data-lt]'), function (c) { c.classList.toggle('on', (c.getAttribute('data-lt') === '1') === LIGHTS); });
  }
  W.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var lt = t.closest('#luxlt [data-lt]');
    if (lt) { LIGHTS = lt.getAttribute('data-lt') === '1'; lsSet('lux_lt', LIGHTS ? '1' : '0'); if (eng) eng.setLights(LIGHTS); prefsSkin(); return; }
    var ch = themeChips(), i = ch.indexOf(t.closest('.chip'));
    if (i < 0) return;
    e.stopPropagation(); e.preventDefault();          // לא מריצים את ערכת הנושא הישנה — רק מחליפים ערכה בתצוגה הזו
    TH = KEYS[i]; lsSet('lux_th', TH); applyTheme(); prefsSkin(); lastSig = ''; schedule();
  }, true);

  /* ---------- חיבור ---------- */
  function start() {
    applyTheme();
    // מסתכלים רק על שינויים במסך האפליקציה (לא על השמיים/הכדור שלנו), כדי לא לחשב פריסה בכל פריים
    var mo = new MutationObserver(function (rs) {
      for (var i = 0; i < rs.length; i++) {
        var t = rs[i].target;
        if (hero && (t === hero || hero.contains(t))) continue;
        if (rs[i].type === 'childList' || t === D.body || t.id === 'main' || t.id === 'sh') { schedule(); return; }
      }
    });
    mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    W.addEventListener('resize', schedule); W.addEventListener('orientationchange', schedule);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(schedule);
    D.addEventListener('DOMContentLoaded', schedule); W.addEventListener('load', schedule);
    setInterval(function () { if (!D.hidden) schedule(); }, 2000);   // בדיקת פריסה עדינה (פס תצוגה מקדימה, גופנים, שינויי גובה מאוחרים)
    schedule();
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
  W.__lux = W.__lux || {}; W.__lux.layout = function () { lastSig = ''; layout(); return geo; };
  W.__lux.setTheme = function (k) { if (KEYS.indexOf(k) >= 0) { TH = k; lsSet('lux_th', k); applyTheme(); lastSig = ''; schedule(); } };
})();
