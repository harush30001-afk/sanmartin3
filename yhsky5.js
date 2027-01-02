/* YH · שמיים 5, סבב 6 (יהב 27.12: "אני רוצה את זה יותר טבעי, אמיתי, נקי, וגם שזז בצורה אמיתית") — כבוי, נטען רק ב-?sky5=1.
   שמיים: סרטון מצולם לכל מצב (sky/5), סחיפה איטית: כ-8 עד 12 פיקסלים ב-4 שניות, ובסופה וברוח כפול. לילה: ירח קטן מצילום של NASA במופע האמיתי, כוכבים חדים, עננים דקים.
   בלי ציפורים, בלי מטוס, בלי כוכב נופל (יהב פסל). העלים ברוח נשארים (יהב אהב). ברק כל 7 עד 12 שניות.
   בניין: תמונה מוכנה לכל מצב (hero/<פרויקט>5, נוצרת ב-sky5/roof6.py ואז bake.py). פרויקט בלי תמונות מוכנות: תמונת היום או הערב בגוון המצב.
   קנבס אחד לכל היותר: ברקים וירח מאחורי הבניין; שלג ועלים לפניו. הכול פונקציה של הזמן: yhSky5.at(t) מצייר כל רגע (לבדיקות ולהקלטה).
   רק המצב הנוכחי יורד. נעצר כשהמסך מוסתר, נגלל או כשיוצאים מהבית. כל המחלקות מתחילות ב-s5-. */
