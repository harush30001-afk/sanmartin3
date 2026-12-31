/* YH · שמיים 2 (1133, יהב 18.12 "ברור שמחזירים את הירח והכוכבים… רציתי שתשדרג") — כבוי כברירת מחדל, נטען רק כשהמתג דולק (yhskin.js SKY2).
   ירח: מופע, צד מואר, זריחה ושקיעה אמיתיים לפי התאריך ומיקום הפרויקט. כוכבים: מעט ועמומים (עיר), פחות בירח מלא ובעננים.
   עננים בלילה: העננים האמיתיים של צילומי היום (sky/p) בגוון לילה — בלי קובץ חדש. שקיעה וזריחה: גוון שמתחלף לאט לפי גובה השמש, גם על הבניינים.
   גשם: שלוש שכבות מוכנות מראש שזזות ב-transform. אין לולאת JS, אין הבזקים. הכל מתחת לטקסט ולכפתורים. */
(function () {
  'use strict';
  var D = document, W = window, HT = D.documentElement, R = Math.PI / 180;
  var P = 'html.yhs:not(#y1):not(#y2):not(#y3):not(#y4):not(#y5):not(#y6).yhsky2 ', TX = 2048;
  var css = D.createElement('style'); css.textContent =
    P + '#luxh .s2c{position:absolute;left:0;top:0;will-change:transform;animation:s2dr var(--d,420s) ease-in-out infinite alternate}' +
    '@keyframes s2dr{to{transform:translate3d(var(--dx,-40%),0,0)}}' +
    P + '#luxh .s2tw{position:absolute;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:radial-gradient(circle,#f4f6ff 0,rgba(214,224,255,.35) 45%,rgba(214,224,255,0) 70%);animation:s2tw 6s ease-in-out infinite alternate}' +
    '@keyframes s2tw{from{opacity:.75}to{opacity:.3}}' +
    /* שכבות צבע: שתיים שמתחלפות ברכות (0 → 1), בלי לצבוע מחדש בכל פריים */
    P + '.s2a{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity 4s linear}' + P + '.s2a.on{opacity:1}' +
    P + '#luxh .s2top{position:absolute;z-index:4;left:0;right:0;top:0;height:230px;pointer-events:none}' +
    /* הבניינים: תאורה + צל עננים, רק על התמונה עצמה (מסכה = אותה תמונה) */
    P + '.yhscn .yhscb{filter:var(--s2b,none)!important}' + P + '.yhscn .yhscb{background-image:var(--s2k,none)!important;transition:filter 1.5s ease,background-image 2s linear}' +
    P + '#luxh .s2L,' + P + '#luxh .s2q{position:absolute;inset:0;overflow:hidden}' + P + '#luxh .s2q{transition:opacity 2s ease}' + P + '#luxh .s2q>div:not(.yhnsk),' + P + '#luxh .s2q>video{position:absolute;left:0;top:0;width:100%;height:var(--h);object-fit:cover;object-position:var(--x) 0;background:var(--p) var(--x) 0/auto var(--h) no-repeat;transform:var(--t,none)}' + P + '#luxh .s2q>video{background:none;opacity:0;transition:opacity .8s ease}' + P + '#luxh .s2q>video.on{opacity:1}' +
    P + '.s2m{position:absolute;inset:0;overflow:hidden;pointer-events:none;-webkit-mask:var(--s2k) 0 0/100% 100% no-repeat;mask:var(--s2k) 0 0/100% 100% no-repeat}' +
    P + '.s2sh{position:absolute;left:-160%;top:-10%;width:260%;height:120%;opacity:var(--s2s,0);transition:opacity 3s;background:radial-gradient(38% 46% at 16% 38%,rgba(16,24,44,.9),rgba(16,24,44,.55) 45%,rgba(16,24,44,0) 100%),radial-gradient(22% 60% at 47% 62%,rgba(16,24,44,.75),rgba(16,24,44,.4) 50%,rgba(16,24,44,0) 100%),radial-gradient(26% 40% at 80% 34%,rgba(16,24,44,.85),rgba(16,24,44,.45) 50%,rgba(16,24,44,0) 100%);will-change:transform;animation:s2sh var(--s2sd,90s) linear infinite}' +
    P.trim() + '.s2ns .s2sh{display:none}' + '@keyframes s2sh{from{transform:translate3d(-38%,0,0)}to{transform:translate3d(62%,0,0)}}' +
    /* עצים לפי הרוח */
    P + '.yhscn .yhtr{animation-name:s2t0!important;animation-duration:5.6s!important}' + P.trim() + '.s2w1 .yhscn .yhtr{animation-name:s2t1!important;animation-duration:3.8s!important}' + P.trim() + '.s2w2 .yhscn .yhtr{animation-name:s2t2!important;animation-duration:2.1s!important}' +
    '@keyframes s2t0{0%,100%{transform:rotate(-.35deg)}50%{transform:rotate(.45deg) skewX(-.3deg)}}' +
    '@keyframes s2t1{0%,100%{transform:rotate(-.4deg) skewX(.3deg)}50%{transform:rotate(1.7deg) skewX(-1deg)}}' +
    '@keyframes s2t2{0%,100%{transform:rotate(.8deg) skewX(-.8deg)}22%{transform:rotate(3.6deg) skewX(-3deg)}41%{transform:rotate(2deg) skewX(-1.4deg)}66%{transform:rotate(4.2deg) skewX(-3.6deg)}83%{transform:rotate(1.6deg) skewX(-1deg)}}' +
    /* משקעים */
    P + '.yhrain{display:none!important}' +
    P + '.s2r{position:absolute;inset:0;z-index:5;overflow:hidden;opacity:0;visibility:hidden;transition:opacity 1.5s,visibility 0s 1.5s;pointer-events:none}' + P + '.s2r.on{opacity:1;visibility:visible;transition:opacity 1.5s}' +
    P + '.s2r i{position:absolute;left:-16%;right:-16%;top:-7%;height:calc(114% + 400px);transform-origin:50% 50%;display:block}' + P + '.s2r i b{position:absolute;inset:0;will-change:transform;animation:s2rn var(--d) linear infinite}' +
    P + '.s2r u{position:absolute;inset:0;animation:s2sw 4.6s ease-in-out infinite alternate}' + '@keyframes s2sw{from{transform:translate3d(-9px,0,0)}to{transform:translate3d(11px,0,0)}}' +
    '@keyframes s2rn{from{transform:translate3d(0,-400px,0)}to{transform:none}}' +
    P + '.s2sp{position:absolute;left:0;right:0;opacity:.8;animation:s2sp .44s steps(1) infinite}' + '@keyframes s2sp{0%{background-position:0 0}25%{background-position:-97px 0}50%{background-position:-211px 0}75%{background-position:-158px 0}}' +
    /* אבק ליד הכביש, ציפורים, ברק */
    P + '.s2d{position:absolute;left:0;right:0;overflow:hidden;opacity:0;transition:opacity 2.5s;pointer-events:none}' + P + '.s2d.on{opacity:1}' + P + '.s2d b{position:absolute;left:0;top:0;bottom:0;width:calc(200% + 640px);will-change:transform;animation:s2du var(--d) linear infinite}' + '@keyframes s2du{from{transform:translate3d(-640px,0,0)}to{transform:none}}' +
    P + '.s2f{position:absolute;left:0;top:0;width:60px;height:40px;opacity:0;pointer-events:none;z-index:3;will-change:transform;animation:s2fl var(--d,52s) linear infinite var(--w,4s)}' +
    '@keyframes s2fl{0%{opacity:1;transform:translate3d(-70px,var(--y0),0)}30%{transform:translate3d(calc(var(--W)*.52),var(--y1),0)}56%{opacity:1;transform:translate3d(calc(var(--W) + 30px),var(--y2),0)}56.1%,100%{opacity:0;transform:translate3d(calc(var(--W) + 30px),var(--y2),0)}}' +
    P + '.s2f i{position:absolute;width:15px;height:11px;background-size:120px 11px;animation:s2wg var(--d) steps(8) infinite}' + '@keyframes s2wg{to{background-position-x:-120px}}' +
    P + '.s2l{position:absolute;opacity:0;pointer-events:none;animation:s2lt var(--d) linear infinite var(--w)}' + '@keyframes s2lt{0%,1.1%,2.9%,5%,100%{opacity:0}.4%{opacity:.55}1.6%{opacity:.18}2%{opacity:.85}3.4%{opacity:.3}}' +
    'html.yhsky2:not(.lux-home) .s2f,html.yhsky2:not(.lux-home) .s2l{display:none}' +
    '@media (prefers-reduced-motion:reduce){' + P + '#luxh .s2c,' + P + '#luxh .s2tw,' + P + '.s2sh,' + P + '.s2r i b,' + P + '.s2r u,' + P + '.s2sp,' + P + '.s2d b{animation:none!important}' + P + '.s2f,' + P + '.s2l{display:none!important}}';
  (D.head || HT).appendChild(css);

  /* ---- ירח (נוסחאות מקוצרות של Meeus; דיוק כ-1°, מופע לאחוז) ---- */
  function moonAt(ms, lat, lon) {
    var d = ms / 864e5 - 10957.5, e = 23.4397 * R, L = R * (218.316 + 13.176396 * d), M = R * (134.963 + 13.064993 * d), F = R * (93.272 + 13.22935 * d);
    var l = L + R * 6.289 * Math.sin(M), b = R * 5.128 * Math.sin(F), ds = 385001 - 20905 * Math.cos(M);
    function eq(l, b) { return { ra: Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), de: Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) }; }
    var m = eq(l, b), sM = R * (357.5291 + .98560028 * d), s = eq(sM + R * (1.9148 * Math.sin(sM) + .02 * Math.sin(2 * sM) + 102.9372) + Math.PI, 0);
    var lw = -lon * R, ph = lat * R, th = R * (280.16 + 360.9856235 * d) - lw, H = th - m.ra;
    var alt = Math.asin(Math.sin(ph) * Math.sin(m.de) + Math.cos(ph) * Math.cos(m.de) * Math.cos(H)), pa = Math.atan2(Math.sin(H), Math.tan(ph) * Math.cos(m.de) - Math.sin(m.de) * Math.cos(H));
    var phi = Math.acos(Math.sin(s.de) * Math.sin(m.de) + Math.cos(s.de) * Math.cos(m.de) * Math.cos(s.ra - m.ra)), inc = Math.atan2(149598e3 * Math.sin(phi), ds - 149598e3 * Math.cos(phi));
    var an = Math.atan2(Math.cos(s.de) * Math.sin(s.ra - m.ra), Math.sin(s.de) * Math.cos(m.de) - Math.cos(s.de) * Math.sin(m.de) * Math.cos(s.ra - m.ra));
    H = Math.atan2(Math.sin(H), Math.cos(H));
    return { alt: alt / R, ha: H / R, lit: (1 + Math.cos(inc)) / 2, wax: an < 0, limb: an - pa, pa: pa }; /* limb: כיוון הצד המואר ביחס לזניט, נגד כיוון השעון */
  }
  function cvs(w, h) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function rng(sd) { return function () { sd = sd * 16807 % 2147483647; return (sd - 1) / 2147483646; }; }
  function ss(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* דיסק הירח: כל פיקסל לפי זווית השמש על כדור (קו חושך רך), ימות ירחיות במקומן, אור-ארץ חלש בצד החשוך */
  var SEAS = [[-.32, -.42, .30, .8], [.20, -.36, .20, .85], [.36, -.12, .24, .9], [.68, -.30, .11, .9], [.52, .10, .17, .6], [-.62, -.05, .30, .7], [-.55, .22, .22, .55], [-.18, .32, .22, .55], [-.45, .47, .12, .7], [.02, -.72, .28, .28], [.36, .26, .12, .5], [-.10, -.02, .20, .35]];
  function moonImg(px, m) {
    var c = cvs(px, px), g = c.getContext('2d'), I = g.createImageData(px, px), r = px / 2 - 1.5, cs = Math.cos(m.limb), sn = Math.sin(m.limb), k = 2 * m.lit - 1, sz = k, sx = Math.sqrt(Math.max(0, 1 - k * k)), rn = rng(5);
    var ct = Math.cos(-m.pa), st = Math.sin(-m.pa); /* פני הירח מוטים כמו בשמיים */
    for (var y = 0; y < px; y++) for (var x = 0; x < px; x++) {
      var u = (x + .5 - px / 2) / r, v = (y + .5 - px / 2) / r, q = u * u + v * v, a = Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * r + .5)); if (!a) continue;
      var z = Math.sqrt(Math.max(0, 1 - q)), up = -(u * sn + v * cs); /* רכיב לכיוון הצד המואר */
      var L = up * sx + z * sz, day = Math.pow(ss(-.03, .42, L), .75), mu = u * ct - v * st, mv = u * st + v * ct, dk = 0;
var wu = mu + .05 * Math.sin(mv * 9 + 1.3) + .03 * Math.sin(mu * 17 + mv * 11), wv = mv + .05 * Math.sin(mu * 8 + .4) + .03 * Math.sin(mv * 19 - mu * 7); for (var i = 0; i < SEAS.length; i++) { var S = SEAS[i], dx = (wu - S[0]) / S[2], dy = (wv - S[1]) / S[2]; dk += S[3] * Math.exp(-(dx * dx + dy * dy) * 1.15); } dk = 1 - Math.exp(-dk * 1.1);
      var b = (1 - .34 * dk) * (.97 + .03 * rn()) * (.90 + .10 * z), o = (y * px + x) * 4, dn = .045 * (1 - m.lit);
      var lum = day * b + dn;
      I.data[o] = 250 * Math.min(1, lum); I.data[o + 1] = 245 * Math.min(1, lum); I.data[o + 2] = 230 * Math.min(1, lum) + 8 * dn; I.data[o + 3] = 255 * a * Math.min(1, day + dn * 1.6);
    }
    g.putImageData(I, 0, 0); return c;
  }

  /* עננים אמיתיים מצילומי sky/v בגוון לילה: שקיפות מתוך הצילום עצמו */
  var CL = { 1: ['morning-51105', 'cut', .62], 2: ['cloudy-9680', 'lum', .80], 3: ['rain-9624', 'lum', .86], 4: ['storm-9704', 'lum', .86] };
  function clouds(kind, moonLit, cb) {
    var K = CL[kind]; if (!K) return; var im = new Image(); im.onload = function () {
      var w = 400, h = 334, c = cvs(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); var I = g.getImageData(0, 0, w, h), p = I.data, cut = K[1] === 'cut', br = 1 + .28 * moonLit;
      for (var y = 0; y < h; y++) {
        var t = y / h, cr = (80 + 58 * t) * br, cg = (92 + 28 * t) * br, cb2 = (122 - 12 * t) * br, ed = K[2] * (1 - ss(.74, .97, t));
        for (var x = 0; x < w; x++) { var o = (y * w + x) * 4, r = p[o] / 255, gg = p[o + 1] / 255, b = p[o + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sa = (mx - mn) / (mx + 1e-6), l = .3 * r + .59 * gg + .11 * b;
          var a = cut ? (1 - ss(.16, .40, sa)) * ss(.30, .62, l) : .42 + .58 * ss(.1, .75, l), k = .30 + .82 * l;
          p[o] = cr * k; p[o + 1] = cg * k; p[o + 2] = cb2 * k; p[o + 3] = 255 * a * ed; }
      }
      g.putImageData(I, 0, 0); cb(c);
    }; im.src = 'sky/v/' + K[0] + '.jpg';
  }

  /* לילה: שמיים + כוכבים + ירח = תמונה אחת שמצוירת פעם ב-5 דקות; עננים = שכבה אחת שזזה לאט (GPU) */
  function night(box, o) { /* o: {cl, sun:{ms,h}, loc, el, W?} */
    var el = D.createElement('div'), st = { stop: 0 }; el.className = 'yhnsk'; el.style.cssText = 'position:absolute;inset:0;overflow:hidden'; box.appendChild(el);
    var r = box.getBoundingClientRect(), w = Math.max(1, r.width || 390), h = Math.max(1, r.height || 620), q = Math.min(2, W.devicePixelRatio || 1), c = cvs(w * q, h * q); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; el.appendChild(c);
    var g = c.getContext('2d'), m = moonAt(o.ms(), o.loc().lat, o.loc().lon);
    function draw() {
      var L = o.loc(), ms = o.ms(), se = o.el(ms), cl = o.cl; m = moonAt(ms, L.lat, L.lon); if (o.mp != null) { m.lit = o.mp; }
      var tw = ss(-17, -7, se), ov = cl >= 2 ? 1 : 0, gr = g.createLinearGradient(0, 0, 0, c.height); g.setTransform(1, 0, 0, 1, 0, 0);
      function mix(a, b, t) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }
      var N = ov ? [[10, 14, 24], [17, 22, 34], [27, 31, 44], [44, 42, 48]] : [[6, 11, 27], [12, 21, 45], [23, 32, 58], [50, 46, 58]], T = [[18, 28, 64], [36, 50, 96], [82, 80, 122], [176, 116, 92]], tt = tw * (ov ? .35 : .85);
      [0, .28, .55, .82].forEach(function (s, i) { gr.addColorStop(s, mix(N[i], T[i], tt)); }); gr.addColorStop(1, mix(N[3], T[3], tt)); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
      var on = m.alt > 1 && m.lit > .015 && cl < 3, a01 = Math.max(0, Math.min(1, m.alt / 70)), xy = null;
      if (!ov) { /* כוכבים: גודל לפי בהירות, נעלמים לכיוון האופק ולאור הירח */
        var rn = rng(41), n = cl === 1 ? 44 : 78, dim = (1 - .5 * (on ? m.lit * ss(0, 25, m.alt) : 0)) * (1 - .8 * tw);
        for (var i = 0; i < n; i++) { var x = rn() * w, y = Math.pow(rn(), 1.15) * h * .56, mag = Math.pow(rn(), 3.2), al = (.16 + .62 * mag) * dim * (1 - ss(.30, .56, y / h)), rr = .42 + .62 * mag, hue = rn(), col = hue < .2 ? '255,226,198' : hue < .55 ? '206,220,255' : '240,243,255';
          var sg = g.createRadialGradient(x * q, y * q, 0, x * q, y * q, rr * q * 1.7); sg.addColorStop(0, 'rgba(' + col + ',' + al.toFixed(3) + ')'); sg.addColorStop(.42, 'rgba(' + col + ',' + (al * .55).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = sg; g.fillRect((x - 3) * q, (y - 3) * q, 6 * q, 6 * q); }
      }
      if (on) { /* מקום: פס השמיים הפתוח מימין למגדל, מתחת לשורות הכותרת. ימינה/שמאלה לפי הזמן מאז שזרח, גובה לפי הגובה האמיתי */
        var B = o.band(w, h), X = B.x0 + (B.x1 - B.x0) * (.5 + Math.max(-1, Math.min(1, m.ha / 90)) * .5), Y = B.y1 - (B.y1 - B.y0) * Math.sin(a01 * Math.PI / 2), D0 = 23, warm = 1 - ss(2, 14, m.alt); xy = { x: X, y: Y, r: D0 / 2 };
        var hl = W.yhSky3 ? 0 /* שמיים 3: ירח בלי הילה */ : (cl === 2 ? .34 : .20) * m.lit * (.4 + .6 * a01); g.setTransform(q, 0, 0, q, 0, 0);
        /* הירח מסתיר כוכבים שמאחוריו: עיגול בצבע השמיים באותו גובה, לפני ההילה */
        var f = Y / h, z = f < .28 ? 0 : f < .55 ? 1 : 2, S0 = [0, .28, .55, .82], ft = (f - S0[z]) / (S0[z + 1] - S0[z]), A = [0, 1, 2].map(function (i) { var a = N[z][i] + (T[z][i] - N[z][i]) * tt, b = N[z + 1][i] + (T[z + 1][i] - N[z + 1][i]) * tt; return Math.round(a + (b - a) * ft); }); if (cl < 2) { g.fillStyle = 'rgb(' + A.join(',') + ')'; g.beginPath(); g.arc(X, Y, D0 / 2 + 1, 0, 7); g.fill(); }
        [[11, .45], [34, .32], [92, .18]].forEach(function (s) { var G = g.createRadialGradient(X, Y, 0, X, Y, D0 / 2 + s[0]); G.addColorStop(0, 'rgba(214,224,250,' + (hl * s[1] * 2.1).toFixed(3) + ')'); G.addColorStop(.4, 'rgba(206,218,248,' + (hl * s[1] * .8).toFixed(3) + ')'); G.addColorStop(1, 'rgba(200,214,246,0)'); g.fillStyle = G; g.fillRect(X - 110, Y - 110, 220, 220); });
        if (cl < 2) { g.drawImage(moonImg(Math.round(D0 * q), m), X - D0 / 2, Y - D0 / 2, D0, D0); if (warm > .02) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(255,196,140,' + (.6 * warm).toFixed(2) + ')'; g.beginPath(); g.arc(X, Y, D0 / 2 + .5, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; } }
        g.setTransform(1, 0, 0, 1, 0, 0);
      }
      /* גרעיניות של ±2: בלי "מדרגות" בשיפוע הכהה */
      var nz = cvs(128, 128), ng = nz.getContext('2d'), NI = ng.createImageData(128, 128), r2 = rng(9); for (var j = 0; j < NI.data.length; j += 4) { var v = r2() < .5 ? 0 : 255; NI.data[j] = NI.data[j + 1] = NI.data[j + 2] = v; NI.data[j + 3] = Math.floor(r2() * 5); } ng.putImageData(NI, 0, 0); g.fillStyle = g.createPattern(nz, 'repeat'); g.fillRect(0, 0, c.width, c.height);
      st.moon = xy; st.info = m; el.setAttribute('data-moon', xy ? [xy.x, xy.y, xy.r].map(function (v) { return Math.round(v); }).join(',') + '|' + m.lit.toFixed(2) : '');
    }
    draw(); st.iv = setInterval(function () { if (st.stop || !el.isConnected) { clearInterval(st.iv); return; } if (!D.hidden && HT.classList.contains('lux-home')) draw(); }, 5 * 60000);
    if (o.cl === 0) [[.63, .23], [.90, .335], [.55, .30]].forEach(function (s, i) { var t = D.createElement('i'); t.className = 's2tw'; t.style.cssText = 'left:' + s[0] * 100 + '%;top:' + s[1] * 100 + '%;animation-duration:' + (5 + i * 1.7) + 's;animation-delay:-' + i * 2 + 's'; el.appendChild(t); });
    clouds(o.cl, m.alt > 5 ? m.lit : 0, function (cc) { if (st.stop) return; var ch = h * .86, cw = ch * 1.2; cc.className = 's2c'; cc.style.cssText = 'width:' + cw + 'px;height:' + ch + 'px;opacity:0;transition:opacity 1.2s;--dx:' + Math.min(0, w - cw) + 'px;--d:' + (o.cl >= 3 ? 170 : 360) + 's'; el.appendChild(cc); cc.getBoundingClientRect(); cc.style.opacity = 1; });
    return st;
  }

  /* ================= מצב השמיים =================
     s = {el: גובה השמש, am, code, wind, gust, temp, pr, hot: סף החום של הפרויקט} */
  function kind(s) {
    var c = +s.code || 0, p = +s.pr || 0;
    if (c >= 95) return 'storm'; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
    if (c === 65 || c === 67 || c === 82 || (c >= 51 && p >= 2.5)) return 'pour'; if (c === 63 || c === 66 || c === 81 || (c >= 61 && p >= .8)) return 'rain'; if (c >= 51 || p > .1) return 'drizzle';
    if (c === 45 || c === 48) return 'fog'; if (s.temp >= (s.hot || 32) && c < 3) return 'sharav';
    if ((+s.wind >= 32 || +s.gust >= 50) && c < 3) return 'wind'; return c === 3 ? 'cloudy' : c === 2 || (c === 1 && s.el > -4) ? 'partly' : 'clear';
  }
  function windLv(s) { return +s.wind >= 30 || +s.gust >= 45 ? 2 : +s.wind >= 14 || +s.gust >= 26 ? 1 : 0; }
  function rgba(c, a) { return 'rgba(' + c.join(',') + ',' + Math.max(0, a).toFixed(3) + ')'; }
  function lin(d, st) { return { t: 'l', d: d, s: st }; }            /* d: v = מלמעלה למטה, h = מימין לשמאל */
  function rad(x, y, rx, ry, st) { return { t: 'r', x: x, y: y, rx: rx, ry: ry, s: st }; }
  /* סרטוני השמיים: b = כמה מגובה הסרטון הוא שמיים (מתחתיו אופק/הרים/ים, מוסתר מאחורי הבניינים), x = מיקום אופקי, f = היפוך כדי שהאור יבוא מהצד המואר של הבניינים, r = מהירות */
  var CLIP = { 'morning-26112': [.97, 95, 0, .57], 'morning-51105': [.97, 74, 0, .45], 'noon-51102': [.93, 40, 0, .5], 'cloudy-118': [.97, 60, 0, .65], 'cloudy-9680': [.97, 50, 0, .45], 'rain-9624': [.87, 50, 0, .75], 'storm-9704': [.92, 88, 0, .7],
    'sunrise-21143': [.905, 20, 0, .87], 'sunrise-26532': [.845, 40, 0, .45], 'sunset-4119': [.785, 91, 1, .71] };
  /* כל המראה של רגע אחד — נתונים בלבד (אותם נתונים לדפדפן ולבדיקות) */
  function look(s) {
    var k = kind(s), el = s.el, wv = windLv(s), wet = /drizzle|rain|pour|storm/.test(k), grey = wet || /cloudy|fog|snow/.test(k), fair = /clear|partly|wind/.test(k), di = s.day || 0;
    var gold = (1 - ss(2, 11, el)) * ss(-7, -.5, el), blue = 1 - ss(-8, 2, el), day = ss(0, 9, el), noon = ss(20, 32, el), morn = day * (1 - noon), nt = el < -9.4, low = el < 6.5;
    var sky = [], bld = [], veil = [], br = 1, sa = 1, ct = 1, sh = 0, g = grey ? .45 : 1, img = el > 4 && !wet ? 'day' : 'eve';
    var L = wet ? (k === 'storm' ? ['storm-9704'] : ['rain-9624']) : grey ? ['cloudy-9680', 'cloudy-118'] : low ? (s.am ? ['sunrise-21143', 'sunrise-26532'] : ['sunset-4119', 'sunrise-26532']) : k === 'partly' ? (noon > .5 ? ['morning-51105'] : ['noon-51102', 'morning-51105']) : noon > .5 && k === 'clear' ? ['noon-51102'] : ['morning-26112'], clip = L[(di + (low && !s.am ? 1 : 0)) % L.length];
    if (!nt) {
      if (fair) { /* זנית כחול עמוק, אופק חיוור: בבוקר שמנת, בצהריים כמעט לבן. בוקר: אור רך מהצד המואר של הבניינים */
        var hz = noon > .5 ? [232, 241, 250] : [255, 240, 218];
        sky.push(lin('v', [[0, rgba([10, 58, 128], .12 * day)], [.34, rgba([60, 120, 180], 0)], [.56, rgba(hz, .34 * day)], [.78, rgba(hz, (.84 - .06 * noon) * day)], [1, rgba(hz, .86 * day)]]));
        if (morn > .02) sky.push(rad(1.04, .56, .82, .42, [[0, rgba([255, 240, 208], .60 * morn)], [.4, rgba([255, 234, 196], .24 * morn)], [1, rgba([255, 226, 180], 0)]]));
        if (img === 'day') { bld.push(lin('h', [[0, rgba([255, 222, 168], .20 * morn + .03 * noon)], [.5, rgba([255, 236, 206], .05 * morn)], [1, rgba([84, 116, 168], .14 * morn + .05 * noon)]])); veil.push(lin('v', [[.45, rgba(hz, 0)], [.80, rgba(hz, .13 * day)], [.92, rgba(hz, .05 * day)], [1, rgba(hz, 0)]])); }
        sh = k === 'partly' ? .36 * day : 0; /* הצל והפילטר רצים רק כשצריך: ביום רגיל התמונה כבר מוארת נכון */
      } else if (k === 'sharav') {
        sky.push(lin('v', [[0, rgba([190, 172, 138], .50 * day + .08)], [.4, rgba([214, 196, 160], .66 * day)], [.8, rgba([230, 212, 178], .90 * day)]])); sky.push(rad(.80, .40, .52, .28, [[0, rgba([255, 250, 232], .80 * day)], [.16, rgba([255, 243, 214], .50 * day)], [1, rgba([255, 236, 200], 0)]]));
        veil.push(lin('v', [[0, rgba([226, 206, 168], 0)], [.25, rgba([226, 206, 168], .18)], [.72, rgba([226, 206, 168], .36)], [1, rgba([216, 194, 154], .16)]])); br = 1; sa = .84; ct = .95;
      } else if (k === 'fog') {
        sky.push(lin('v', [[0, rgba([186, 195, 204], .62)], [.5, rgba([206, 212, 218], .84)], [.9, rgba([214, 219, 224], .94)]]));
        veil.push(lin('v', [[0, rgba([200, 207, 214], 0)], [.20, rgba([202, 209, 216], .40)], [.45, rgba([206, 212, 218], .54)], [.84, rgba([212, 217, 222], .62)], [1, rgba([200, 206, 212], .30)]])); br = 1; sa = .72; ct = .92;
      } else if (k === 'cloudy') { sky.push(lin('v', [[0, rgba([96, 108, 134], .22)], [.5, rgba([184, 194, 210], .20 * day)], [.8, rgba([224, 230, 238], .62 * day)]])); veil.push(lin('v', [[.4, rgba([206, 214, 224], 0)], [.82, rgba([206, 214, 224], .14 * day)], [1, rgba([206, 214, 224], 0)]])); br = .97; sa = .90; ct = 1; }
      else if (k === 'snow') { sky.push(lin('v', [[0, rgba([164, 176, 192], .56)], [.8, rgba([224, 230, 238], .84)]])); veil.push(lin('v', [[0, rgba([214, 222, 232], 0)], [.25, rgba([214, 222, 232], .20)], [.8, rgba([224, 230, 239], .36)], [1, rgba([236, 240, 246], .40)]])); br = .98; sa = .74; ct = .95; }
      else { var h = k === 'pour' || k === 'storm' ? 1 : k === 'rain' ? .7 : .3; sky.push(lin('v', [[0, rgba([26, 34, 48], .10 + .26 * h)], [.5, rgba([74, 86, 104], .10 + .10 * h)], [.8, rgba([170, 180, 192], .34 + .06 * h)]])); veil.push(lin('v', [[.02, rgba([150, 162, 178], 0)], [.6, rgba([152, 164, 180], .12 + .16 * h)], [.9, rgba([150, 162, 178], .08 + .16 * h)], [1, rgba([140, 150, 166], .06)]])); br = 1.14 - .22 * h; sa = .66 - .10 * h; ct = 1.02; bld.push(lin('v', [[0, rgba([112, 130, 156], .16 * day)], [1, rgba([112, 130, 156], .12 * day)]])); }
      if (grey && !wet && img === 'eve') { sa -= .28; bld.push(lin('v', [[0, rgba([118, 128, 150], .20)], [1, rgba([118, 128, 150], .10)]])); }
      if (gold > .01) { if (fair) sky.push(lin('v', [[0, rgba([44, 62, 122], .50 * gold)], [.30, rgba([112, 92, 142], .26 * gold)], [.52, rgba([255, 150, 96], 0)]])); sky.push(lin('v', [[.30, rgba([255, 170, 110], 0)], [.62, rgba([255, 158, 92], .20 * gold * g)], [.80, rgba([255, 178, 104], .34 * gold * g)]]));
        if (!grey) { bld.push(lin('h', [[0, rgba([255, 150, 74], .26 * gold)], [.5, rgba([255, 140, 84], .10 * gold)], [1, rgba([40, 44, 100], .26 * gold)]])); br -= .10 * gold; } sa += .06 * gold * g; }
      if (blue > .01) { sky.push(lin('v', [[0, rgba([10, 18, 48], .84 * blue)], [.4, rgba([24, 34, 76], .70 * blue)], [.62, rgba([56, 54, 94], .52 * blue)], [.80, rgba([140, 92, 92], (grey ? .22 : .40) * blue)]])); veil.push(lin('v', [[0, rgba([10, 16, 36], 0)], [1, rgba([10, 16, 36], .10 * blue)]])); }
    } else if (wet || k === 'fog' || k === 'snow') { var c = k === 'fog' ? .44 : k === 'snow' ? .22 : .14; veil.push(lin('v', [[0, rgba([98, 108, 128], 0)], [.25, rgba([98, 108, 128], c * .5)], [.8, rgba([112, 118, 134], c)], [1, rgba([90, 96, 112], c * .5)]])); }
    br *= 1 - .44 * blue; ct += .08 * blue; sa -= .10 * blue;
    /* קריאות: ביום בהיר השמיים עצמם כהים מספיק מאחורי הטקסט; בענן / ערפל / שרב פס רך וכהה יותר */
    var tb = nt ? 0 : /fog|snow|sharav/.test(k) ? .44 : k === 'cloudy' ? .34 : wet ? .22 : (k === 'partly' ? .26 : .14) * day + .18 * gold;
    var tc = k === 'sharav' ? [58, 44, 26] : [10, 26, 52];
    return { k: k, night: nt, img: img, clip: clip, sky: sky, bld: bld, veil: veil, top: lin('v', [[0, rgba(tc, tb)], [.5, rgba(tc, tb * .85)], [1, rgba(tc, 0)]]), filter: Math.abs(br - 1) + Math.abs(sa - 1) + Math.abs(ct - 1) < .035 ? 'none' : 'brightness(' + br.toFixed(3) + ') saturate(' + sa.toFixed(3) + ') contrast(' + ct.toFixed(3) + ')', shadow: sh, wind: wv, rate: [.8, 1, 1.7][wv],
      rain: { drizzle: 1, rain: 2, pour: 3, storm: 3 }[k] || 0, snow: k === 'snow', bolt: k === 'storm', dust: wv === 2 && !wet && k !== 'snow' ? 1 : k === 'sharav' ? .55 : 0, birds: el > -1 && wv < 2 && /clear|partly|cloudy|sharav/.test(k), clouds: { clear: 0, wind: 0, sharav: 0, partly: 1, cloudy: 2, fog: 2, drizzle: 3, rain: 3, pour: 3, snow: 2, storm: 4 }[k] };
  }
  function cssG(g) { var s = g.s.map(function (x) { return x[1] + ' ' + (x[0] * 100).toFixed(1) + '%'; }).join(','); return g.t === 'l' ? 'linear-gradient(' + (g.d === 'v' ? '180deg' : '270deg') + ',' + s + ')' : 'radial-gradient(' + g.rx * 100 + '% ' + g.ry * 100 + '% at ' + g.x * 100 + '% ' + g.y * 100 + '%,' + s + ')'; }
  function css2(L) { return L.slice().reverse().map(cssG).join(',') || 'none'; }
  function wash(host, L, before) { /* שתי שכבות: החדשה נכנסת, הישנה יוצאת */
    var b = css2(L), A = [].filter.call(host.children, function (x) { return x.classList.contains('s2a'); }); if (host._s2 === b) return; var first = !host._s2; host._s2 = b;
    while (A.length < 2) { var e = D.createElement('div'); e.className = 's2a'; host.insertBefore(e, before || null); A.push(e); }
    var on = A[0].classList.contains('on') ? 0 : 1, nx = A[1 - on]; nx.style.background = b; if (first) nx.style.transition = 'none'; nx.getBoundingClientRect(); nx.classList.add('on'); A[on].classList.remove('on'); if (first) setTimeout(function () { nx.style.transition = ''; }, 60);
  }

  /* ---- אריחים וציורים קטנים: מצוירים פעם אחת, אחר כך רק זזים ---- */
  function dq() { return Math.min(2, W.devicePixelRatio || 1); }
  function url(c) { return 'url(' + c.toDataURL() + ')'; }
  function rainTile(w, h, n, len, wd, al, sd) {
    var q = dq(), c = cvs(w * q, h * q), g = c.getContext('2d'), rn = rng(sd); g.scale(q, q); g.lineCap = 'round';
    for (var i = 0; i < n; i++) { var x = rn() * w, y = rn() * h, l = len * (.55 + rn() * .9), a = al * (.35 + rn() * .75), t = wd * (.7 + rn() * .6); [0, -h].forEach(function (dy) { var gr = g.createLinearGradient(0, y + dy, 0, y + dy + l); gr.addColorStop(0, 'rgba(214,224,236,0)'); gr.addColorStop(.7, 'rgba(218,227,238,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(226,234,243,' + (a * .5).toFixed(3) + ')'); g.strokeStyle = gr; g.lineWidth = t; g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x, y + dy + l); g.stroke(); }); }
    return c;
  }
  function dot(g, x, y, r, col, a) { var s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(' + col + ',' + a + ')'); s.addColorStop(.45, 'rgba(' + col + ',' + a * .7 + ')'); s.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function snowTile(w, h, n, r, al, sd) { var q = dq(), c = cvs(w * q, h * q), g = c.getContext('2d'), rn = rng(sd); g.scale(q, q); for (var i = 0; i < n; i++) { var x = r * 2 + rn() * (w - r * 4), y = rn() * h, rr = r * (.6 + rn() * .8), a = +(al * (.5 + rn() * .5)).toFixed(2); dot(g, x, y, rr, '250,252,255', a); dot(g, x, y - h, rr, '250,252,255', a); dot(g, x, y + h, rr, '250,252,255', a); } return c; }
  function splash(w, h, sd) { var q = dq(), c = cvs(w * q, h * q), g = c.getContext('2d'), rn = rng(sd); g.scale(q, q); for (var i = 0; i < 46; i++) { var z = Math.pow(rn(), .7), y = z * (h - 6) + 3, x = rn() * w, r = 1 + 2.4 * z, a = .10 + .26 * z * rn(); g.strokeStyle = 'rgba(226,234,244,' + a.toFixed(2) + ')'; g.lineWidth = .7; g.beginPath(); g.ellipse(x, y, r, r * .3, 0, 0, 7); g.stroke(); if (rn() < .4) { g.fillStyle = 'rgba(232,240,248,' + a.toFixed(2) + ')'; g.fillRect(x - r * .5, y - 2 - 2 * z, .8, 1.6); } } return c; }
  function dustTile(w, h, sd, specks) { /* נארג ברוחב: כל כתם מצויר גם ברוחב אחד ימינה/שמאלה */
    var q = dq(), c = cvs(w * q, h * q), g = c.getContext('2d'), rn = rng(sd); g.scale(q, q);
    if (specks) { for (var i = 0; i < 26; i++) { var x = rn() * w, y = h * (.25 + .7 * rn()), r = .5 + rn() * .9; g.save(); g.translate(x, y); g.rotate(rn() * 3); g.fillStyle = ['rgba(92,74,52,.62)', 'rgba(186,164,128,.7)', 'rgba(72,82,54,.55)'][i % 3]; g.fillRect(-r, -r * .5, 2 * r, r); g.restore(); } return c; }
    for (var j = 0; j < 90; j++) { var X = rn() * w, Y = h * (.42 + .46 * Math.pow(rn(), .7)), R2 = 10 + rn() * 34, al = .035 + .05 * rn(); [-w, 0, w].forEach(function (d) { g.save(); g.translate(X + d, Y); g.scale(1.9, .42); dot(g, 0, 0, R2, '206,182,142', al); g.restore(); }); } return c;
  }
  function birdSprite() { /* 8 פריימים של כנפיים, 15×11 */
    var q = 3, c = cvs(120 * q, 11 * q), g = c.getContext('2d'); g.scale(q, q); g.strokeStyle = g.fillStyle = 'rgba(26,32,42,.88)'; g.lineCap = 'round';
    for (var f = 0; f < 8; f++) { var a = Math.sin(f / 8 * 2 * Math.PI), x = f * 15 + 7.5, y = 5.8 - a * .5; g.beginPath(); g.ellipse(x, y, 2.1, .62, .06, 0, 7); g.fill(); [-1, 1].forEach(function (d) { var tx = x - .5 + d * (d < 0 ? 4.4 : 3.6), ty = y - 3.6 * a - .2, mx = x + d * 2, my = y - 1.6 - 1.3 * a; g.beginPath(); g.moveTo(x - .9, y - .1); g.quadraticCurveTo(mx, my, tx, ty); g.quadraticCurveTo(mx + .3, my + 1.0, x + .9, y + .2); g.closePath(); g.fill(); }); } return c;
  }
  function boltImg(sd) { var q = 2, w = 90, h = 170, c = cvs(w * q, h * q), g = c.getContext('2d'), rn = rng(sd); g.scale(q, q);
    function path(x0, y0, x1, y1, dv) { var P = [[x0, y0], [x1, y1]]; for (var k = 0; k < 6; k++) { var N = [P[0]]; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i]; N.push([(a[0] + b[0]) / 2 + (rn() - .5) * dv, (a[1] + b[1]) / 2 + (rn() - .5) * dv * .4], b); } P = N; dv *= .54; } return P; }
    function draw(P, w0, al) { [[w0 * 5, .10], [w0 * 2.2, .28], [w0, 1]].forEach(function (s) { g.strokeStyle = 'rgba(' + (s[1] === 1 ? '250,250,255' : '176,196,255') + ',' + al * s[1] + ')'; g.lineWidth = s[0]; g.lineJoin = 'round'; g.beginPath(); P.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); }); }
    var M = path(50, 0, 38, h, 34); draw(M, 1.1, .95); [14, 25, 39].forEach(function (i, n) { var p = M[i]; draw(path(p[0], p[1], p[0] + (n % 2 ? -26 : 28), p[1] + 44 + rn() * 14, 16), .55, .5); }); return c; }

  /* ---- שמיים: שכבה לכל סרטון / לילה. החדשה נמסה פנימה מעל הישנה, ואז הישנה מוסרת. סרטון יורד רק כשמזג האוויר ידוע ---- */
  var CUR = null;
  function shot(box, o) {
    var L = o.look, key = L.night ? 'n' + L.clouds : L.clip, host = box.querySelector('.s2L');
    if (!host) { host = D.createElement('div'); host.className = 's2L'; box.insertBefore(host, box.firstChild); box.style.background = L.night ? '#0a1226' : '#7f9fc0'; }
    if (!CUR || CUR.key !== key || !CUR.el.isConnected) {
      var first = !CUR || !CUR.el.isConnected, el = D.createElement('div'), me = CUR = { key: key, el: el }; el.className = 's2q'; if (!first) el.style.opacity = 0;
      var go = function () { if (me.up || CUR !== me) return; me.up = 1; if (!first) { el.getBoundingClientRect(); el.style.opacity = 1; } setTimeout(function () { [].slice.call(host.children).forEach(function (x) { if (x !== el && CUR === me) x.remove(); }); }, first ? 0 : 2200); };
      host.appendChild(el);
      if (L.night) { night(el, { cl: L.clouds, ms: o.ms, loc: o.loc, el: o.el, band: o.band }); go(); }
      else { var C = CLIP[key], hh = Math.round(o.sky / C[0]), im = new Image(), u = 'sky/v/' + key; el.style.setProperty('--h', hh + 'px'); el.style.setProperty('--x', C[1] + '%'); el.style.setProperty('--p', 'url(' + new URL(u + '.jpg', location.href).href + ')'); if (C[2]) el.style.setProperty('--t', 'scaleX(-1)'); el.appendChild(D.createElement('div')); im.onload = im.onerror = go; im.src = u + '.jpg'; setTimeout(go, 3000); me.u = u; me.r = C[3]; }
    }
    if (!L.night && !CUR.v && !o.wait && !o.still) { var v = CUR.v = D.createElement('video'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.addEventListener('playing', function () { v.classList.add('on'); }); v.addEventListener('loadedmetadata', function () { rate(L); }); v.src = CUR.u + '.mp4'; CUR.el.appendChild(v); if (!o.off) play(v); }
    rate(L);
  }
  function rate(L) { var v = CUR && CUR.v; if (v) { var x = Math.max(.35, Math.min(2, CUR.r * L.rate)); if (v.playbackRate !== x) try { v.defaultPlaybackRate = v.playbackRate = x; } catch (e) { } } }
  function play(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }

  /* ---- מצב → מסך. נקרא פעם בדקה ובכל שינוי במזג האוויר ---- */
  function frame(o) { /* {h, box, sc, look, scn, sky, wait, still, off, ms, loc, el, band} */
    var h = o.h, box = o.box, sc = o.sc, L = o.look, SC = o.scn; shot(box, o);
    var w = h.getBoundingClientRect().width || 390, bx = sc.querySelector('.yhscb');
    wash(box, L.night ? [] : L.sky, box.querySelector('.s2top'));
    var tp = box.querySelector('.s2top'); if (!tp) { tp = D.createElement('div'); tp.className = 's2top'; box.appendChild(tp); } tp.style.background = cssG(L.top);
    HT.style.setProperty('--s2b', L.filter); HT.style.setProperty('--s2s', L.shadow.toFixed(2)); HT.classList.toggle('s2ns', !L.shadow); HT.style.setProperty('--s2sd', [120, 80, 34][L.wind] + 's');
    HT.classList.toggle('s2w1', L.wind === 1); HT.classList.toggle('s2w2', L.wind === 2);
    if (bx._s2i !== L.img) { var f1 = !bx._s2i; bx._s2i = L.img; (function (img) { var u = new URL(SC[img], location.href).href, im = new Image(), set = function () { if (bx._s2i !== img) return; HT.style.setProperty('--s2k', 'url(' + u + ')'); [].forEach.call(bx.querySelectorAll('.yhtr'), function (e, i) { e.style.backgroundImage = 'url(trees/' + (img === 'day' ? 'd' : 't') + i + '.webp)'; }); }; if (f1) return set(); im.onload = im.onerror = set; im.src = u; })(L.img); }
    var m = bx.querySelector('.s2m'); if (!m) { m = D.createElement('div'); m.className = 's2m'; m.innerHTML = '<div class="s2sh"></div>'; bx.appendChild(m); } wash(m, L.bld);
    var vl = sc.querySelector('.s2ve'); if (!vl) { vl = D.createElement('div'); vl.className = 's2ve'; vl.style.cssText = 'position:absolute;inset:0;pointer-events:none'; sc.appendChild(vl); } wash(vl, L.veil);
    precip(h, sc, L, SC); dust(sc, L, SC); birds(box, L, w); bolt(box, L);
  }
  function roadCss(sc, SC, a, b, h) { var hh = sc.getBoundingClientRect(), o = h ? hh.top - h.getBoundingClientRect().top : 0, k = Math.max(hh.width / SC.w, hh.height / SC.h); return 'top:' + Math.round(o + a * SC.h * k) + 'px;height:' + Math.round((b - a) * SC.h * k) + 'px'; }
  function precip(h, sc, L, SC) {
    var m = L.snow ? 9 : L.rain, e = h.querySelector('.s2r:not(.old)'); if (e && e._m === m) return; if (!m) { if (e) { e._m = 0; e.classList.remove('on'); } return; }
    if (e) { e.classList.remove('on'); (function (x) { setTimeout(function () { x.remove(); }, 1600); })(e); e.className = 's2r old'; }
    e = D.createElement('div'); e.className = 's2r'; e._m = m; var T = m === 9 ? [[290, 150, 1.2, .82, '10s'], [390, 58, 2.3, .88, '6s']] : m === 1 ? [[260, 92, 9, .55, .26, '.9s']] : m === 2 ? [[290, 200, 14, .65, .32, '.70s'], [390, 52, 32, 1, .32, '.44s']] : [[290, 330, 19, .7, .36, '.58s'], [390, 120, 44, 1.1, .34, '.36s']];
    T.forEach(function (t, k) { var i = D.createElement('i'), b = D.createElement('b'), c = m === 9 ? snowTile(t[0], 400, t[1], t[2], t[3], 17 + k * 31) : rainTile(t[0], 400, t[1], t[2], t[3], t[4], 17 + k * 31), ww = t[0]; b.style.background = url(c) + ' 0 0/' + ww + 'px 400px'; b.style.setProperty('--d', t[t.length - 1]); i.style.transform = 'rotate(' + (m === 9 ? [2, 7, 24] : [3, 8, 17])[L.wind] * -1 + 'deg)'; if (m === 9) { var u = D.createElement('u'); u.style.animationDelay = -k * 1.7 + 's'; u.appendChild(i); i.appendChild(b); e.appendChild(u); } else { i.appendChild(b); e.appendChild(i); } });
    if (m === 2 || m === 3) { var s = D.createElement('div'); s.className = 's2sp'; s.style.cssText = roadCss(sc, SC, SC.road[0], SC.road[1], h) + ';background:' + url(splash(260, 40, 5)) + ' 0 0/260px 100%;opacity:' + (m === 3 ? .95 : .6); e.appendChild(s); }
    h.insertBefore(e, sc.nextSibling); e.getBoundingClientRect(); e.classList.add('on');
  }
  function dust(sc, L, SC) {
    var e = sc.querySelector('.s2d'); if (!L.dust) { if (e) e.classList.remove('on'); return; }
    if (!e) { e = D.createElement('div'); e.className = 's2d'; e.style.cssText = roadCss(sc, SC, SC.road[0] - .12, SC.road[1] - .01); [[640, 11, 0, '11s'], [640, 29, 0, '6.4s'], [640, 7, 1, '4.2s']].forEach(function (t) { var b = D.createElement('b'); b.style.background = url(dustTile(t[0], 96, t[1], t[2])) + ' 0 100%/640px 100%'; b.style.setProperty('--d', t[3]); e.appendChild(b); }); sc.appendChild(e); e.getBoundingClientRect(); }
    e.style.setProperty('opacity', ''); e.classList.add('on'); [].forEach.call(e.children, function (b, i) { b.style.opacity = i === 2 ? (L.dust === 1 ? 1 : 0) : L.dust; });
  }
  function birds(box, L, w) {
    var e = box.querySelectorAll('.s2f'); if (!L.birds) { [].forEach.call(e, function (x) { x.remove(); }); return; } if (e.length) return;
    var sp = url(birdSprite()); [[[0, 0], [15, 6], [28, 3], [23, 15], [42, 10], [38, 21]], [[0, 4], [17, 0]]].forEach(function (F, n) { var f = D.createElement('div'); f.className = 's2f'; f.style.cssText = '--W:' + w + 'px;--d:' + [58, 83][n] + 's;--w:' + [3, 34][n] + 's;--y0:' + [236, 200][n] + 'px;--y1:' + [212, 226][n] + 'px;--y2:' + [178, 206][n] + 'px'; F.forEach(function (p, i) { var b = D.createElement('i'), k = [.62, .5, .56, .46, .52, .42][i]; b.style.cssText = 'left:' + p[0] + 'px;top:' + p[1] + 'px;transform:scale(' + (n ? k * .9 : k) + ');background-image:' + sp + ';--d:' + (.52 + i * .035).toFixed(2) + 's;animation-delay:-' + (i * .17).toFixed(2) + 's'; f.appendChild(b); }); box.insertBefore(f, box.querySelector('.s2top')); });
  }
  function bolt(box, L) {
    var e = box.querySelectorAll('.s2l'); if (!L.bolt) { [].forEach.call(e, function (x) { x.remove(); }); return; } if (e.length) return;
    [[62, 118, 90, 170, 3, 13, 1], [82, 150, 66, 124, 12, 17, 7]].forEach(function (b, n) { var gl = D.createElement('div'), im = D.createElement('div'); gl.className = im.className = 's2l'; var t = ';--d:' + b[5] + 's;--w:' + b[6] + 's'; gl.style.cssText = 'left:calc(' + b[0] + '% - 85px);top:' + (b[1] - 70) + 'px;width:170px;height:200px;background:radial-gradient(50% 50%,rgba(190,204,255,.62),rgba(170,186,246,.26) 45%,rgba(160,178,240,0))' + t; im.style.cssText = 'left:calc(' + b[0] + '% - ' + b[2] / 2 + 'px);top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;background:' + url(boltImg(b[4])) + ' 0 0/100% 100%' + t; box.insertBefore(gl, box.querySelector('.s2top')); box.insertBefore(im, box.querySelector('.s2top')); });
  }
  W.yhSky2 = { night: night, look: look, kind: kind, frame: frame, CLIP: CLIP, moonAt: moonAt, _t: { rainTile: rainTile, snowTile: snowTile, splash: splash, dustTile: dustTile, birdSprite: birdSprite, boltImg: boltImg, clouds: clouds, cvs: cvs } };
})();
