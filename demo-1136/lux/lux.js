/* ===== ערכת תצוגה YH (theme.html בלבד) =====
   שכבת מראה מעל האפליקציה האמיתית — לא משנה כפתורים, טקסטים, סדר או לוגיקה.
   מה יש כאן:
   1. בחירת ערכה (מזג אוויר / כהה / בהיר) — נשמרת במכשיר. בהגדרות: שלושת כפתורי "ערכת נושא" הקיימים מקבלים את שלוש הערכות (כמו בסקיצה שאושרה).
   2. מסך הבית: שמיים חיים לפי מזג האוויר והשעה במיקום הפרויקט (wx.js) + הבניינים מבלנדר; למעלה משמאל — העוזר וגלגל ההגדרות.
      הברכה/התאריך/מזג האוויר תמיד על רצועת הקרקע — מתחת לבסיס הבניינים, בכל תפקיד ובכל גובה מסך (layout()).
      גובה השמיים מחושב לפי הרוחב בלבד — שורת הכתובת של ספארי שנפתחת/נסגרת בגלילה לא מזיזה כלום.
   3. העוזר: דמות (3 אפשרויות לבחירה בתצוגה המקדימה: ?ast=1|2|3) מצוירת מעל הכפתור האמיתי (#ast9lg). מצמוץ, מבט לנגיעה,
      קפיצה קטנה, נענוע שמחה, "גע בי" עדין כל ~20 שניות; נעצרת בנגיעה; "הפחתת תנועה" = מצמוץ בלבד. נגיעה פותחת את העוזר האמיתי.
   4. כהה: צבעים אמיתיים (בלי מסנני היפוך) — משתני צבע + מיפוי צבעים לכל אלמנט שצבעו קבוע בקוד (dark*()), לפני הציור, בלי הבהוב.
      תמונות, קנבס, וידאו, הדמיות (iframe) לא נוגעים. צבעי מצב (אדום/כתום/ירוק) שומרים על הגוון.
   בלי סאונד בכלל. ?lux=0 בכתובת = כבוי לגמרי (להשוואה). */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  if (/[?&]lux=0\b/.test(location.search)) { H.classList.remove('lux', 'lux-wx', 'lux-dark', 'lux-light'); return; }
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } };
  var TH = lsGet('lux_th'); if (!/^(wx|dark|light)$/.test(TH || '')) TH = 'light';
  var qm = location.search.match(/[?&]lux=(wx|dark|light)\b/); if (qm) TH = qm[1];
  var LIGHTS = /^(1|0|p)$/.test(lsGet('lux_lt') || '') ? lsGet('lux_lt') : '1';
  var LTV = function () { return LIGHTS === '1' ? 1 : LIGHTS === 'p' ? 0.14 : 0; };   /* יהב: דולקים / חלקית (כמה חלונות בודדים) / כבויים */
  var AST = (location.search.match(/[?&]ast=([1-5])\b/) || [])[1]; if (AST) lsSet('lux_ast', AST); else AST = /^[1-5]$/.test(lsGet('lux_ast') || '') ? lsGet('lux_ast') : '3';   /* יהב 2.12: הקסדה */     // דמות העוזר — רק בתצוגה המקדימה
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = 2340 / 2520, ROOF = 0.083, BASE = 0.79, HORIZON = 0.5675, FOCUSX = 0.485;   // מידות תמונת הבניינים (bld.webp, hero2: זום מתחילת החומה + כביש). BASE = מתחת לכביש — הברכה לא על המכוניות
  var ZOOM = /(^| )yhs( |$)/.test(H.className) ? 1.24 : 1.0;                                                                      // "זום קטן" על הבניינים (יהב 2.12, כמו בבחירת הזווית)
  var ASSET = (function () { var s = D.currentScript && D.currentScript.src || ''; return s ? s.replace(/[^/]*$/, '') : 'lux/'; })();

  function applyTheme() {
    H.classList.add('lux');
    ['wx', 'dark', 'light'].forEach(function (k) { H.classList.toggle('lux-' + k, k === TH); });
    H.setAttribute('data-lxast', AST);
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', TH === 'dark' ? '#0B0B0E' : TH === 'light' ? '#F4EFE4' : '#eef0f2');
    if (D.body) ['wx', 'dark', 'light'].forEach(function (k) { D.body.classList.toggle('th-lux-' + k, k === TH); });
  }
  applyTheme();

  /* ---------- שמיים + בניינים ---------- */
  var hero = null, eng = null, geo = {}, lastSig = '', VARS = {};
  function setVar(k, v) { if (VARS[k] === v) return; VARS[k] = v; H.style.setProperty(k, v); }   // כותבים רק כשמשתנה — בלי חישוב מחדש מיותר
  function safeTop() {
    if (typeof W.__luxSAT === 'number') return W.__luxSAT;   // בדיקות בלבד: מדמה את שורת הסטטוס של אייפון
    var p = D.getElementById('luxsat');
    if (!p) { p = D.createElement('div'); p.id = 'luxsat'; p.setAttribute('aria-hidden', 'true'); p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none'; D.body.appendChild(p); }
    return p.getBoundingClientRect().height || 0;
  }
  function makeHero() {
    hero = D.createElement('div'); hero.id = 'luxh'; hero.setAttribute('aria-hidden', 'true');
    hero.innerHTML = '<div class="lxsky"></div><canvas class="lxcars"></canvas><div class="lxtop"></div><div class="lxfade"></div><div class="lxch" data-c="' + AST + '"><i class="lxring"></i>' + CHAR[AST] + '</div>';
    var bg = D.getElementById('th9bg'); if (bg && bg.parentNode === D.body) D.body.insertBefore(hero, bg); else D.body.insertBefore(hero, D.body.firstChild);
    charInit();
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
      /* 1133 (מהירות): בערכת הגימור (yhs + yhphoto) הבניינים, העצים והמכוניות של המנוע מוסתרים — לא מורידים אותם (≈780KB). ?skin=0 / hero=live — כרגיל */
      building: PH() ? null : ASSET + 'bld.webp?v=2', buildingMask: PH() ? null : ASSET + 'mask.webp?v=2', trees: PH() ? null : ASSET + 'trees.webp?v=2',
      frame: { horizon: HORIZON, base: BASE, edge: [.02, .98, .62, .62], focusX: FOCUSX, scale: 1, fitWidth: false, horizonAt: .6 },
      lat: P.lat, lon: P.lon, tz: P.tz, state: 'auto', lang: 'he', maxDpr: 2, cloudSpeed: 1.4, lights: LTV() > 0
    });
    W.__lux = W.__lux || {}; W.__lux.eng = eng; eng.setLights(LTV()); throttle(); trafficInit();
    syncWeather(); setInterval(syncWeather, 60000); var wx0 = wxData(); setInterval(function () { var w = wxData(); if (w !== wx0) { wx0 = w; syncWeather(); } }, 1000);   /* 1133: נתון חדש — מיד, לא אחרי עד דקה */ setInterval(adapt, 2500);
  }
  function PH() { return H.classList.contains('yhs') && H.classList.contains('yhphoto'); }
  var wxSig = '';
  function syncWeather() {
    if (!eng) return;
    if (typeof TMV !== 'undefined' && (TMV !== 'now' || WX2V !== 'auto')) return;   /* יהב: מצב שנבחר בלחצנים לא נדרס כל דקה ע"י מזג האוויר האמיתי */
    var P = project(); eng.setLocation(P.lat, P.lon, P.tz);
    var w = wxData(), J = w && (w.j || w), c = J && J.current;   /* 1133: WX של האפליקציה = {t, j, p} — הנתונים בתוך j. קודם נקרא w.current (תמיד ריק) והשמיים נשארו "בהיר" גם בגשם */
    if (c && c.weather_code != null) {
      var sig = c.weather_code + '|' + c.precipitation + '|' + c.wind_speed_10m + '|' + (w.t || '');
      /* 1087 (יהב 7.12): יורד גשם עכשיו (משקעים בפועל) — גשם גם כשהקוד אומר רק "מעונן" */ var wc = +c.weather_code; if (+c.precipitation > 0.1 && wc < 51) wc = 61; else if (wc === 1 && +c.is_day) wc = 2;   /* 1133: 1 ביום = "מעונן חלקית" בכותרת (wxKind) — גם בשמיים */
      if (sig !== wxSig) { wxSig = sig; eng.setWeatherCode(wc, { wind: +c.wind_speed_10m || 0, gusts: +c.wind_gusts_10m || 0 }); }
      try { if (J.daily && J.daily.sunrise) eng.setSunTimes(J.daily.sunrise[0], J.daily.sunset[0]); } catch (e) { }
    }
  }
  /* איכות מסתגלת: המנוע יורד ל-75% כשהקצב נמוך; אם עדיין נמוך — רזולוציה 1x ועננים קלים, ואז 30 ו-20 פריימים בשנייה */
  var lowN = 0;
  function adapt() {
    if (!eng || !eng.ok || !eng.visible || D.hidden || skyOff()) return;
    var f = eng.fps || 0; if (!f) return;
    if (f < 28) lowN++; else lowN = 0;
    if (!eng.yhHQ && lowN >= 2 && eng.maxDpr > 1) { eng.maxDpr = 1; eng.quality = .75; eng.cloudScaleOpt = .3; eng.fScene = null; eng.resize(); lowN = 0; }
    else if (lowN >= 2 && (eng._thr || 0) < 50) { eng._thr = eng._thr ? 50 : 33; lowN = 0; }
  }
  /* מגביל קצב (רק כשהמכשיר איטי) + עצירה כשהעוזר פתוח/מקשיב — השמיים לא גוזלים זמן מהעוזר */
  function astBusy() { return H.classList.contains('ast9v') || H.classList.contains('ast9-open') || H.classList.contains('ast9-qs'); }
  /* 1129 (מהירות): בערכת הגימור השמיים של המנוע מוסתרים (yh-skin.css: html.yhs.yhvs .lxsky — סרטון השמיים / שמי הלילה במקומם) — לא מציירים כלום; ?skin=0 / hero=live — כרגיל */
  function skyOff() { return H.classList.contains('yhs') && H.classList.contains('yhvs'); }
  function throttle() {
    if (!eng || eng._thrOn) return; eng._thrOn = 1; var f0 = eng.frame_;
    eng.frame_ = function (t) {
      if (astBusy() || skyOff()) { eng.lastT = 0; eng._paused = 1; return; }
      if (eng._thr && eng.lastT && t - eng.lastT < eng._thr - 2) { eng.raf = 0; eng.kick(); return; }
      return f0.call(eng, t);
    };
    new MutationObserver(function () { if (!astBusy() && !skyOff() && eng._paused) { eng._paused = 0; eng.kick(); } }).observe(H, { attributes: true, attributeFilter: ['class'] });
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
    // הכל לפי הרוחב (לא לפי גובה החלון): פתיחה/סגירה של סרגלי ספארי בגלילה לא משנה את השמיים
    var ih = Math.round(Wd / AR * 1.02 * (/(^| )yhs( |$)/.test(H.className) ? 1.24 : ZOOM)), iw = ih * AR;
    var roofY = st + 8;                                           // הגג קרוב למעלה, תמיד בתוך המסך
    var y0 = roofY - ROOF * ih, baseY = y0 + BASE * ih;          // בסיס המגדלים
    var ctop = st + 8;                                            // העוזר וגלגל ההגדרות — למעלה משמאל
    var t0 = docTop(hd);
    var YHS = /(^| )yhs( |$)/.test(H.className); var textTop = Math.ceil(baseY + (YHS ? 14 : 30));   /* יהב 2.12: מעבר רך מהתמונה ללבן (≈56px) ורק אחריו הברכה — לא על התמונה */                          // הברכה מתחילה מתחת לבסיס — אף פעם לא על הבניינים
    setVar('--lx-pt', Math.max(0, Math.round(textTop - t0)) + 'px');
    setVar('--lx-ctop', Math.round(ctop - t0) + 'px');
    setVar('--lx-ctopv', Math.round(ctop) + 'px');
    var hb = hd.getBoundingClientRect().bottom + (W.scrollY || 0);
    var Hh = Math.ceil(Math.max(hb + 4, textTop + (YHS ? 4 : 60)));
    setVar('--lx-h', Hh + 'px');
    setVar('--lx-f0', Math.round(baseY - 4) + 'px');
    if (eng && eng.ok) {
      var fx = FOCUSX - 24 / iw;                                  // מגדלים קצת ימינה — מקום לעוזר ולגלגל משמאל
      var fr = eng.frame; fr.scale = ih / Hh; fr.horizonAt = (y0 + HORIZON * ih) / Hh; fr.fitWidth = false; fr.focusX = fx;
      var sig = Wd + 'x' + Hh + ':' + ih + ':' + y0;
      if (sig !== lastSig) { lastSig = sig; eng.resize(); eng.settled = false; eng.kick(); }
    }
    var sh = D.getElementById('sh'), cov = !!((sh && sh.style.display === 'flex') || D.getElementById('dz'));
    if (eng && eng.ok) { if (cov && !eng._cov) { eng._cov = 1; eng.visible = false; } else if (!cov && eng._cov) { eng._cov = 0; eng.visible = true; eng.kick(); } }
    geo = { safeTop: st, ih: ih, iw: iw, roofY: roofY, baseY: baseY, textTop: textTop, heroH: Hh, hdTop: t0 };
    W.__lux = W.__lux || {}; W.__lux.geo = geo; W.__lux.theme = TH;
    placeChar(); try { wxBar(); } catch (e) { }
  }
  var lay = 0;
  function schedule() { if (lay) return; lay = requestAnimationFrame(function () { lay = 0; try { layout(); } catch (e) { } try { prefsSkin(); } catch (e) { } }); }


  /* ---------- תנועה ברחוב (יהב 2.12): מכוניות מבלנדר שנוסעות בשני הנתיבים + פנסי רחוב ופנסי מכוניות בלילה ----------
     cars.webp = 6 מכוניות × 3 מקומות לאורך הכביש (רינדור Cycles מאותה מצלמה של bld.webp, עם הצל על האספלט); cars.json = מיקומים בתמונה.
     גשם = נוסעות לאט יותר · לילה = מוחשכות + פנסים · "הפחתת תנועה" = חונות · מסך מוסתר/העוזר פתוח = עוצר. */
  var TR = null;
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function trafficInit() {
    if (TR || !hero || PH()) return; var cv = hero.querySelector('.lxcars'); if (!cv || !cv.getContext) return;
    TR = { cv: cv, ctx: cv.getContext('2d'), img: new Image(), meta: null, cars: [], last: 0, off: D.createElement('canvas') };
    TR.img.src = ASSET + 'cars.webp?v=2';
    try { fetch(ASSET + 'cars.json?v=2').then(function (r) { return r.json(); }).then(function (m) { TR.meta = m; trSetup(); trLoop(); }).catch(function () { }); } catch (e) { }
  }
  function laneAt(tab, x) {
    for (var i = 0; i < tab.length - 1; i++) if (x <= tab[i + 1][0] || i == tab.length - 2) { var a = tab[i], b = tab[i + 1], t = (x - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    return [tab[0][1], tab[0][2]];
  }
  var XMIN = -32, XMAX = 54;
  function trSetup() {
    var m = TR.meta, by = {};
    m.sp.forEach(function (s) { (by[s.c] = by[s.c] || []).push(s); });
    var lanes = {};
    Object.keys(by).forEach(function (c) { var R = by[c].sort(function (a, b) { return a.x - b.x; }); var l = String(R[0].l); (lanes[l] = lanes[l] || []).push({ refs: R, d: R[0].d, lane: l }); });
    Object.keys(lanes).forEach(function (l, li) {
      var L = lanes[l], v = li ? 9.5 : 11.5;
      L.forEach(function (c, k) { c.v = v; c.x = XMIN + (k + 0.15 + Math.random() * 0.3) / L.length * (XMAX - XMIN); TR.cars.push(c); });
    });
    TR.cars.sort(function (a, b) { return laneAt(m.lanes[a.lane], 10)[1] - laneAt(m.lanes[b.lane], 10)[1]; });   // הנתיב הרחוק קודם
  }
  function trStep(dt) {
    var rain = eng && eng.p ? Math.min(1, (eng.p.rain || 0) * 1.5) : 0;
    TR.cars.forEach(function (c) {
      c.x += c.d * c.v * (1 - 0.35 * rain) * dt;
      if (c.d > 0 && c.x > XMAX) c.x = XMIN - Math.random() * 14;
      if (c.d < 0 && c.x < XMIN) c.x = XMAX + Math.random() * 14;
    });
  }
  function trDraw() {
    var m = TR.meta, im = eng && eng.img; if (!m || !im || !TR.img.complete || !TR.img.naturalWidth) return;
    var cv = TR.cv, r = cv.getBoundingClientRect(), dpr = Math.min(2, W.devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var g = TR.ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
    var k = im.w / m.W, X = function (px) { return im.x + px * k; }, Y = function (py) { return im.y + py * k; };
    var el = eng.sunS ? eng.sunS.el : 30, night = 1 - sm(-14, -3, el), shade = Math.min(0.85, 0.8 * (1 - sm(-8, 5, el)) + 0.25 * ((eng.p && eng.p.dark) || 0));
    // פנסי רחוב: הילה חמה בראש העמוד + שלולית אור על המדרכה
    if (night > 0.03) m.lamps.forEach(function (L) {
      var x = X(L[0]), y = Y(L[1]), R = 18 * k, gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, 'rgba(255,244,222,' + night + ')'); gr.addColorStop(0.22, 'rgba(255,214,150,' + (0.7 * night) + ')'); gr.addColorStop(0.6, 'rgba(255,190,120,' + (0.16 * night) + ')'); gr.addColorStop(1, 'rgba(255,190,120,0)');
      g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R);
      var py = y + 150 * k, P = g.createRadialGradient(x, py, 0, x, py, 95 * k); P.addColorStop(0, 'rgba(255,206,140,' + (0.2 * night) + ')'); P.addColorStop(1, 'rgba(255,206,140,0)');
      g.save(); g.translate(x, py); g.scale(1, 0.24); g.translate(-x, -py); g.globalCompositeOperation = 'lighter'; g.fillStyle = P; g.fillRect(x - 95 * k, py - 95 * k, 190 * k, 190 * k); g.restore();
    });
    TR.cars.forEach(function (c) {
      var R = c.refs, i = 0; for (var j = 1; j < R.length; j++) if (Math.abs(R[j].x - c.x) < Math.abs(R[i].x - c.x)) i = j;
      var s0 = R[i], lo = R[0], hi = R[R.length - 1], t = Math.max(0, Math.min(1, (c.x - lo.x) / (hi.x - lo.x)));
      var wI = lo.a[2] + (hi.a[2] - lo.a[2]) * t, sc = wI / s0.a[2], tab = m.lanes[c.lane];
      var p0 = laneAt(tab, s0.x), p1 = laneAt(tab, c.x);
      var dx = p1[0] + (s0.p[0] - p0[0]) * sc, dy = p1[1] + (s0.p[1] - p0[1]) * sc, dw = s0.a[2] * sc, dh = s0.a[3] * sc;
      var sx = X(dx), sy = Y(dy), sw = dw * k, sh = dh * k; if (sx > r.width + 20 || sx + sw < -20) return;
      if (shade > 0.02) {
        var o = TR.off, oc = o.getContext('2d'); o.width = Math.max(1, Math.ceil(sw * dpr)); o.height = Math.max(1, Math.ceil(sh * dpr));
        oc.drawImage(TR.img, s0.a[0], s0.a[1], s0.a[2], s0.a[3], 0, 0, o.width, o.height);
        oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = 'rgba(8,12,26,' + shade + ')'; oc.fillRect(0, 0, o.width, o.height); oc.globalCompositeOperation = 'source-over';
        g.drawImage(o, sx, sy, sw, sh);
      } else g.drawImage(TR.img, s0.a[0], s0.a[1], s0.a[2], s0.a[3], sx, sy, sw, sh);
      if (night > 0.03) {   // פנסים: לבן קדימה + אלומה על הכביש, אדום מאחור
        var cx = sx + sw / 2, half = sw / 1.9 / 2, ly = sy + sh * 0.84 / 1.9 + sh * 0.25 / 1.9, fx = cx + c.d * half * 0.96, bx = cx - c.d * half * 0.96;
        var lamp = function (px, py, r, c0, c1, a) { var gg = g.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, 'rgba(' + c0 + ',' + a + ')'); gg.addColorStop(0.28, 'rgba(' + c1 + ',' + (0.55 * a) + ')'); gg.addColorStop(1, 'rgba(' + c1 + ',0)'); g.fillStyle = gg; g.fillRect(px - r, py - r, 2 * r, 2 * r); };
        g.save(); g.globalCompositeOperation = 'lighter';
        var dz = sh * 0.05;   // two lamps per side (near / far), slightly apart in height
        lamp(fx, ly, sw * 0.055, '255,252,240', '255,236,196', night); lamp(fx - c.d * sw * 0.02, ly - dz, sw * 0.04, '255,252,240', '255,236,196', 0.7 * night);
        lamp(bx, ly + dz * 0.3, sw * 0.04, '255,70,55', '220,20,20', night); lamp(bx + c.d * sw * 0.02, ly - dz * 0.7, sw * 0.03, '255,70,55', '220,20,20', 0.7 * night);
        var bmx = fx + c.d * sw * 0.42, bmy = ly + sh * 0.2, bm = g.createRadialGradient(bmx, bmy, 0, bmx, bmy, sw * 0.42); bm.addColorStop(0, 'rgba(255,236,200,' + (0.16 * night) + ')'); bm.addColorStop(1, 'rgba(255,236,200,0)');
        g.translate(bmx, bmy); g.scale(1, 0.2); g.translate(-bmx, -bmy); g.fillStyle = bm; g.fillRect(bmx - sw * 0.42, bmy - sw * 0.42, sw * 0.84, sw * 0.84);
        g.restore();
      }
    });
  }
  function trLoop() {
    var busy = D.hidden || !H.classList.contains('lux-home') || astBusy() || (eng && eng._cov) || (H.classList.contains('yhs') && H.classList.contains('yhphoto'));   /* 1129: בערכת הגימור קנבס המכוניות מוסתר (yh-skin.css .yhphoto .lxcars) */
    var now = performance.now(), dt = TR.last ? Math.min(0.1, (now - TR.last) / 1000) : 0; TR.last = now;
    if (!busy) { if (!RM) trStep(dt); trDraw(); }
    if (busy || RM) { TR.last = 0; setTimeout(function () { requestAnimationFrame(trLoop); }, busy ? 600 : 1000); }
    else setTimeout(function () { requestAnimationFrame(trLoop); }, 30);   // ≈30 פריימים בשנייה — מספיק לתנועה רכה, חוסך סוללה
  }


  /* יהב 2.12: לחצני מזג אוויר על מסך הבית — רק בדף התצוגה המקדימה, לראות כל מצב */
  var WXB = null;
  function wxBar() {
    if (!PRVP || !hero) return; var on = H.classList.contains('lux-home');
    if (!WXB) { WXB = D.createElement('div'); WXB.id = 'luxwxb';
      WXB.innerHTML = '<button class="lxwxt" type="button">מזג אוויר ▾</button><div class="lxwxl"><b>שעה</b>' + TMS.map(function (w) { return '<button type="button" data-tm="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '<b>מזג אוויר</b>' + WX2.map(function (w) { return '<button type="button" data-wx="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '<b>אורות בבניינים</b>' + [['1', 'דולקים'], ['p', 'חלקית'], ['0', 'כבויים']].map(function (w) { return '<button type="button" data-lt2="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div>';
      D.body.appendChild(WXB);
      WXB.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        if (b.classList.contains('lxwxt')) { WXB.classList.toggle('open'); return; }
        if (b.hasAttribute('data-tm')) TMV = b.getAttribute('data-tm');
        else if (b.hasAttribute('data-lt2')) { LIGHTS = b.getAttribute('data-lt2'); lsSet('lux_lt', LIGHTS); if (eng) eng.setLights(LTV()); }
        else WX2V = b.getAttribute('data-wx');
        wxApply(); wxBar(); prefsSkin(); }); }
    WXB.style.display = on ? '' : 'none'; WXB.style.top = Math.round((geo.safeTop || 0) + 12 - (W.scrollY || 0)) + 'px';
    [].forEach.call(WXB.querySelectorAll('[data-wx]'), function (c) { c.classList.toggle('on', c.getAttribute('data-wx') === WX2V); });
    [].forEach.call(WXB.querySelectorAll('[data-tm]'), function (c) { c.classList.toggle('on', c.getAttribute('data-tm') === TMV); });
    [].forEach.call(WXB.querySelectorAll('[data-lt2]'), function (c) { c.classList.toggle('on', c.getAttribute('data-lt2') === LIGHTS); });
    var a = (TMS.filter(function (w) { return w[0] === TMV; })[0] || [])[1], c2 = (WX2.filter(function (w) { return w[0] === WX2V; })[0] || [])[1];
    WXB.querySelector('.lxwxt').textContent = (TMV === 'now' && WX2V === 'auto' ? 'מזג אוויר' : a + ' · ' + c2) + ' ▾';
  }
  var PRVP = /theme\.html$/.test(location.pathname);
  var TMV = 'now', WX2V = 'auto', TMS = [['now', 'עכשיו'], ['morning', 'בוקר'], ['noon', 'צהריים'], ['sunset', 'שקיעה'], ['night', 'לילה']],
    WX2 = [['auto', 'אמיתי'], ['clear', 'בהיר'], ['cloudy', 'מעונן'], ['drizzle', 'טפטוף'], ['rain', 'גשם'], ['storm', 'סערה'], ['wind', 'רוח'], ['haze', 'אובך']];
  /* יהב: שעה ומזג אוויר בנפרד — גשם ביום, גשם בלילה, בהיר בשקיעה... */
  function wxApply() { if (!eng) return;
    eng.setTime(null);   /* קודם מזג האוויר (set('auto') מאפס את השעה), אחר כך השעה — אחרת "בוקר" נשאר לילה */
    if (WX2V === 'auto') { eng.set('auto'); wxSig = ''; syncWeather(); }
    else if (WX2V === 'clear') eng.set('clear');
    else eng.set(WX2V);
    if (TMV !== 'now') eng.setTime(eng.timeFor(TMV)); }
  W.addEventListener('scroll', function () { if (WXB) wxBar(); }, { passive: true });

  /* ---------- העוזר: שלוש דמויות (SVG — חד בכל רזולוציה, כמעט בלי מעבד) ---------- */
  /* 5 דמויות (סקיצה sketches/sk-assistant-5.html, 2.12 ערב) — ?ast=1..5; בלי זהב */
  var CHAR = {
    // 1 · פנינה
    '1': '<svg class="lxsv" viewBox="0 0 100 100"><defs><radialGradient id="lxnp1" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#f6f3ee"/><stop offset=".82" stop-color="#ddd7ce"/><stop offset="1" stop-color="#c3bcb1"/></radialGradient><radialGradient id="lxnp1m" cx=".78" cy=".8" r=".5"><stop offset="0" stop-color="#9fe3cf" stop-opacity=".55"/><stop offset="1" stop-color="#9fe3cf" stop-opacity="0"/></radialGradient><radialGradient id="lxnp1r" cx=".18" cy=".62" r=".45"><stop offset="0" stop-color="#f3b9cf" stop-opacity=".45"/><stop offset="1" stop-color="#f3b9cf" stop-opacity="0"/></radialGradient><radialGradient id="lxnp1c" cx=".55" cy=".08" r=".45"><stop offset="0" stop-color="#b9d4ff" stop-opacity=".5"/><stop offset="1" stop-color="#b9d4ff" stop-opacity="0"/></radialGradient><radialGradient id="lxnp1s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="93" rx="24" ry="4.5" fill="url(#lxnp1s)"/><g class="lxbd"><circle cx="50" cy="50" r="38" fill="url(#lxnp1)"/><circle cx="50" cy="50" r="38" fill="url(#lxnp1m)"/><circle cx="50" cy="50" r="38" fill="url(#lxnp1r)"/><circle cx="50" cy="50" r="38" fill="url(#lxnp1c)"/><circle cx="50" cy="50" r="37.4" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/><ellipse cx="36" cy="28" rx="12" ry="6.5" fill="#fff" opacity=".9" transform="rotate(-30 36 28)"/><g class="lxey"><g class="lxpu"><rect x="37" y="44" width="7" height="13" rx="3.5" fill="#232a30"/><rect x="56" y="44" width="7" height="13" rx="3.5" fill="#232a30"/><circle cx="39.4" cy="47" r="1.3" fill="#fff"/><circle cx="58.4" cy="47" r="1.3" fill="#fff"/></g></g></g></svg>',
    // 2 · פלס
    '2': '<svg class="lxsv" viewBox="0 0 100 100"><defs><linearGradient id="lxnl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfa"/><stop offset=".55" stop-color="#dfe2e4"/><stop offset="1" stop-color="#b9bec3"/></linearGradient><linearGradient id="lxnl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3aa36c"/><stop offset="1" stop-color="#0F4C2F"/></linearGradient><radialGradient id="lxnl3" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6fff0"/><stop offset="1" stop-color="#a9e6c3"/></radialGradient><radialGradient id="lxnl4" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="84" rx="38" ry="4.5" fill="url(#lxnl4)"/><g class="lxbd"><rect x="6" y="28" width="88" height="44" rx="22" fill="url(#lxnl1)"/><rect x="6.6" y="28.6" width="86.8" height="42.8" rx="21.4" fill="none" stroke="#fff" stroke-opacity=".9"/><circle cx="17" cy="50" r="2.6" fill="#a8aeb4"/><circle cx="83" cy="50" r="2.6" fill="#a8aeb4"/><rect x="22" y="37" width="56" height="26" rx="13" fill="url(#lxnl2)"/><path d="M41 38v24M59 38v24" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/><g class="lxpu"><ellipse cx="50" cy="47" rx="13" ry="8" fill="url(#lxnl3)"/><g class="lxey"><circle cx="45.5" cy="47.5" r="2.2" fill="#0F4C2F"/><circle cx="54.5" cy="47.5" r="2.2" fill="#0F4C2F"/></g><path d="M47.5 52q2.5 1.8 5 0" stroke="#0F4C2F" stroke-width="1.3" fill="none" stroke-linecap="round"/></g><rect x="25" y="39" width="50" height="5" rx="2.5" fill="#fff" opacity=".22"/></g></svg>',
    // 3 · קסדה
    '3': '<div class="lxsv lx3d"><img alt="" src="' + ASSET + 'bot.webp?v=1"><svg viewBox="0 0 100 100"><defs><radialGradient id="lxb3g"><stop offset="0" stop-color="#7cf5c9" stop-opacity=".55"/><stop offset="1" stop-color="#7cf5c9" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="lxey"><g class="lxpu"><circle cx="37.8" cy="64.4" r="7.2" fill="url(#lxb3g)"/><circle cx="62.2" cy="64.4" r="7.2" fill="url(#lxb3g)"/><rect x="35.45" y="60.3" width="4.7" height="8.1" rx="2.35" fill="#d8fff0"/><rect x="59.85" y="60.3" width="4.7" height="8.1" rx="2.35" fill="#d8fff0"/></g></g>' +
      '<ellipse cx="50" cy="77" rx="7.8" ry="3.8" fill="url(#lxb3g)"/><g class="lxmo"><rect x="45.6" y="76.4" width="8.8" height="1.5" rx=".75" fill="#d8fff0"/></g></svg></div>',
    // 4 · אריח
    '4': '<svg class="lxsv" viewBox="0 0 100 100"><defs><linearGradient id="lxnt1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a7a52"/><stop offset=".55" stop-color="#15583a"/><stop offset="1" stop-color="#0b3a24"/></linearGradient><linearGradient id="lxnt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="lxnt4" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="94" rx="30" ry="4" fill="url(#lxnt4)"/><g class="lxbd"><rect x="12" y="12" width="76" height="76" rx="24" fill="url(#lxnt1)"/><path d="M14 36C14 22 22 14 36 14h28c14 0 22 8 22 22v2C70 30 30 30 14 40z" fill="url(#lxnt2)"/><rect x="12.6" y="12.6" width="74.8" height="74.8" rx="23.4" fill="none" stroke="#fff" stroke-opacity=".22"/><g class="lxey"><g class="lxpu"><rect x="35" y="40" width="9" height="15" rx="4.5" fill="#f6f1e6"/><rect x="56" y="40" width="9" height="15" rx="4.5" fill="#f6f1e6"/></g></g><path d="M42 65q8 6 16 0" stroke="#f6f1e6" stroke-width="3.2" fill="none" stroke-linecap="round"/></g></svg>',
    // 5 · זוהר
    '5': '<svg class="lxsv" viewBox="0 0 100 100"><defs><radialGradient id="lxna1" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#123d33"/><stop offset="1" stop-color="#03100c"/></radialGradient><radialGradient id="lxna2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5fe8b0" stop-opacity=".95"/><stop offset="1" stop-color="#5fe8b0" stop-opacity="0"/></radialGradient><radialGradient id="lxna3" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#35b9d6" stop-opacity=".85"/><stop offset="1" stop-color="#35b9d6" stop-opacity="0"/></radialGradient><radialGradient id="lxna5" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9ffe9" stop-opacity=".8"/><stop offset="1" stop-color="#d9ffe9" stop-opacity="0"/></radialGradient><radialGradient id="lxna4" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><clipPath id="lxnac"><circle cx="50" cy="50" r="38"/></clipPath></defs><ellipse cx="50" cy="93" rx="24" ry="4.5" fill="url(#lxna4)"/><g class="lxbd"><circle cx="50" cy="50" r="38" fill="url(#lxna1)"/><g clip-path="url(#lxnac)"><g class="lxsw"><ellipse cx="34" cy="66" rx="30" ry="18" fill="url(#lxna2)"/><ellipse cx="70" cy="40" rx="26" ry="16" fill="url(#lxna3)"/><ellipse cx="52" cy="76" rx="18" ry="9" fill="url(#lxna5)"/></g></g><circle cx="50" cy="50" r="37.5" fill="none" stroke="#e8fff4" stroke-opacity=".35" stroke-width="1.2"/><path d="M26 34a28 28 0 0 1 20-14" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".75"/><g class="lxey"><g class="lxpu"><rect x="37" y="42" width="8" height="14" rx="4" fill="#fff"/><rect x="55" y="42" width="8" height="14" rx="4" fill="#fff"/></g></g></g></svg>'
  };
  var CH = null, idleT = 0, pulseT = 0, lookT = 0;
  function charInit() {
    CH = hero.querySelector('.lxch');
    D.addEventListener('pointerdown', function (e) {
      var a = D.getElementById('ast9lg');
      if (a && (e.target === a || a.contains(e.target))) { stopChar(); return; }   // נגיעה בעוזר: עוצרת הכל (והעוזר האמיתי נפתח כרגיל)
      if (!RM && H.classList.contains('lux-home')) lookAt(e.clientX, e.clientY);
    }, { capture: true, passive: true });
    scheduleIdle(3500); schedulePulse(9000);
  }
  function placeChar() {
    var a = D.getElementById('ast9lg'); if (!a || !CH) return;
    var r = a.getBoundingClientRect(), sy = W.scrollY || 0;
    var l = Math.round(r.left + r.width / 2 - 28) + 'px', t = Math.round(r.top + sy + r.height / 2 - 28) + 'px';
    if (CH.style.left !== l) CH.style.left = l; if (CH.style.top !== t) CH.style.top = t;
  }
  function anim(el, kf, o) { try { return el && el.animate ? el.animate(kf, o) : null; } catch (e) { return null; } }
  function q(s) { return CH && CH.querySelector(s); }
  function blink() { anim(q('.lxey'), [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)', offset: .45 }, { transform: 'scaleY(1)' }], { duration: 170, easing: 'ease-in-out' }); }
  function lookAt(x, y) {
    var a = D.getElementById('ast9lg'), p = q('.lxpu'); if (!a || !p) return;
    var r = a.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), L = Math.hypot(dx, dy) || 1;
    var tx = (dx / L * 3.2).toFixed(1), ty = (dy / L * 2.6).toFixed(1);
    p.getAnimations && p.getAnimations().forEach(function (x) { x.cancel(); });
    anim(p, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + tx + 'px,' + ty + 'px)', offset: .15 }, { transform: 'translate(' + tx + 'px,' + ty + 'px)', offset: .8 }, { transform: 'translate(0,0)' }], { duration: 1800, easing: 'ease-out' });
  }
  var MOVES = {
    hop: [[{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(1px) scale(1.12,.88)', offset: .15 }, { transform: 'translateY(-11px) scale(.94,1.07)', offset: .42 }, { transform: 'translateY(-12px)', offset: .5 }, { transform: 'translateY(0) scale(1.1,.9)', offset: .8 }, { transform: 'translateY(0) scale(1,1)' }], 850],
    wiggle: [[{ transform: 'rotate(0)' }, { transform: 'rotate(-11deg)', offset: .2 }, { transform: 'rotate(9deg)', offset: .4 }, { transform: 'rotate(-7deg)', offset: .6 }, { transform: 'rotate(5deg)', offset: .8 }, { transform: 'rotate(0)' }], 900]
  };
  function move(k) { var m = MOVES[k]; anim(q('.lxsv'), m[0], { duration: m[1], easing: 'ease-in-out' }); if (k === 'wiggle') smile(); }
  function smile() { anim(q('.lxmo'), [{ transform: 'scale(1)' }, { transform: 'scale(1.25,1.4)', offset: .3 }, { transform: 'scale(1.25,1.4)', offset: .7 }, { transform: 'scale(1)' }], { duration: 1100 }); }
  function lookAround() { var p = q('.lxpu'); anim(p, [{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,0)', offset: .2 }, { transform: 'translate(-3px,0)', offset: .45 }, { transform: 'translate(3px,0)', offset: .6 }, { transform: 'translate(3px,0)', offset: .85 }, { transform: 'translate(0,0)' }], { duration: 2200, easing: 'ease-in-out' }); }
  /* דיבור: הפה נפתח ונסגר (הקסדה) — כשהעוזר מדבר/מקשיב (ast9v) ובקריאה "גע בי" */
  var talkT = 0;
  function talk(ms) { var m = q('.lxmo'); if (!m) return; anim(m, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(2.6)', offset: .18 }, { transform: 'scaleY(1.2)', offset: .36 }, { transform: 'scaleY(2.1)', offset: .55 }, { transform: 'scaleY(.9)', offset: .75 }, { transform: 'scaleY(1.8)', offset: .88 }, { transform: 'scaleY(1)' }], { duration: ms || 900, easing: 'ease-in-out' }); }
  function talkLoop() { clearTimeout(talkT); if (!RM && H.classList.contains('ast9v')) { talk(900); talkT = setTimeout(talkLoop, 950); } }
  new MutationObserver(function () { if (H.classList.contains('ast9v') && !talkT) talkLoop(); if (!H.classList.contains('ast9v')) { clearTimeout(talkT); talkT = 0; } }).observe(H, { attributes: true, attributeFilter: ['class'] });
  function pulse() {
    var r = q('.lxring'); if (!r) return;
    anim(r, [{ transform: 'scale(.9)', opacity: .7 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 1300, easing: 'ease-out', iterations: 2 });
    setTimeout(function () { move('hop'); talk(800); }, 300);
  }
  function stopChar() {
    if (CH) [].forEach.call(CH.querySelectorAll('*'), function (e) { if (e.getAnimations) e.getAnimations().forEach(function (x) { x.cancel(); }); });
    scheduleIdle(9000); schedulePulse(20000);
  }
  function idle() {
    if (!CH || D.hidden || !H.classList.contains('lux-home') || astBusy()) return scheduleIdle(5000);
    if (RM) { blink(); return scheduleIdle(5000 + Math.random() * 5000); }
    var r = Math.random();
    if (r < .42) blink(); else if (r < .62) lookAround(); else if (r < .82) move('hop'); else move('wiggle');
    if (r >= .42 && Math.random() < .5) setTimeout(blink, 700);
    scheduleIdle(5000 + Math.random() * 6000);
  }
  function scheduleIdle(ms) { clearTimeout(idleT); idleT = setTimeout(idle, ms); }
  function schedulePulse(ms) {
    clearTimeout(pulseT); if (RM) return;
    pulseT = setTimeout(function () { if (!D.hidden && H.classList.contains('lux-home') && !astBusy()) pulse(); schedulePulse(20000); }, ms);
  }

  /* ---------- כהה: צבעים אמיתיים בלי מסננים ----------
     משתני הצבע (lux.css) צובעים את רוב האפליקציה. מה שצבעו כתוב בקוד (לבן/אפור/שחור קבועים) — ממופה כאן לצבע כהה מקביל,
     ב-MutationObserver (רץ לפני הציור — בלי הבהוב). שומרים את הערך המקורי ומחזירים כשיוצאים מכהה.
     לא נוגעים: תמונות, קנבס, וידאו, iframe, השמיים, כותרת הבית (מעוצבת ב-CSS). צבעים רוויים (סטטוס, וואטסאפ) שומרים גוון. */
  var PAGE = [11, 11, 14], INK = [236, 230, 216], MU = [176, 167, 150];
  var SKIPSEL = '#luxh,#luxsat,#prvbar,script,style,link,meta,noscript,template,img,video,canvas,iframe,picture,object,embed,#main .crhd2.ast9h,#ast9lg';
  var ORIG = new Map(), dmo = null, DON = false;
  function pc(s) { s = String(s || ''); var k = s.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/); if (k) return [Math.round(k[1] * 255), Math.round(k[2] * 255), Math.round(k[3] * 255), k[4] != null ? +k[4] : 1]; var m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; var v = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; }
  function hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0; if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function rgb(h, s, l) { var f = function (n) { var k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
  function lum(c) { var f = function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
  function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function css(c) { return c[3] == null || c[3] >= 1 ? 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')' : 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (+c[3]).toFixed(3) + ')'; }
  function mapBg(c) {
    if (!c || c[3] === 0) return null;
    var x = hsl(c), s = x[1], l = x[2];
    if (l >= .93 && s < .6) return [27, 26, 23, c[3]];                       // משטחים לבנים → כרטיס כהה
    if (l >= .8) return s < .25 ? [36, 34, 30, c[3]] : rgb(x[0], Math.min(s, .45), .17).concat(c[3]);   // אפור בהיר / פסטל (גוון נשמר)
    if (l >= .62 && s < .18) return [54, 51, 45, c[3]];                       // אפור בינוני
    return null;                                                             // רווי או כבר כהה — נשאר
  }
  function fixFg(c, bg, need) {
    if (!c || c[3] === 0) return null;
    var solid = [c[0] * c[3] + bg[0] * (1 - c[3]), c[1] * c[3] + bg[1] * (1 - c[3]), c[2] * c[3] + bg[2] * (1 - c[3])];
    if (cr(solid, bg) >= need) return null;
    var x = hsl(c), dark = lum(bg) < .3;
    if (x[1] < .25) { var g = dark ? (x[2] < .4 ? INK : MU) : [28, 26, 22]; if (cr(g, bg) < need) g = dark ? INK : [12, 12, 12]; return g.concat(1); }
    for (var L = x[2], i = 0; i < 24; i++) { L = dark ? Math.min(.95, L + .04) : Math.max(.05, L - .04); var t = rgb(x[0], Math.min(x[1], .85), L); if (cr(t, bg) >= need) return t.concat(1); }
    return (dark ? INK : [12, 12, 12]).concat(1);
  }
  function setP(el, p, v, rec) {
    var o = rec.p[p]; if (!o) rec.p[p] = [el.style.getPropertyValue(p), el.style.getPropertyPriority(p)];
    el.style.setProperty(p, v, 'important'); rec.v[p] = v;
  }
  function restoreEl(el) {
    var rec = ORIG.get(el); if (!rec) return;
    for (var p in rec.p) { var o = rec.p[p]; if (o[0]) el.style.setProperty(p, o[0], o[1]); else el.style.removeProperty(p); }
    ORIG.delete(el);
  }
  function skip(el) { return el.closest && el.closest(SKIPSEL); }
  function gradAvg(bi) {
    if (!bi || bi === 'none' || /url\(/.test(bi) || !/gradient/.test(bi)) return null;
    var cs = (bi.match(/rgba?\([^)]+\)/g) || []).map(pc).filter(Boolean); if (!cs.length) return null;
    var a = [0, 0, 0, 0]; cs.forEach(function (c) { a[0] += c[0] / cs.length; a[1] += c[1] / cs.length; a[2] += c[2] / cs.length; a[3] = Math.max(a[3], c[3]); });
    return [Math.round(a[0]), Math.round(a[1]), Math.round(a[2]), a[3]];
  }
  // רקע אפקטיבי מאחורי אלמנט (אחרי המיפוי) — לניגודיות טקסט ואייקונים
  function effBg(el, NB) {
    var st = [], x = el;
    while (x && x.nodeType === 1) {
      var b = NB.has(x) ? NB.get(x) : (function () { var cs = getComputedStyle(x), c = pc(cs.backgroundColor), g = gradAvg(cs.backgroundImage); if (g && hsl(g)[2] > .75) return mapBg(g) || [36, 34, 30, g[3]]; if (g && (!c || c[3] < g[3])) c = g; var m = c && c[3] > 0 && mapBg(c); return m || c; })();   // הורה שעוד לא עבר מיפוי — מחשבים לפי הצבע שהוא יקבל בכהה
      if (b && b[3] > 0) { st.push(b); if (b[3] >= .95) break; }
      x = x.parentElement;
    }
    var c = PAGE.slice();
    for (var i = st.length - 1; i >= 0; i--) { var s = st[i], a = s[3]; c = [c[0] * (1 - a) + s[0] * a, c[1] * (1 - a) + s[1] * a, c[2] * (1 - a) + s[2] * a]; }
    return c;
  }
  function darkProcess(root, shallow) {
    if (!DON || !root || root.nodeType !== 1 || skip(root)) return;
    var list = shallow ? [root] : [root].concat([].slice.call(root.querySelectorAll('*')));
    // קודם מחזירים את המקור (כדי לקרוא את הצבעים של האפליקציה), אחר כך קוראים הכל, ורק אז כותבים — בלי לקרוא-לכתוב-לקרוא
    list.forEach(function (el) {
      restoreEl(el);
      // צבע שמתקן הניגודיות הישן כתב (data-crf) — מחזירים למקור לפני הקריאה (בבנייה המכווצת אין לו שם גלובלי לנטרל)
      if (el.dataset && el.dataset.crf != null) { var o0 = el.dataset.crf; el.style.removeProperty('color'); if (o0) el.style.setProperty('color', o0); delete el.dataset.crf; }
    });
    var NB = new Map(), W8 = [];
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (skip(el)) continue;
      var svgKid = el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg';
      var cs = getComputedStyle(el), w = { el: el, p: {} };
      if (!svgKid) {
        var bc = pc(cs.backgroundColor), bi = cs.backgroundImage, g = gradAvg(bi), nb = null;
        if (g && hsl(g)[2] > .75) { var m = mapBg(g) || [36, 34, 30, g[3]]; w.p['background-image'] = 'none'; w.p['background-color'] = css(m); nb = m; }
        else if (bc && bc[3] > 0) { var mb = mapBg(bc); if (mb) { w.p['background-color'] = css(mb); nb = mb; } else nb = g && g[3] > bc[3] ? g : bc; }
        else if (g) nb = g;
        if (nb) NB.set(el, nb);
        ['top', 'right', 'bottom', 'left'].forEach(function (sd) { var b = pc(cs.getPropertyValue('border-' + sd + '-color')); if (b && b[3] > 0 && parseFloat(cs.getPropertyValue('border-' + sd + '-width')) > 0) { var h = hsl(b); if (h[2] > .7 && h[1] < .45) w.p['border-' + sd + '-color'] = css([62, 57, 48, b[3]]); } });
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') w.inp = 1;
      }
      w.fg = pc(cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color);
      w.tf = cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color;
      if (svgKid) { w.fill = cs.fill; w.stroke = cs.stroke; }
      w.big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && (+cs.fontWeight || 400) >= 700);
      W8.push(w);
    }
    for (var j = 0; j < W8.length; j++) {
      var w2 = W8[j], el2 = w2.el, bg = effBg(el2, NB);
      if (el2 instanceof SVGElement && el2.tagName.toLowerCase() !== 'svg') {
        ['fill', 'stroke'].forEach(function (k) { var v = w2[k]; if (!v || v === 'none' || /url/.test(v)) return; var c = pc(v); if (!c) return; var f = fixFg(c, bg, 3); if (f) w2.p[k] = css(f); });
      } else {
        var hasText = false; for (var n = el2.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) { hasText = true; break; }
        var f2 = fixFg(w2.fg, bg, hasText || w2.inp ? (w2.big ? 3 : 4.5) : 3);   // אלמנט בלי טקסט משלו: צבע לאייקונים (currentColor) — 3:1
        if (f2) { w2.p['color'] = css(f2); if (w2.tf) w2.p['-webkit-text-fill-color'] = css(f2); }
      }
      var keys = Object.keys(w2.p);
      if (keys.length) { var rec = { p: {}, v: {} }; keys.forEach(function (k) { setP(el2, k, w2.p[k], rec); }); ORIG.set(el2, rec); }
    }
  }
  /* מתקן הניגודיות הישן של האפליקציה (crFix/crBlue) מניח רקע בהיר ומכהה טקסט "בהיר מדי" — בכהה הוא צבע זהב כהה על פחם
     (193 טקסטים: מספרי דירות במבנה, כפתורי .on, אחוזים, חדרי מדרגות). בכהה הוא כבוי ומה שכבר צבע מוחזר; בשאר הערכות — כרגיל. */
  function crGuard() {
    ['crFix', 'crBlue'].forEach(function (k) {
      var f = W[k]; if (typeof f !== 'function' || f.__lux) return;
      var g = function () { if (DON) return; return f.apply(this, arguments); }; g.__lux = 1;
      try { W[k] = g; } catch (e) { }
    });
  }
  function crUndo() {
    try { if (typeof W.crClear === 'function') W.crClear(); } catch (e) { }
  }
  function darkOn() {
    if (DON) return; DON = true; crGuard(); crUndo();
    if (!dmo) dmo = new MutationObserver(function (rs) {
      if (!DON) return;
      var roots = [], sh = [];
      for (var i = 0; i < rs.length; i++) {
        var r = rs[i], t = r.target;
        if (r.type === 'childList') { for (var k = 0; k < r.addedNodes.length; k++) if (r.addedNodes[k].nodeType === 1) roots.push(r.addedNodes[k]); }
        else if (t.nodeType === 1) {
          if (r.attributeName === 'style') { if (skip(t)) continue; var rec = ORIG.get(t); if (rec) { var lost = false; for (var p in rec.v) if (t.style.getPropertyValue(p) !== rec.v[p]) { lost = true; break; } if (lost) ORIG.delete(t); } sh.push(t); }   // כל שינוי סגנון של האפליקציה (גם צבע שהיא תיקנה בעצמה) — בודקים שוב את האלמנט
          else roots.push(t);
        }
      }
      roots = roots.filter(function (n, i2) { return n.isConnected && !roots.some(function (m, j2) { return j2 !== i2 && m !== n && m.contains(n); }); });
      roots.forEach(function (n) { darkProcess(n, false); });
      sh.forEach(function (n) { if (n.isConnected && !roots.some(function (m) { return m.contains(n); })) darkProcess(n, n.childElementCount === 0 || n.getElementsByTagName('*').length > 400); });   // רקע שהשתנה — גם הטקסט שבתוכו נבדק מחדש (עד 400 צאצאים)
      dmo.takeRecords();   // השינויים שלנו עצמם — לא מעבדים שוב
    });
    dmo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    darkProcess(D.body, false); dmo.takeRecords();
  }
  function darkOff() {
    if (!DON) return; DON = false; if (dmo) { dmo.disconnect(); dmo = null; }
    ORIG.forEach(function (rec, el) { restoreEl(el); }); ORIG.clear();
  }
  function darkSync() { if (TH === 'dark') darkOn(); else darkOff(); }
  W.__lux = W.__lux || {}; W.__lux.darkStats = function () { return { on: DON, touched: ORIG.size }; };
  W.__lux.dbgBg = function (el) { var o = [], x = el; while (x && x.nodeType === 1) { var cs = getComputedStyle(x); o.push((x.id || x.className || x.tagName) + ' bg=' + cs.backgroundColor + ' bi=' + cs.backgroundImage.slice(0, 50)); x = x.parentElement; } return o.concat(['eff=' + effBg(el, new Map())]); };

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
      c.classList.toggle('on', KEYS[i] === TH); if (c.getAttribute('aria-pressed') !== String(KEYS[i] === TH)) c.setAttribute('aria-pressed', String(KEYS[i] === TH));
    });
    var wk = ch[0].parentNode;
    if (!D.getElementById('luxlt') && wk && wk.parentNode) {
      var box = D.createElement('div'); box.id = 'luxlt';
      box.innerHTML = '<div class="mu" style="margin-top:10px">אורות בבניינים בלילה</div><div class="wk"><span class="chip" data-lt="1" style="min-height:44px" role="button" tabindex="0">דולקים</span><span class="chip" data-lt="p" style="min-height:44px" role="button" tabindex="0">חלקית</span><span class="chip" data-lt="0" style="min-height:44px" role="button" tabindex="0">כבויים</span></div>';
      wk.parentNode.insertBefore(box, wk.nextSibling);
    }
    var lt = D.getElementById('luxlt'); if (lt) [].forEach.call(lt.querySelectorAll('[data-lt]'), function (c) { c.classList.toggle('on', c.getAttribute('data-lt') === LIGHTS); });
    /* יהב 2.12: לראות את כל מצבי מזג האוויר (לא רק אוטומטי) — לתצוגה בלבד, לא נשמר */
    if (lt && !D.getElementById('luxwx')) { var bx = D.createElement('div'); bx.id = 'luxwx';
      bx.innerHTML = '<div class="mu" style="margin-top:10px">מזג אוויר בתמונה (לתצוגה)</div><div class="wk">' + WXS.map(function (w) { return '<span class="chip" data-wx="' + w[0] + '" style="min-height:44px" role="button" tabindex="0">' + w[1] + '</span>'; }).join('') + '</div>';
      lt.parentNode.insertBefore(bx, lt.nextSibling); }
    var wb = D.getElementById('luxwx'); if (wb) [].forEach.call(wb.querySelectorAll('[data-wx]'), function (c) { c.classList.toggle('on', c.getAttribute('data-wx') === WXV); });
  }
  var WXV = 'auto', WXS = [['auto', 'אוטומטי'], ['morning', 'בוקר'], ['noon', 'צהריים'], ['sunset', 'שקיעה'], ['night', 'לילה'], ['cloudy', 'מעונן'], ['drizzle', 'טפטוף'], ['rain', 'גשם'], ['storm', 'סערה'], ['wind', 'רוח'], ['haze', 'אובך']];
  W.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var wx9 = t.closest('#luxwx [data-wx]'); if (wx9) { WXV = wx9.getAttribute('data-wx'); if (eng) { eng.set(WXV); if (WXV === 'auto') syncWeather(); } prefsSkin(); return; }
    var lt = t.closest('#luxlt [data-lt]');
    if (lt) { LIGHTS = lt.getAttribute('data-lt'); lsSet('lux_lt', LIGHTS); if (eng) eng.setLights(LTV()); prefsSkin(); return; }
    var ch = themeChips(), i = ch.indexOf(t.closest('.chip'));
    if (i < 0) return;
    e.stopPropagation(); e.preventDefault();          // לא מריצים את ערכת הנושא הישנה — רק מחליפים ערכה בתצוגה הזו
    TH = KEYS[i]; lsSet('lux_th', TH); applyTheme(); darkSync(); prefsSkin(); lastSig = ''; schedule();
  }, true);

  /* ---------- חיבור ---------- */
  var lastW = 0;
  function start() {
    applyTheme(); darkSync();
    // מסתכלים רק על שינויים במסך האפליקציה (לא על השמיים/העוזר שלנו), כדי לא לחשב פריסה בכל פריים
    var mo = new MutationObserver(function (rs) {
      for (var i = 0; i < rs.length; i++) {
        var t = rs[i].target;
        if (hero && (t === hero || hero.contains(t))) continue;
        if (rs[i].type === 'childList' || t === D.body || t.id === 'main' || t.id === 'sh') { schedule(); return; }
      }
    });
    mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    // שינוי גודל: רק כשהרוחב משתנה (סיבוב מסך). שינוי גובה = סרגלי ספארי בגלילה → מתעלמים
    W.addEventListener('resize', function () { var w = H.clientWidth || W.innerWidth; if (w !== lastW) { lastW = w; schedule(); } });
    W.addEventListener('orientationchange', function () { lastW = 0; schedule(); });
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(schedule);
    D.addEventListener('DOMContentLoaded', schedule); W.addEventListener('load', schedule);
    setInterval(function () { if (!D.hidden) schedule(); }, 2000);   // בדיקת פריסה עדינה — כותבת רק אם משהו באמת השתנה
    lastW = H.clientWidth || W.innerWidth;
    schedule();
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
  W.__lux.layout = function () { lastSig = ''; layout(); return geo; };
  W.__lux.setTheme = function (k) { if (KEYS.indexOf(k) >= 0) { TH = k; lsSet('lux_th', k); applyTheme(); darkSync(); lastSig = ''; schedule(); } };
})();