(function () {
  'use strict';
  var D = document, W = window, HT = D.documentElement, S2 = W.yhSky2, R2 = Math.PI * 2; if (!S2) return;
  /* v סרטון · b תמונת בניין · bg צבע עד שהתמונה מגיעה · top הכהיה מאחורי הכיתוב · f גוון לבניין בלי תמונה מוכנה · e = מתמונת הערב · c מה הקנבס מצייר · r גשם · sw עצים (0 שקט, 1 רוח, 2 חזק) */
  /* יהב 1.1: "גם בלילה שיהיה טיפה אור על הבניינים, ממש חשוך". אור ירח עדין על הבניין בלבד, השמיים לא משתנים */
  var NL = { night: 'brightness(1.6) contrast(.96)', cloudyn: 'brightness(1.5)', rainn: 'brightness(1.5)', snown: 'brightness(1.35)', stormn: 'brightness(1.3)' };
  var ST = {
    sunrise: { v: 'sunrise', bg: '#b8a89c', top: [50, 46, 66, .64], f: 'brightness(.72) sepia(.3) saturate(1.2)' },
    morning: { v: 'morning', bg: '#9dc0dc', top: [24, 76, 134, .52], f: 'sepia(.12) saturate(1.05)' },
    noon: { v: 'noon', bg: '#2f76c0', top: [14, 60, 126, .70], f: 'none' },
    wind: { v: 'wind', bg: '#3f82c4', top: [18, 58, 112, .58], c: 'leaves', sw: 2, f: 'none' },
    sunset: { v: 'sunset', bg: '#a08a94', top: [38, 34, 62, .42], e: 1, f: 'brightness(.62)' },
    night: { bg: '#101c40', top: [4, 8, 24, .10], c: 'night', e: 1, f: 'brightness(.42) saturate(.7) hue-rotate(8deg)' },
    haze: { v: 'haze', bg: '#dccba8', top: [88, 70, 44, .72], f: 'sepia(.35) brightness(.9) contrast(.85)' },
    cloudy: { v: 'cloudy', bg: '#8d96a4', top: [24, 34, 52, .52], sw: 1, f: 'brightness(.8) saturate(.75)' },
    cloudyn: { v: 'rainn', b: 'rainn', bg: '#1c2238', top: [4, 8, 20, .22], e: 1, f: 'brightness(.42) saturate(.6)' },
    rain: { v: 'rain', bg: '#5a636f', top: [16, 22, 32, .58], r: 1, sw: 1, e: 1, f: 'brightness(.7) saturate(.7)' },
    rainn: { v: 'rainn', bg: '#1c2238', top: [4, 8, 20, .24], r: 1, sw: 1, e: 1, f: 'brightness(.42) saturate(.6)' },
    storm: { v: 'storm', bg: '#28333c', top: [4, 10, 18, .42], r: 2, sw: 2, c: 'bolts', e: 1, f: 'brightness(.5) saturate(.6)' },
    stormn: { v: 'stormn', bg: '#1a1a2e', top: [4, 6, 18, .34], r: 2, sw: 2, c: 'bolts', e: 1, f: 'brightness(.36) saturate(.6)' },
    snow: { v: 'snow', bg: '#b4bfcc', top: [44, 66, 100, .68], c: 'snow', f: 'brightness(.9) saturate(.6)' },
    snown: { v: 'rainn', bg: '#1c2238', top: [4, 8, 20, .22], c: 'snow', e: 1, f: 'brightness(.5) saturate(.5)' }
  };
  function pick(k, s) {
    var n = s.el < -6, wet = /rain|pour|drizzle/.test(k); if (k === 'storm') return n ? 'stormn' : 'storm'; if (wet) return n ? 'rainn' : 'rain'; if (k === 'snow') return n ? 'snown' : 'snow';
    if (k === 'cloudy') return n ? 'cloudyn' : 'cloudy'; if (k === 'fog') return n ? 'cloudyn' : 'haze'; if (n) return 'night'; if (k === 'sharav') return 'haze';
    if (s.am && s.el < 8) return 'sunrise'; if (!s.am && s.el < 7) return 'sunset'; if (k === 'wind') return 'wind'; return s.am && s.h < 10.5 ? 'morning' : 'noon';
  }

  var P = 'html.yhs:not(#y1):not(#y2):not(#y3):not(#y4):not(#y5):not(#y6).yhsky2.yhsky5 ', css = D.createElement('style');
  css.textContent = P + '#luxh .s5-l{position:absolute;left:0;right:0;top:0;height:var(--s5h);overflow:hidden;opacity:0;transition:opacity 1.6s linear;background:50% 0/cover no-repeat}' + P + '#luxh .s5-l.on{opacity:1}' +
    P + '#luxh .yhvsky .s5-l video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;opacity:0;transition:opacity .4s linear}' + P + '#luxh .yhvsky .s5-l video.on{opacity:1}' +
    P + '.s5-c{position:absolute;left:0;top:0;pointer-events:none;display:block}' + P + '.s5-t{position:absolute;left:0;right:0;top:0;height:244px;pointer-events:none;-webkit-mask-image:linear-gradient(270deg,#000 52%,rgba(0,0,0,.35) 100%);mask-image:linear-gradient(270deg,#000 52%,rgba(0,0,0,.35) 100%);transition:opacity 1.6s linear;opacity:0}' + P + '.s5-t.on{opacity:1}' +
    P + '#luxh .lxtop{opacity:.3}' + /* פס הזוהר הזהוב של המסגרת (index.html, th9side) יושב מעל השמיים ונראה כפס בהיר בקצה הימני: מוסתר רק כשהשמיים על המסך */ 'html.yhsky5 #th9side{transition:opacity .5s linear}html.yhsky5:not(.s5pz) #th9side{opacity:0}' + /* הפס האפור הכללי מאחורי הכיתוב: כאן ההכהיה בגוון השמיים */ P + '.yhscn .yhscb{background-image:none!important;filter:none!important;transition:none}' + P + '.s5-b{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.6s linear;max-width:none}' + P + '.s5-b.on{opacity:1}' +
    P + '.s5-i{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;max-width:none}' +
    P + '.yhscn .yhtr{z-index:1;background-repeat:no-repeat;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;transition:opacity .8s linear}' + P + '.s5-i{z-index:2}' +
    P + '.s5-r{position:absolute;inset:0;z-index:5;overflow:hidden;pointer-events:none;opacity:0;transition:opacity 1.4s linear}' + P + '.s5-r.on{opacity:1}' + P + '.s5-r i{position:absolute;inset:-14% -30%;display:block}' +
    P + '.s5-r b{position:absolute;left:0;right:0;bottom:0;will-change:transform;animation:s5rn var(--d) linear infinite}@keyframes s5rn{to{transform:translate3d(0,var(--h),0)}}' +
    P + '.s5-r u{position:absolute;inset:0;animation:s5gu 3.7s ease-in-out infinite alternate}@keyframes s5gu{from{transform:translate3d(-5px,0,0) skewX(-.6deg)}to{transform:translate3d(6px,0,0) skewX(.8deg)}}' +
    P + '.s5-w{position:absolute;left:0;right:0;animation:s5sp .5s steps(1) infinite}@keyframes s5sp{0%{background-position:0 0}25%{background-position:-97px 0}50%{background-position:-211px 0}75%{background-position:-158px 0}}' +
    P + '.s5-z,' + P.trim() + '.s5pz .s5-r *,' + P.trim() + '.s5pz .yhtr,html.s5sh .yhscb,html.s5sh .ast9lc{animation-play-state:paused!important}' +
    'html.yhsky5:not(.lux-home) .s5-r{display:none}@media (prefers-reduced-motion:reduce){' + P + '.s5-r *{animation:none!important}}';
  (D.head || HT).appendChild(css);

  function el(t, c, p, before) { var e = D.createElement(t); if (c) e.className = c; if (p) p.insertBefore(e, before || null); return e; }
  function cv(w, h) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function rng(s) { return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function ss(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function abs(u) { return new URL(u, location.href).href; }
  var IMG = {}; function img(u) { return IMG[u] || (IMG[u] = new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { (i.decode ? i.decode().catch(function () { }) : Promise.resolve()).then(function () { ok(i); }); }; i.onerror = function () { delete IMG[u]; no(u); }; i.src = u; })); }

  function wind(s) { return +s.wind >= 30 || +s.gust >= 45 ? 2 : +s.wind >= 14 || +s.gust >= 26 ? 1 : 0; }
  var CUR = null, G = null, T0 = 0, MAN = false, RAF = 0, last = 0, VIS = true;

  /* ================= ציור ================= */
  /* ---- ברק: ערוץ ראשי שנשבר בזוויות קטנות, ענפים שמתפצלים שוב ונחלשים. מצויר פעם אחת לכל מכה, אחר כך רק משתנה העוצמה ---- */
  function boltPath(rn, x0, y0, x1, y1, L, w, dep, out) {
    var P = [[x0, y0]], x = x0, y = y0, len = Math.hypot(x1 - x0, y1 - y0), st = 4.2, n = Math.max(4, Math.round(len / st)), wob = 0, lean = 0, i;
    for (i = 1; i <= n; i++) { var k = i / n, tx = x0 + (x1 - x0) * k, ty = y0 + (y1 - y0) * k; if (rn() < .20) lean = (rn() - .5) * 2; wob += lean * 2.6 + (rn() - .5) * 5.6; wob *= .962; var nx = -(y1 - y0) / len, ny = (x1 - x0) / len, e = Math.min(1, (1 - k) * 5); x = tx + nx * wob * e + (rn() - .5) * 2.6; y = ty + ny * wob * e + (rn() - .5) * 2.2; P.push([x, y]);
      if (dep < 3 && k > .08 && k < .90 && rn() < [.125, .10, .05][dep]) { var sd = rn() < .5 ? -1 : 1, an = Math.atan2(y1 - y0, x1 - x0) + sd * (.38 + rn() * .62), bl = L * (.16 + .34 * rn()) * (1 - k * .45); boltPath(rn, x, y, x + Math.cos(an) * bl, y + Math.sin(an) * bl, bl, w * (.26 + .24 * rn()), dep + 1, out); } }
    out.push({ p: P, w: w, d: dep }); return out;
  }
  function boltSprite(o, defs, seed) {
    var q = o.q, w = o.w, h = o.h, c = cv(w * q, h * q), g = c.getContext('2d'), rn = rng(seed), A = []; defs.forEach(function (d) { boltPath(rn, d[0], d[1], d[2], d[3], Math.hypot(d[2] - d[0], d[3] - d[1]), d[4], d[5] || 0, A); });
    function strokes(g, m, add, col, al) { g.lineCap = g.lineJoin = 'round'; A.forEach(function (s) { var n = s.p.length, seg = s.d ? 6 : n; for (var i = 1; i < n; i += seg) { var k = s.d ? 1 - .72 * i / n : 1; g.strokeStyle = 'rgba(' + col + ',' + (al * (s.d ? .34 + .56 * k : 1)).toFixed(3) + ')'; g.lineWidth = s.w * k * m + add; g.beginPath(); g.moveTo(s.p[i - 1][0], s.p[i - 1][1]); for (var j = i; j < Math.min(n, i + seg); j++) g.lineTo(s.p[j][0], s.p[j][1]); g.stroke(); } }); }
    /* הילה: אותו ציור ברזולוציה נמוכה שנמתח (טשטוש בכל דפדפן) */
    function halo(sc, m, add, col, al, rep) { var a = cv(w * sc, h * sc), b = a.getContext('2d'); b.scale(sc, sc); strokes(b, m, add, col, al); var s = cv(a.width / 2, a.height / 2); s.getContext('2d').drawImage(a, 0, 0, s.width, s.height); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'screen'; for (var i = 0; i < rep; i++) g.drawImage(s, 0, 0, c.width, c.height); }
    halo(.06, 4, 26, '160,170,200', .20, 1); halo(.14, 3, 7, '170,180,212', .26, 1); halo(.4, 1.8, 1.8, '196,206,236', .44, 1);
    g.globalCompositeOperation = 'lighter'; g.setTransform(q, 0, 0, q, 0, 0); strokes(g, 1, .30, '232,236,255', .92); strokes(g, .6, 0, '255,255,255', 1);
    /* הראש נעלם בתוך הענן */
    g.globalCompositeOperation = 'destination-in'; var y0 = Math.min.apply(0, defs.map(function (d) { return d[1]; })), G2 = g.createLinearGradient(0, y0, 0, y0 + 62); G2.addColorStop(0, 'rgba(0,0,0,0)'); G2.addColorStop(1, '#000'); g.fillStyle = G2; g.fillRect(0, 0, w, h); return c;
  }
  var EV = [[0, 0], [.04, .3], [.06, 1], [.11, .45], [.15, .18], [.18, .9], [.26, .38], [.38, .14], [.52, 0]];
  function env(t) { for (var i = 1; i < EV.length; i++) if (t <= EV[i][0]) { var a = EV[i - 1], b = EV[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return 0; }
  function bolts(o) {
    var X0 = o.open[0], X1 = o.open[1], xm = (X0 + X1) / 2, hz = o.h - 4, w = o.w, V = [
      { d: [[xm + 12, 34, xm - 16, hz, 2.0]], x: xm, y: 92, s: 1127 },
      { d: [[w * .36, 26, X0 + 16, hz, 1.9], [X1 + 6, 66, X1 - 18, hz, .9, 1]], x: w * .52, y: 76, s: 3391 },
      { d: [[X1 - 20, 48, X1 - 44, hz, 2.0], [xm - 12, 116, X0 - 4, hz, .95, 1]], x: X1 - 30, y: 100, s: 733 },
      { d: [[w * .20, 24, w * .045, hz, 1.9], [xm + 24, 92, xm + 34, hz, .95, 1]], x: w * .16, y: 80, s: 5519 }], S = [], ev = [], rn = rng(19), t = .6, n = 0;
    while (t < 3600) { ev.push([t, n % 4, 1]); t += n ? 7 + rn() * 5 : 6.9; n++; } /* כל 7 עד 12 שניות */
    var gc = cv(o.w / 2, o.h / 2), gg = gc.getContext('2d'), li = 0;
    function glow(g, x, y, rx, ry, a, bright) { /* הענן של הסרטון עצמו מואר מבפנים, רק סביב הברק */
      var v = CUR && CUR.v, src = v && v.readyState > 1 && v.videoWidth ? v : CUR && CUR.po; if (!src) return; var sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight; if (!sw) return; var k = Math.max(o.w / sw, o.h / sh), dw = sw * k / 2, dh = sh * k / 2, dx = (o.w / 2 - dw) / 2;
      gg.globalCompositeOperation = 'source-over'; gg.globalAlpha = 1; gg.clearRect(0, 0, gc.width, gc.height); try { gg.drawImage(src, dx, 0, dw, dh); } catch (e) { return; } gg.globalCompositeOperation = 'lighter'; for (var i = 0; i < bright; i++) gg.drawImage(gc, 0, 0); gg.fillStyle = 'rgba(62,66,80,.30)'; gg.fillRect(0, 0, gc.width, gc.height); gg.globalCompositeOperation = 'color'; gg.fillStyle = 'rgb(178,186,204)'; gg.fillRect(0, 0, gc.width, gc.height); /* גוון אחיד, בלי כתמי צבע מהדחיסה */
      gg.globalCompositeOperation = 'destination-in'; gg.save(); gg.translate(x / 2, y / 2); gg.scale(rx / 2, ry / 2); var r = gg.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.35, 'rgba(0,0,0,.72)'); r.addColorStop(.7, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = r; gg.fillRect(-9, -9, 18, 18); gg.restore(); g.globalAlpha = Math.min(1, a); g.drawImage(gc, 0, 0, o.w, o.h); g.globalAlpha = 1;
    }
    function spr(i) { return S[i] || (S[i] = boltSprite(o, V[i].d, V[i].s)); }
    return function (g, t) {
      while (li < ev.length - 1 && ev[li + 1][0] <= t) li++; if (ev[li][0] > t) li = 0; while (li < ev.length - 1 && ev[li + 1][0] <= t) li++;
      var hit = 0, lit = 0, mask = '';
      for (var j = Math.max(0, li - 1); j <= li; j++) { var e = ev[j], a = t - e[0]; if (a < 0 || a > .9) continue;
        var v = V[e[1]], k = env(a); if (k <= 0) continue; hit = 1; glow(g, v.x, v.y, 190, 140, k * .80, 2); var c = spr(e[1]);
        g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, k * 1.15); var grow = Math.min(1, a / .06); g.drawImage(c, 0, 0, c.width, c.height * grow, 0, 0, o.w, o.h * grow); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; lit = k * .92; mask = 'radial-gradient(44% 62% at ' + ((v.x - o.bx) / o.bw * 100).toFixed(0) + '% 34%,#000 12%,rgba(0,0,0,.45) 52%,transparent 100%)'; }
      var L = CUR && CUR.lit; if (L) { if (lit && L._m !== mask) L.style.webkitMaskImage = L.style.maskImage = L._m = mask; var op = lit.toFixed(2); if (L._o !== op) L.style.opacity = L._o = op; }
      if (!hit && S.length < 4 && !MAN) { for (var q = 0; q < 4; q++) if (!S[q]) { spr(q); break; } }
      return !!hit;
    };
  }
  /* ---- לילה: ירח מצילום של NASA, במופע ובהטיה האמיתיים (yhsky2 moonAt), עננים דקים שעוברים לפניו ונדלקים סביבו ---- */
  function moonImg(src, px, m) {
    var c = cv(px, px), g = c.getContext('2d'); g.translate(px / 2, px / 2); g.rotate(-m.pa); g.drawImage(src, -px / 2, -px / 2, px, px); g.setTransform(1, 0, 0, 1, 0, 0);
    var I = g.getImageData(0, 0, px, px), d = I.data, r = px / 2 - .5, cs = Math.cos(m.limb), sn = Math.sin(m.limb), k = 2 * m.lit - 1, sx = Math.sqrt(Math.max(0, 1 - k * k));
    for (var y = 0; y < px; y++) for (var x = 0; x < px; x++) { var u = (x + .5 - px / 2) / r, v = (y + .5 - px / 2) / r, q = u * u + v * v, o = (y * px + x) * 4; if (q > 1.02) continue; var z = Math.sqrt(Math.max(0, 1 - q)), L = -(u * sn + v * cs) * sx + z * k, tx = d[o] / 255 - .72, day = ss(-.22, .62, L + tx * .05), li = Math.pow(day, .75) * (.93 + .07 * z);
      var li2 = Math.min(1, li * 1.5), g2 = li / Math.max(.001, li2); var fl = 70; d[o] = (fl + d[o] * .82) * g2; d[o + 1] = (fl + d[o + 1] * .82) * g2; d[o + 2] = (fl - 4 + d[o + 2] * .82) * g2; var es = (1 - li2) * .30 * (.6 + .4 * z); d[o] += (120 - d[o]) * es; d[o + 1] += (138 - d[o + 1]) * es; d[o + 2] += (178 - d[o + 2]) * es; d[o + 3] *= li2 + (1 - li2) * .10; } /* הצד החשוך כמעט שקוף, עם אור-ארץ חלש, כדי שרואים כדור שלם */
    g.putImageData(I, 0, 0); return c;
  }
  function night(o, S, I) {
    var w = o.w, h = o.h, rn = rng(63), T = [], i, m = S2.moonAt(o.ms(), o.loc().lat, o.loc().lon), up = m.alt > 1.5 && m.lit > .03, D0 = Math.max(26, Math.min(40, w * .072)), B = o.band(w, h), x0 = B.x0 + D0 * 1.7, x1 = Math.max(x0 + 8, B.x1 - D0 * .9), y0 = B.y0 + D0 * .6, y1 = Math.max(y0 + 6, B.y1 - D0 * 1.2);
    var X = x0 + (x1 - x0) * (.5 + Math.max(-1, Math.min(1, m.ha / 90)) * .5), Y = y1 - (y1 - y0) * Math.sin(Math.max(0, Math.min(1, m.alt / 70)) * Math.PI / 2), mo = null, wm = 1 - ss(3, 16, m.alt), fast = o.wind > 1 ? 1.9 : 1;
    for (i = 0; i < 60; i++) T.push({ x: rn() * w, y: Math.pow(rn(), 1.1) * h * .66, a: .35 + .6 * Math.pow(rn(), 1.6), f: .4 + rn() * 1.1, p: rn() * R2, c: rn() < .2 ? '255,214,178' : rn() < .6 ? '196,214,255' : '246,248,255' });
    if (up) { (function () { var sd = m.wax ? -1 : 1, tl = Math.max(-.26, Math.min(.26, Math.sin(m.pa) * .4)); mo = moonImg(I[1], Math.round(D0 * o.q * 2), { lit: m.lit, limb: sd * Math.PI / 2 + tl, pa: tl }); })(); }
    var GS = 130, gc = cv(GS, GS), gg = gc.getContext('2d'), C = [{ i: I[2], v: 3 * fast, y: -6, h: h * .50, a: 1 }, { i: I[3], v: 4.1 * fast, y: h * .27, h: h * .46, a: .92 }];
    function clouds(g, t, dx, dy) { C.forEach(function (c, n) { var cw = c.h * c.i.naturalWidth / c.i.naturalHeight, x = -((t * c.v + n * 210 + 90) % cw); g.globalAlpha = c.a; for (; x < w + (dx ? 400 : 0); x += cw) if (x + cw > 0) g.drawImage(c.i, x - dx, c.y - dy, cw + .5, c.h); }); g.globalAlpha = 1; }
    o.moon = up ? { x: X, y: Y, d: D0, lit: m.lit } : null;
    return function (g, t) {
      T.forEach(function (s) { var a = s.a * (.55 + .45 * Math.sin(t * s.f + s.p)); if (up && Math.hypot(s.x - X, s.y - Y) < D0 * .9) return; g.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')'; g.beginPath(); g.arc(s.x, s.y, .36 + .34 * s.a, 0, R2); g.fill(); }); /* נקודות חדות וקטנות, נצנוץ עדין */
      if (mo) { var hl = g.createRadialGradient(X, Y, D0 * .46, X, Y, D0 * 1.5); hl.addColorStop(0, 'rgba(226,232,246,' + (.20 * m.lit).toFixed(3) + ')'); hl.addColorStop(.3, 'rgba(200,212,240,' + (.06 * m.lit).toFixed(3) + ')'); hl.addColorStop(1, 'rgba(190,204,236,0)'); g.fillStyle = hl; g.fillRect(X - D0 * 2, Y - D0 * 2, D0 * 4, D0 * 4); g.drawImage(mo, X - D0 / 2, Y - D0 / 2, D0, D0); if (wm > .02) { g.globalAlpha = wm * .5; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgb(255,170,96)'; g.beginPath(); g.arc(X, Y, D0 / 2, 0, R2); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
      clouds(g, t, 0, 0);
      if (mo) { /* הענן נדלק סביב הירח: שוליים כסופים */
        gg.globalCompositeOperation = 'source-over'; gg.clearRect(0, 0, GS, GS); clouds(gg, t, X - GS / 2, Y - GS / 2); gg.globalCompositeOperation = 'source-in'; var r = gg.createRadialGradient(GS / 2, GS / 2, D0 * .2, GS / 2, GS / 2, GS / 2); r.addColorStop(0, 'rgba(240,240,236,.42)'); r.addColorStop(.25, 'rgba(214,222,240,.20)'); r.addColorStop(.6, 'rgba(190,204,236,.06)'); r.addColorStop(1, 'rgba(170,190,240,0)'); gg.fillStyle = r; gg.fillRect(0, 0, GS, GS);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + .65 * m.lit; g.drawImage(gc, X - GS / 2, Y - GS / 2, GS, GS); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      return true;
    };
  }
  /* ---- שלג: שלושה עומקים, כל פתית נופל ומתנדנד אחרת ---- */
  function snow(o) {
    var w = o.w, h = o.h, rn = rng(29), F = [], q = o.q, SP = [0, 1, 2, 3].map(function (n) { var s = 40, c = cv(s, s), g = c.getContext('2d'), G2 = g.createRadialGradient(20, 20, 0, 20, 20, 20); if (n < 3) { G2.addColorStop(0, 'rgba(255,255,255,1)'); G2.addColorStop([.45, .35, .30][n], 'rgba(255,255,255,.92)'); G2.addColorStop(1, 'rgba(240,246,255,0)'); g.fillStyle = G2; g.fillRect(0, 0, s, s); } else { var r2 = rng(7); for (var i = 0; i < 7; i++) { var a = r2() * R2, d = r2() * 7, gx = 20 + Math.cos(a) * d, gy = 20 + Math.sin(a) * d, z = g.createRadialGradient(gx, gy, 0, gx, gy, 11); z.addColorStop(0, 'rgba(255,255,255,.62)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(0, 0, s, s); } } return c; });
    [[340, .5, .9, 15, .78, 4], [130, 1.0, 1.6, 27, .92, 8], [14, 2.0, 3.4, 44, .60, 13]].forEach(function (L, z) { for (var i = 0; i < L[0] * Math.max(.6, w * h / 200000); i++) F.push({ x: rn() * (w + 60), y: rn() * (h + 30), r: L[1] + (L[2] - L[1]) * rn(), v: L[3] * (.78 + .5 * rn()), a: L[4] * (.6 + .4 * rn()), k: L[5] * (.5 + rn()), f: .35 + .6 * rn(), p: rn() * R2, d: (z + 1) * 1.6, s: z === 2 ? 2 + (i % 2) : z === 1 && i % 2 ? 3 : 0 }); });
    return function (g, t) { F.forEach(function (f) { var y = (f.y + t * f.v) % (h + 30) - 15, x = (f.x + t * f.d + f.k * Math.sin(t * f.f + f.p) + f.k * .35 * Math.sin(t * f.f * 2.3 + f.p * 2) + 600) % (w + 60) - 30, r = f.r * 1.55; g.globalAlpha = f.a; g.drawImage(SP[f.s], x - r, y - r, r * 2, r * 2); }); g.globalAlpha = 1; return true; };
  }
  /* ---- רוח: עלים שמתהפכים ונישאים בגובה העצים והכביש ---- */
  function leaves(o) {
    var w = o.w, h = o.h, rn = rng(53), F = [], C = ['148,104,44', '176,130,58', '108,112,52', '132,84,40', '196,158,82'], base = o.road; for (var i = 0; i < 32; i++) F.push({ x: rn() * (w + 160), y: base - 14 - Math.pow(rn(), 1.7) * 230, s: i % 6 ? 3 + rn() * 3 : 7 + rn() * 2.5, v: (i % 6 ? 105 : 170) + rn() * 95, f: 1.0 + rn() * 1.7, p: rn() * R2, a: 7 + rn() * 17, c: C[i % 5], r: (rn() < .5 ? -1 : 1) * (2.2 + rn() * 4) });
    return function (g, t) { var gu = .82 + .30 * Math.sin(t * .9) + .16 * Math.sin(t * 2.3 + 1); F.forEach(function (f) { var tt = t + .33 * (Math.sin(t * .9 + 1.2)), x = (f.x + tt * f.v) % (w + 160) - 60, y = f.y + f.a * Math.sin(t * f.f + f.p) + f.a * .4 * Math.sin(t * f.f * 2.1 + f.p) - 12 * gu; if (x < -12 || x > w + 12) return; var fl = Math.cos(t * f.r * 1.7 + f.p); g.save(); g.translate(x, y); g.rotate(t * f.r + f.p); g.scale(1, .22 + .78 * Math.abs(fl)); g.fillStyle = 'rgba(' + f.c + ',.95)'; g.beginPath(); g.moveTo(-f.s, 0); g.quadraticCurveTo(-f.s * .1, -f.s * .72, f.s, 0); g.quadraticCurveTo(-f.s * .1, f.s * .72, -f.s, 0); g.fill(); g.strokeStyle = fl > 0 ? 'rgba(255,226,160,.5)' : 'rgba(40,28,12,.45)'; g.lineWidth = .45; g.beginPath(); g.moveTo(-f.s * 1.35, 0); g.lineTo(f.s * .8, 0); g.stroke(); g.restore(); }); return true; };
  }

  /* ---- גשם: שלושה עומקים של טיפות מצוירות מראש, כל אחת באורך ובבהירות אחרים; זזים ב-CSS בלבד. טיפות שנשברות על הכביש ---- */
  function rain(sc, bf, lv, o, dark) {
    var e = el('div', 's5-r', sc, bf), u = el('u', '', e), an = lv > 1 ? 13 : 5; (lv > 1 ? [[230, 420, 620, 14, .6, .36, .96], [330, 560, 230, 30, .85, .38, .86], [430, 720, 34, 58, 1.5, .22, .73]] : [[230, 420, 440, 11, .55, .36, .92], [330, 560, 160, 22, .8, .40, .84], [430, 720, 16, 40, 1.4, .18, .72]]).forEach(function (t, n) {
      var q = n > 1 ? 1 : 2, c = cv(t[0] * q, t[1] * q), g = c.getContext('2d'), R = rng(11 + n * 29); g.scale(q, q); g.lineCap = 'round';
      for (var i = 0; i < t[2]; i++) { var x = R() * t[0], y = R() * t[1], l = t[3] * (.45 + 1.1 * R()), a = t[5] * (.18 + R() * R() * 1.5) * (dark ? .85 : 1), lw = t[4] * (.6 + R() * .8); for (var d = 0; d < 2; d++) { var y0 = y - d * t[1], G2 = g.createLinearGradient(0, y0, 0, y0 + l); G2.addColorStop(0, 'rgba(206,218,234,0)'); G2.addColorStop(.75, 'rgba(218,228,242,' + a.toFixed(3) + ')'); G2.addColorStop(1, 'rgba(236,242,250,' + (a * .35).toFixed(3) + ')'); g.strokeStyle = G2; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + l); g.stroke(); } }
      var i2 = el('i', '', u), b = el('b', '', i2); b.style.cssText = 'background:url(' + c.toDataURL() + ') 0 0/' + t[0] + 'px ' + t[1] + 'px;top:-' + t[1] + 'px;--h:' + t[1] + 'px;--d:' + t[6] + 's'; i2.style.transform = 'rotate(' + (an + n * 1.2) + 'deg)';
    });
    var w2 = el('div', 's5-w', e), rt = o.rt; w2.style.cssText = 'top:' + rt[0] + 'px;height:' + rt[1] + 'px;background:url(' + S2._t.splash(260, 46, 5).toDataURL() + ') 0 0/260px 100%;opacity:' + (lv > 1 ? 1 : .8); void e.offsetWidth; e.classList.add('on'); return e;
  }

  /* ================= מצב → מסך ================= */
  function play(v) { if (!v || !VIS || MAN) return; try { var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function urls(n, SC) { var S = ST[n], own = SC.s5 || (SC.day === 'yh-hero-day.webp' ? 'hero/katamon5/' : ''); return { S: S, po: S.v ? 'sky/5/' + S.v + '.jpg' : 'sky/5/night.jpg', v: S.v ? 'sky/5/' + S.v + '.mp4' : '', b: own ? own + (S.b || n) + '.webp' : S.e ? SC.eve || SC.day : SC.day, own: own }; }
  function pre(n, SC) { var u = urls(n, SC); img(u.po).catch(function () { }); img(u.b).catch(function () { }); }
  function frame(o) { /* {h, box, sc, scn, sky, still, off, ms, loc, band, s: מזג האוויר והשמש, wait} */
    var k = S2.kind(o.s), n = pick(k, o.s), S = ST[n], w = Math.round(o.h.getBoundingClientRect().width || 390), key = n + '|' + w + '|' + Math.round(o.sky) + '|' + (o.still ? 1 : 0) + '|' + (n === 'night' ? Math.floor(o.ms() / 6e5) + '|' + wind(o.s) : ''); HT.classList.add('yhsky5'); W.__s5 = n;
    var dim = S.v && !/n$/.test(n) ? ss(-1, -6, o.s.el) * .5 : 0; if (CUR) CUR.dim = dim; if (CUR && CUR.dm) CUR.dm.style.opacity = dim;
    vis(); if (CUR && CUR.key === key) return; var u = urls(n, o.scn), old = CUR, me = CUR = { key: key, n: n, S: S, dim: dim }, bx = o.sc.querySelector('.yhscb'); if (!old) { o.box.style.background = S.bg; T0 = performance.now(); }
    HT.style.setProperty('--s5h', Math.round(o.sky + 6) + 'px'); HT.style.setProperty('--s2b', 'none'); HT.style.setProperty('--s2k', 'none');
    var need = [img(u.po), img(u.b)]; if (n === 'night') need.push(img('sky/5/moon.webp'), img('sky/5/nc1.webp'), img('sky/5/nc2.webp')); if (S.c === 'bolts' && u.own) img(u.own + 'lit.webp').catch(function () { });
    Promise.all(need).then(function (I) { if (CUR === me) show(o, me, old, u, I, w, bx); }, function () { if (CUR !== me) return; CUR = old; setTimeout(function () { if (W.yhSkyGo) W.yhSkyGo(); }, 4000); }); /* אין קליטה: נשאר מה שהיה, ומנסים שוב */
  }
  function show(o, me, old, u, I, w, bx) {
    var S = me.S, box = o.box, first = !old, l = me.el = el('div', 's5-l', box, box.querySelector('.s5-c')); me.po = I[0]; l.style.backgroundImage = 'url(' + abs(u.po) + ')';
    try { var pc = cv(1, 1), pg = pc.getContext('2d'); pg.drawImage(I[0], 0, I[0].naturalHeight * .985, I[0].naturalWidth, I[0].naturalHeight * .015, 0, 0, 1, 1); var pd = pg.getImageData(0, 0, 1, 1).data; box.style.backgroundColor = 'rgb(' + pd[0] + ',' + pd[1] + ',' + pd[2] + ')'; } catch (e) { } /* מתחת לאופק: צבע האופק של אותם שמיים */
    me.dm = el('div', '', l); me.dm.style.cssText = 'position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(6,10,34,.95),rgba(16,14,44,.75));opacity:' + me.dim;
    var tp = me.tp = el('div', 's5-t', box), c = S.top; tp.style.background = 'linear-gradient(' + [[1, 0], [1, 60], [.84, 70], [.42, 85], [.12, 95], [0, 100]].map(function (q) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (c[3] * q[0]).toFixed(3) + ') ' + q[1] + '%'; }).join(',') + ')'; /* בגוון השמיים ולא בשחור, חזק מאחורי הכיתוב ונחלש לצד השני */
    var b = me.b = I[1].cloneNode(); b.className = 's5-b'; b.alt = ''; b.style.filter = u.own ? NL[me.n] || '' : S.f; bx.insertBefore(b, bx.firstChild && bx.querySelector('.yhtr') || null);
    if (S.c === 'bolts') { me.lit = el('img', 's5-i', bx); me.lit.alt = ''; me.lit.src = u.own ? u.own + 'lit.webp' : u.b; if (!u.own) me.lit.style.filter = 'brightness(1.5) saturate(.6)'; }
    [].forEach.call(bx.querySelectorAll('.yhtr'), function (t, i) { if (!u.own) { t.style.visibility = 'hidden'; return; } var W1 = parseFloat(t.style.width), H1 = parseFloat(t.style.height), L1 = parseFloat(t.style.left), T1 = parseFloat(t.style.top), m = 'url(trees/t' + i + '.webp)'; t.style.filter = NL[me.n] || ''; t.style.visibility = ''; t.style.backgroundImage = 'url(' + abs(u.b) + ')'; t.style.backgroundSize = 1e4 / W1 + '% ' + 1e4 / H1 + '%'; t.style.backgroundPosition = L1 / (100 - W1) * 100 + '% ' + T1 / (100 - H1) * 100 + '%'; t.style.webkitMaskImage = t.style.maskImage = m; });
    var sw = Math.max(S.sw || 0, wind(o.s)); HT.classList.toggle('s2w1', sw === 1); HT.classList.toggle('s2w2', sw > 1);
    if (u.v && !o.still) { var v = me.v = D.createElement('video'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disableRemotePlayback = true; v.playbackRate = v.defaultPlaybackRate = S.c === 'bolts' ? 1.2 : 1.35; /* יהב 28.12: העננים זזים טיפה יותר מהר */ var on = function () { v.classList.add('on'); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); else v.addEventListener('timeupdate', on, { once: true }); v.src = u.v; l.insertBefore(v, me.dm); play(v); }
    if (first) [l, tp, b].forEach(function (e) { e.style.transition = 'none'; }); void l.offsetWidth; [l, tp, b].forEach(function (e) { e.classList.add('on'); }); if (first) setTimeout(function () { [l, tp, b].forEach(function (e) { e.style.transition = ''; }); }, 60);
    /* קנבס יחיד */
    var r = o.sc.getBoundingClientRect(), br = bx.getBoundingClientRect(), hr = o.h.getBoundingClientRect(), SC = o.scn, k = Math.max(r.width / SC.w, r.height / SC.h), bw = SC.w * k, bh = SC.h * k, tx = (r.width - bw) / 2, ty = r.top - hr.top, front = S.c === 'snow' || S.c === 'leaves', old2 = G;
    var g0 = { w: w, h: Math.round(front ? hr.height : o.sky + 4), q: Math.min(2, W.devicePixelRatio || 1), bx: tx, bw: bw, open: [tx + SC.open[0] * bw, Math.min(w, tx + SC.open[1] * bw)], road: ty + SC.road[0] * bh, rt: [Math.round(ty + SC.road[0] * bh), Math.round((SC.road[1] - SC.road[0]) * bh)], ms: o.ms, loc: o.loc, band: o.band, wind: sw };
    if (old2) { old2.c.style.transition = 'opacity .8s'; old2.c.style.opacity = 0; setTimeout(function () { old2.c.remove(); }, 850); } G = null;
    if (S.c && !(o.still && S.c === 'bolts')) { var cc = el('canvas', 's5-c', front ? o.h : box, front ? o.sc.nextSibling : S.c === 'bolts' ? null : tp); /* הברק מעל ההכהיה של הכיתוב, שלא יאפיר */ if (front) cc.style.zIndex = 5; cc.width = g0.w * g0.q; cc.height = g0.h * g0.q; cc.style.width = g0.w + 'px'; cc.style.height = g0.h + 'px'; G = { c: cc, g: cc.getContext('2d'), o: g0, still: o.still, dirty: 1, fps: S.c === 'night' ? 24 : 30, f: S.c === 'night' ? night(g0, S, [I[0], I[2], I[3], I[4]]) : S.c === 'bolts' ? bolts(g0) : S.c === 'snow' ? snow(g0) : S.c === 'leaves' ? leaves(g0) : leaves(g0) }; }
    me.rain = S.r ? rain(o.h, o.sc.nextSibling, S.r === 1 && /pour/.test(S2.kind(o.s)) ? 1.5 : S.r, g0, /n$/.test(me.n)) : null; if (!first) T0 = performance.now();
    if (old && old.el) setTimeout(function () { if (old.v) { old.v.pause(); old.v.removeAttribute('src'); try { old.v.load(); } catch (e) { } } [old.el, old.tp, old.b, old.lit, old.rain].forEach(function (e) { if (e) e.remove(); }); }, 1700); if (old && old.rain) old.rain.classList.remove('on');
    vis(); if (G && G.still) draw(6.5); else kick(); if (W.__s5cb) W.__s5cb(me.n);
  }
  function draw(t) { if (!G) return; var g = G.g, q = G.o.q; if (G.dirty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, G.c.width, G.c.height); } g.setTransform(q, 0, 0, q, 0, 0); G.dirty = G.f(g, t); }
  function loop(ts) { RAF = 0; if (MAN || !VIS || !G || G.still) return; RAF = requestAnimationFrame(loop); if (ts - last < 1000 / G.fps - 4) return; var t0 = performance.now(); last = ts; draw((ts - T0) / 1000); var d = performance.now() - t0; ms.push(d); if (ms.length > 240) ms.shift(); }
  var ms = []; function kick() { if (!RAF && !MAN && VIS && G && !G.still) RAF = requestAnimationFrame(loop); }
  /* נעצר כשלא רואים: אפליקציה ברקע, מסך אחר, או שהכותרת נגללה */
  var SCR = true, IO = null, HID = 0, SHO = null; function vis() { var h = D.getElementById('luxh'); if (h && !IO && W.IntersectionObserver) { IO = new IntersectionObserver(function (e) { SCR = e[e.length - 1].isIntersecting; vis(); }, { threshold: .02 }); IO.observe(h); } if (!SHO && (SHO = D.getElementById('sh'))) new MutationObserver(vis).observe(SHO, { attributes: true, attributeFilter: ['style'] }); /* 1141: חלון פתוח מכסה ומטשטש את הרקע: השמיים והעצים נחים עד שנסגר */ var op = !!SHO && SHO.style.display === 'flex'; if (op !== HT.classList.contains('s5sh')) HT.classList.toggle('s5sh', op); var v = !op && !D.hidden && SCR && !(HT.classList.contains('lux') && !HT.classList.contains('lux-home')); if (v === VIS) { if (v && CUR && CUR.v && CUR.v.paused) play(CUR.v); return; } VIS = v; HT.classList.toggle('s5pz', !v); if (v) { if (HID) T0 += performance.now() - HID; if (CUR) play(CUR.v); kick(); } else { HID = performance.now(); if (CUR && CUR.v) CUR.v.pause(); } }
  D.addEventListener('visibilitychange', vis); W.addEventListener('pageshow', vis); D.addEventListener('touchend', function () { if (CUR && CUR.v && CUR.v.paused) play(CUR.v); }, { passive: true }); new MutationObserver(vis).observe(HT, { attributes: true, attributeFilter: ['class'] });
  W.yhSky5 = { frame: frame, pick: pick, pre: pre, ST: ST, at: function (t) { MAN = true; draw(t); }, auto: function () { MAN = false; T0 = performance.now(); kick(); }, info: function () { return { n: CUR && CUR.n, vis: VIS, raf: !!RAF, ms: ms.slice(), moon: G && G.o.moon }; } };
})();
