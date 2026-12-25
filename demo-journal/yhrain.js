/* גשם אמיתי (יהב 6.12: "אל תגיד לי שהקווים האלה זה גשם") — סקיצה בלבד (?sk=1).
   טיפות דקות בשלוש שכבות עומק (רחוק/אמצע/קרוב), זווית לפי רוח, ניתזים על הרחוב, משבי גשם.
   נכנס מעל המגדלים בתוך .yhscn; פועל רק כשמזג האוויר גשם / סערה / טפטוף. רק מראה. */
(function () {
  'use strict';
  var D = document, HT = D.documentElement, W = window;
  function start() {
    var sc = D.querySelector('#luxh .yhscn'); if (!sc) return setTimeout(start, 400);
    var cv = D.createElement('canvas'); cv.className = 'yhrcv'; cv.setAttribute('aria-hidden', 'true'); sc.appendChild(cv);
    var g = cv.getContext('2d'), dpr = Math.min(2, W.devicePixelRatio || 1), w = 0, h = 0;
    function fit() { var r = sc.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    fit(); try { new ResizeObserver(fit).observe(sc); } catch (x) { W.addEventListener('resize', fit); }
    /* שכבות: z = עומק (0 רחוק, 1 קרוב) */
    var L = [{ n: 650, z: .15 }, { n: 260, z: .5 }, { n: 40, z: 1 }], P = [], S = [];
    function mk(d, z, top) { d.z = z * (0.8 + Math.random() * 0.4); d.x = Math.random() * (w + 200) - 100; d.y = top ? -Math.random() * h * .3 : Math.random() * h; d.v = 700 + 1300 * d.z + Math.random() * 200; d.l = 7 + 46 * d.z * d.z + Math.random() * 6; d.a = .17 + .2 * d.z; d.wd = .6 + 1.2 * d.z; return d; }
    L.forEach(function (l) { for (var i = 0; i < l.n; i++) P.push(mk({}, l.z, false)); });
    var t0 = performance.now(), gust = 0, gt = 0;
    function mode() { var c = HT.className; return /yhwx-storm/.test(c) ? 3 : /yhwx-rain/.test(c) ? 2 : /yhwx-drizzle/.test(c) ? 1 : 0; }
    function frame(now) {
      var dt = Math.min(.05, (now - t0) / 1000); t0 = now; var m = mode();
      g.clearRect(0, 0, w, h);
      if (!m || D.hidden) { cv.style.opacity = 0; return requestAnimationFrame(frame); }
      cv.style.opacity = 1;
      var dens = m === 3 ? 1 : m === 2 ? .72 : .28, wind = m === 3 ? .30 : m === 2 ? .12 : .06;
      gt -= dt; if (gt < 0) { gust = (Math.random() - .3) * (m === 3 ? .25 : .08); gt = 2 + Math.random() * 3; }
      var ang = wind + gust, ground = h * .86, cnt = Math.floor(P.length * dens);
      g.lineCap = 'round';
      for (var i = 0; i < cnt; i++) {
        var d = P[i], sp = d.v * (m === 1 ? .55 : 1);
        d.y += sp * dt; d.x += sp * ang * dt;
        var gy = ground + (d.z - .5) * h * .08;
        if (d.y > gy || d.x > w + 120) {
          if (d.z > .35 && d.y > gy && d.x > 0 && d.x < w && S.length < 90 && Math.random() < .55) S.push({ x: d.x, y: gy, t: 0, z: d.z });
          mk(d, d.z > .7 ? 1 : d.z > .3 ? .5 : .15, true); continue;
        }
        var len = d.l * (m === 1 ? .6 : 1), x2 = d.x - ang * len, y2 = d.y - len;
        var gr = g.createLinearGradient(x2, y2, d.x, d.y);
        gr.addColorStop(0, 'rgba(210,222,235,0)'); gr.addColorStop(1, 'rgba(225,235,245,' + d.a.toFixed(3) + ')');
        g.strokeStyle = gr; g.lineWidth = d.wd; g.beginPath(); g.moveTo(x2, y2); g.lineTo(d.x, d.y); g.stroke();
      }
      /* ניתזים: טבעת קטנה שמתרחבת ונעלמת + שתי טיפונת שקופצות */
      for (var j = S.length - 1; j >= 0; j--) {
        var s = S[j]; s.t += dt; var k = s.t / .32; if (k >= 1) { S.splice(j, 1); continue; }
        var r = (2 + 7 * s.z) * k, al = (1 - k) * .35 * s.z;
        g.strokeStyle = 'rgba(225,235,245,' + al.toFixed(3) + ')'; g.lineWidth = .8;
        g.beginPath(); g.ellipse(s.x, s.y, r, r * .28, 0, 0, Math.PI * 2); g.stroke();
        g.fillStyle = 'rgba(230,238,248,' + (al * 1.4).toFixed(3) + ')';
        var hy = 10 * s.z * k * (1 - k) * 4;
        g.beginPath(); g.arc(s.x - r * .9, s.y - hy, .9, 0, 7); g.arc(s.x + r * .8, s.y - hy * .8, .8, 0, 7); g.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
