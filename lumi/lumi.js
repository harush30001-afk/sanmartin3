/* הדמות של העוזר (1137, יהב 31.12: "סרטון של אטלס מטורף"). מראה בלבד: לא תופסת נגיעות, והקול והפאנל לא תלויים בה.
   כל מצב = קליפ H.264 אחד: צבע בחצי העליון, שקיפות בחצי התחתון, מחוברים ב-WebGL. כך זה עובד גם בספארי, ששם mp4 עם שקיפות לא נתמך.
   קנבס אחד לכל המערכת, שעובר ממקום למקום (בית ← חלון ← פאנל), ולכן תמיד יש דמות אחת על המסך.
   נטען רק אחרי READY, ברקע. עד אז, ובכל כשל (קליפ, WebGL, מצב חיסכון), נשארת תמונה: .lumi0 ב-index.html, או התמונה של המצב. */
(function () {
'use strict';
if (window.LUMI && window.LUMI.v) return;
var D = document, W = window, V = '2';
function RM() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
function u(n) { return (W.LUMI_BASE || 'lumi/') + 'p/' + n + '?v=' + V; }
/* מצב → קליפ: c קובץ · a התחלה · z סוף · h [תחילת החזקה, סופה] · r מהירות · w תנועה רחבה (בבית: מוקטן ומוזז מהכותרת). להחזיר קליפ קודם = לשנות כאן שם קובץ */
var ST = {
  idle: { c: 'idle' }, listen: { c: 'listen', h: [1, 3], w: 1 }, think: { c: 'think', h: [1, 3], w: 1 }, talk: { c: 'speak', h: [1, 4], w: 1 },
  check: { c: 'laptop', h: [1.6, 3.6], cut: 1, w: 1 }, /* הקלדה בלבד. ההמשך של הקליפ מראה דירה לדוגמה, ולכן לא מוצג */
  show: { c: 'open', w: 1 }, create: { c: 'open', a: .3, z: 1.4, cut: 1, w: 1 }, make: { c: 'create', a: .5, r: 1.35, w: 1 },
  hello: { c: 'hello', w: 1 }, laugh: { c: 'success', w: 1 }, bye: { c: 'bye', z: 4.2, cut: 1, w: 1 }, logo: { c: 'bye', a: 2.35, z: 4.25, cut: 1 },
  remind: { c: 'remind', h: [1, 3] }, offline: { c: 'offline', h: [1, 3], w: 1 }, night: { c: 'night', h: [1, 4] }, spin: { c: 'spin', cut: 1 } };
var REST = { idle: 1, night: 1, offline: 1 };
var ORDER = ['think', 'speak', 'open', 'create', 'listen', 'laptop', 'hello', 'success', 'spin', 'bye', 'remind', 'offline', 'night'];
/* תיבת הציור של כל קליפ (מתוך 480×356, כל הפריימים): לבדיקת חפיפה עם הכותרת */
var BB = /*BB*/{"bye":[80,80,472,290],"logo":[91,85,390,280],"create":[72,81,439,291],"hello":[30,81,410,286],"idle":[75,78,405,296],"laptop":[73,75,395,342],"listen":[77,80,407,313],"night":[91,85,390,288],"offline":[67,17,394,285],"open":[67,80,440,310],"remind":[90,78,390,282],"speak":[46,80,439,308],"spin":[91,81,390,280],"success":[57,12,414,292],"think":[86,81,394,293],"still":[91,85,389,280]}/*BB-END*/;
/* מיקום המסך של הפנים בכל פריים של "תזכורת" (מ-Blender): x,y של מרכז, ימין, מעלה, ועוצמה */
var TRK = /*TRK*/[[0.516,0.507,0.662,0.507,0.516,0.331,0],[0.516,0.507,0.662,0.507,0.516,0.331,0],[0.516,0.506,0.662,0.506,0.516,0.329,0],[0.516,0.502,0.662,0.502,0.516,0.326,0],[0.516,0.497,0.662,0.497,0.516,0.32,0],[0.515,0.491,0.662,0.491,0.516,0.315,0],[0.515,0.487,0.661,0.487,0.515,0.311,0],[0.515,0.487,0.661,0.487,0.515,0.311,0],[0.514,0.491,0.66,0.492,0.514,0.315,0.004],[0.513,0.498,0.66,0.498,0.513,0.321,0.035],[0.512,0.504,0.659,0.505,0.513,0.328,0.114],[0.512,0.509,0.658,0.51,0.512,0.333,0.238],[0.511,0.512,0.657,0.512,0.511,0.336,0.397],[0.51,0.513,0.656,0.514,0.51,0.337,0.569],[0.509,0.514,0.656,0.514,0.509,0.337,0.732],[0.508,0.514,0.655,0.515,0.508,0.338,0.865],[0.508,0.514,0.654,0.515,0.508,0.338,0.953],[0.507,0.515,0.654,0.516,0.507,0.339,0.993],[0.506,0.515,0.653,0.516,0.506,0.339,1],[0.506,0.515,0.653,0.516,0.506,0.339,1],[0.506,0.514,0.652,0.516,0.506,0.338,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.513,0.652,0.514,0.505,0.337,1],[0.505,0.513,0.652,0.514,0.505,0.336,1],[0.505,0.512,0.652,0.513,0.505,0.336,1],[0.505,0.511,0.652,0.513,0.505,0.335,1],[0.505,0.511,0.652,0.512,0.505,0.335,1],[0.505,0.51,0.652,0.512,0.505,0.334,1],[0.505,0.51,0.652,0.511,0.505,0.334,1],[0.505,0.509,0.652,0.511,0.505,0.333,1],[0.505,0.509,0.652,0.51,0.505,0.333,1],[0.505,0.509,0.652,0.51,0.505,0.333,1],[0.505,0.508,0.652,0.51,0.505,0.332,1],[0.505,0.508,0.652,0.51,0.505,0.332,1],[0.505,0.508,0.652,0.509,0.505,0.332,1],[0.505,0.508,0.652,0.509,0.505,0.332,1],[0.505,0.508,0.652,0.509,0.505,0.332,1],[0.505,0.508,0.652,0.51,0.505,0.332,1],[0.505,0.508,0.652,0.51,0.505,0.332,1],[0.505,0.509,0.652,0.51,0.505,0.333,1],[0.505,0.509,0.652,0.51,0.505,0.333,1],[0.505,0.509,0.652,0.511,0.505,0.333,1],[0.505,0.51,0.652,0.511,0.505,0.334,1],[0.505,0.51,0.652,0.512,0.505,0.334,1],[0.505,0.511,0.652,0.512,0.505,0.335,1],[0.505,0.511,0.652,0.513,0.505,0.335,1],[0.505,0.512,0.652,0.513,0.505,0.336,1],[0.505,0.513,0.652,0.514,0.505,0.336,1],[0.505,0.513,0.652,0.514,0.505,0.337,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.515,0.652,0.516,0.505,0.339,1],[0.505,0.515,0.652,0.516,0.505,0.339,1],[0.505,0.516,0.652,0.517,0.505,0.34,1],[0.505,0.516,0.652,0.517,0.505,0.34,1],[0.505,0.516,0.652,0.518,0.505,0.34,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.517,0.652,0.518,0.505,0.341,1],[0.505,0.516,0.652,0.518,0.505,0.34,1],[0.505,0.516,0.652,0.517,0.505,0.34,1],[0.505,0.516,0.652,0.517,0.505,0.34,1],[0.505,0.515,0.652,0.516,0.505,0.339,1],[0.505,0.515,0.652,0.516,0.505,0.339,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.514,0.652,0.515,0.505,0.338,1],[0.505,0.513,0.652,0.514,0.505,0.337,1],[0.505,0.513,0.652,0.514,0.505,0.336,1],[0.505,0.512,0.652,0.513,0.505,0.336,1],[0.505,0.511,0.652,0.513,0.505,0.335,1],[0.505,0.511,0.652,0.512,0.505,0.335,1],[0.506,0.51,0.652,0.511,0.506,0.334,1],[0.506,0.51,0.653,0.511,0.506,0.334,1],[0.506,0.509,0.653,0.51,0.506,0.333,1],[0.507,0.509,0.654,0.51,0.507,0.333,0.993],[0.508,0.508,0.654,0.509,0.508,0.332,0.953],[0.508,0.508,0.655,0.509,0.508,0.332,0.865],[0.509,0.508,0.656,0.509,0.509,0.332,0.732],[0.51,0.508,0.656,0.509,0.51,0.332,0.569],[0.511,0.508,0.657,0.508,0.511,0.332,0.397],[0.512,0.508,0.658,0.508,0.512,0.332,0.238],[0.512,0.508,0.659,0.508,0.513,0.332,0.114],[0.513,0.508,0.659,0.508,0.513,0.332,0.035],[0.514,0.508,0.66,0.508,0.514,0.332,0.004],[0.515,0.508,0.661,0.508,0.515,0.332,0],[0.515,0.508,0.661,0.508,0.515,0.332,0],[0.515,0.508,0.662,0.508,0.516,0.331,0],[0.516,0.508,0.662,0.508,0.516,0.331,0],[0.516,0.508,0.662,0.508,0.516,0.331,0],[0.516,0.507,0.662,0.507,0.516,0.331,0],[0.516,0.507,0.662,0.507,0.516,0.331,0]]/*TRK-END*/;
var CSS = [
'#ast9lg .lmw{position:absolute;left:15%;top:15%;width:70%;height:70%;pointer-events:none;z-index:2}',
'.lm{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .3s ease,transform .45s cubic-bezier(.3,.8,.3,1);transform-origin:50% 50%}',
'#ast9lg .lm{left:-87%;top:-54.6%;width:269%;height:199.4%}',
'.lm.in{opacity:1}',
'.lm canvas,.lm img{position:absolute;inset:0;width:100%;height:100%;display:block}.lm img{opacity:0}.lm.stl img{opacity:1}.lm.stl canvas{opacity:0}',
'#ast9lg .lm[data-w="1"]{transform:translateX(-5%) scale(.8)}#ast9lg .lm.prs{transform:scale(.95)}',
'.lumi-on>.lumi0,.lumi-on>.lmw>.lumi0{opacity:0!important}',
'#lumivd{position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1}#lumivd video{width:2px;height:2px}'
].join('\n');
var L = { v: V, ready: 0, err: 0, st: 'idle', spins: 0, lastSpin: '', creates: 0, bb: BB, states: ST, bytes: 0, errs: [], draws: 0 };
W.LUMI = L;
var el = null, host = null, spot = null, spotSt = '', gl = null, ov = null, img = null, gx = null, P = null, uk = null, vis = true, io = null, mo = null, booting = 0;
var blobs = {}, vids = {}, use = [], cur = null, old = null, mixT = 0, busy = 0, want = null, force = '', forceEnd = 0, prevOpen = false, prevPeek = false, still = 0, restT = 0, dead = 0, CARD = null, idleN = 0;
function AS() { try { return typeof AST != 'undefined' ? AST : null; } catch (e) { return null; } }
/* ---------- קבצים: פעם אחת, לזיכרון (blob). כך אין בקשות חלקיות, וה-service worker שומר את הקובץ השלם ---------- */
function get(f) { return blobs[f] || (blobs[f] = fetch(u(f)).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.blob(); }).then(function (b) { L.bytes += b.size; if (/mp4$/.test(f) && b.type != 'video/mp4') b = b.slice(0, b.size, 'video/mp4'); return { url: URL.createObjectURL(b), ok: 1 }; }).then(function (o) { blobs[f].ok = 1; return o.url; }, function (e) { delete blobs[f]; throw e; })); }
L.has = function (s) { var c = (ST[s] || {}).c || s, p = blobs[c + '.mp4']; return !!(p && p.ok && !still && !RM()); };
function vid(c) {
  var i = use.indexOf(c); if (i >= 0) use.splice(i, 1); use.push(c);
  if (vids[c]) return vids[c];
  /* עד 4 נגני וידאו חיים (אייפון מגביל) */
  use.slice(0, -4).forEach(function (k) { if (k == 'idle' || cur && cur.c == k || old && old.c == k) return; var p = vids[k]; delete vids[k]; use.splice(use.indexOf(k), 1); if (p) p.then(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } catch (e) { } }, function () { }); });
  return vids[c] = get(c + '.mp4').then(function (url) { return new Promise(function (ok, no) { var v = D.createElement('video'), t = setTimeout(function () { no(new Error('video timeout ' + c)); }, 9000); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disableRemotePlayback = true;
    v.onloadeddata = function () { clearTimeout(t); ok(v); }; v.onerror = function () { clearTimeout(t); no(new Error('video ' + c)); }; v.src = url; D.getElementById('lumivd').appendChild(v); v.load(); }); }).catch(function (e) { delete vids[c]; throw e; });
}
/* ---------- ציור ---------- */
function glInit() {
  var g = gl.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) return null;
  var sh = function (t, s) { var q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); return q; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D a,b;uniform float k;vec4 f(sampler2D s){float y=clamp(u.y,.004,.996)*.5;vec3 c=texture2D(s,vec2(u.x,y)).rgb;float m=clamp((texture2D(s,vec2(u.x,y+.5)).r-.012)*1.02,0.,1.);return vec4(min(c,vec3(m)),m);}void main(){gl_FragColor=mix(f(a),f(b),k);}'));
  g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  [0, 1].forEach(function (i) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); });
  g.uniform1i(g.getUniformLocation(p, 'a'), 0); g.uniform1i(g.getUniformLocation(p, 'b'), 1); uk = g.getUniformLocation(p, 'k'); return g;
}
function upl(c) { if (c.v.readyState < 2 || c.v.seeking) return false; var n = Math.floor(c.v.currentTime * 24 + .01); if (c.ok && c.ft === n) return false; c.ft = n; /* הקליפים 24 תמונות בשנייה: לא מעלים את אותה תמונה פעמיים */ gx.activeTexture(gx.TEXTURE0 + c.slot); gx.texImage2D(gx.TEXTURE_2D, 0, gx.RGB, gx.RGB, gx.UNSIGNED_BYTE, c.v); c.ok = 1; return true; }
function setStill(s) { var c = (ST[s] || ST.idle).c; still = 1; if (el) el.classList.add('stl'); get(c + '.webp').then(function (url) { if (img && still) img.src = url; }, function () { }); }
function fail(e) { if (e && e.name == 'AbortError') return; /* עצרנו בעצמנו (מסך כוסה, רקע) */ L.errs.push(String(e && e.message || e)); if (L.errs.length > 12) L.errs.shift(); setStill(cur ? L.st : 'idle'); }
/* ---------- איזה מצב עכשיו ---------- */
function rest() { try { if (navigator.onLine === false) return 'offline'; var h = new Date().getHours(); if (!spot && (h >= 22 || h < 5) && idleN > 2) return 'night'; } catch (e) { } return 'idle'; }
function live() { var a = AS(), c = host ? host.className : ''; if (/(^|\s)lv9ai(\s|$)/.test(c)) try { if (typeof LV9 != 'undefined' && LV9 && LV9.on) { if (LV9.mode == 'talk') return 'talk'; if (LV9.mode == 'think') return 'think'; } } catch (e) { }
  if (/(^|\s)ai-talk(\s|$)/.test(c)) return 'talk'; if (a && (a.think || a.busy) || /(^|\s)ai-think(\s|$)/.test(c)) { if (!thinkT) thinkT = Date.now(); return Date.now() - thinkT > 2600 ? 'check' : 'think'; } thinkT = 0;
  if (/(^|\s)ai-listen(\s|$)/.test(c)) return 'listen'; return ''; }
var thinkT = 0;
function goal() { var l = live(); if (l) return l; if (force) return force; return rest(); }
function sync() { if (!el) return; var g = goal(); if (g != L.st) { L.st = g; el.dataset.st = g; el.dataset.w = ST[g].w ? '1' : ''; swap(g); } }
function setForce(s, ms) { force = s; forceEnd = ms ? Date.now() + ms : 0; if (L.st == s) L.st = ''; sync(); }
function endForce() { force = ''; forceEnd = 0; sync(); }
var tick0 = 0;
function swap(s) {
  if (RM() || dead || !gx) { setStill(s); return; }
  clearTimeout(restT); restT = 0; /* יצא מהמנוחה */
  want = s; if (busy) return; busy = 1; var S = ST[s]; want = null;
  vid(S.c).then(function (v) {
    if (cur && cur.v === v) { cur.S = S; cur.s = s; v.currentTime = S.a || 0; v.playbackRate = S.r || 1; return v.play(); }
    v.currentTime = S.a || 0;
    return new Promise(function (ok) { if (!v.seeking) return ok(); var d = 0, f = function () { if (!d) { d = 1; ok(); } }; v.addEventListener('seeked', f, { once: true }); setTimeout(f, 400); }).then(function () { v.playbackRate = S.r || 1; return v.play(); }).then(function () {
      var ns = cur ? 1 - cur.slot : 0; if (old && old.v !== v) old.v.pause(); old = cur; cur = { v: v, slot: ns, S: S, s: s, c: S.c, ok: 0 }; mixT = 0; still = 0; loop(); });
  }).catch(function (e) { if (e && e.name == 'AbortError') { setTimeout(function () { if (L.st == s && (!cur || cur.s != s)) swap(s); }, 300); return; } fail(e); if (S.c != 'idle' && force == s) endForce(); }).then(function () { busy = 0; if (want && want != s) swap(want); else if (L.st != s && !want) { var g = L.st; if (g) swap(g); } });
}
var raf = 0;
var cov = false; /* מסך אחר מכסה את הבית: לא מנגנים מתחתיו */
function covered() { try { var c = !spot && !!W.ast9Seen && !W.ast9Seen(); if (c != cov) { cov = c; return true; } } catch (e) { } return false; }
function paused() { return !vis || cov || D.hidden || !cur; }
function loop() { if (!raf && !paused()) raf = requestAnimationFrame(draw); }
function draw(t) {
  raf = 0; if (paused() || !gx || still && RM()) { if (still && cur) cur.v.pause(); return; }
  var v = cur.v, S = cur.S, T = v.currentTime, dur = v.duration || 9, e = .03;
  if (forceEnd && Date.now() > forceEnd) endForce();
  var held = S.h && L.st == cur.s && T >= S.h[1] - e;
  if (held && !v.seeking) v.currentTime = S.h[0] + .001;
  var end = v.ended || T >= (S.z || dur) - e;
  if (end && !busy) {
    if (cur.s == force) { if (S.z) v.pause(); endForce(); }
    else if (L.st == cur.s && REST[cur.s] && !S.h) { /* מנוחה: סיבוב אחד, הפסקה קצרה על אותה תמונה, ושוב. חוסך סוללה */ if (!v.paused && !v.ended) v.pause(); if (!restT) { idleN++; restT = setTimeout(function () { restT = 0; sync(); if (cur && cur.v === v && !paused() && L.st == cur.s) { v.currentTime = 0; v.play().then(loop, fail); } }, spot ? 3500 : 7000); } }
  }
  var ch = upl(cur); if (ch) { if (!mixT) mixT = t; if (!el.classList.contains('in')) el.classList.add('in'); el.classList.remove('stl'); }
  var k = 1; if (old) { k = mixT ? Math.min(1, (t - mixT) / 170) : 0; if (k >= 1) { if (old.v !== cur.v) old.v.pause(); old = null; } else if (upl(old)) ch = 1; if (mixT) ch = 1; }
  if (ch) { gx.uniform1f(uk, cur.slot ? k : 1 - k); gx.drawArrays(gx.TRIANGLE_STRIP, 0, 4); L.draws++; card(); }
  if (restT && !old) return; /* נח: לא מציירים עד הסיבוב הבא */
  loop();
}
/* הטקסט של התזכורת נכתב מעל המסך שלו: תזכורת אמיתית בלבד */
var had = 0, O = null;
function card() { if (!O) return; if (had) { O.setTransform(1, 0, 0, 1, 0, 0); O.clearRect(0, 0, 480, 356); had = 0; } if (cur.c != 'remind' || !CARD || !TRK.length) return; var r = TRK[Math.min(TRK.length - 1, Math.floor(cur.v.currentTime * 24 + .01))], al = Math.max(0, (r[6] - .6) / .4); if (!al) return; had = 1;
  var q = r.map(function (x, i) { return x * (i % 2 ? 356 : 480); }), x = q[0], y = q[1]; O.setTransform((q[2] - x) / 409, (q[3] - y) / 409, (x - q[4]) / 366, (y - q[5]) / 366, x, y); O.globalAlpha = al; O.textAlign = 'center'; O.textBaseline = 'middle'; O.direction = 'rtl'; var F = 'Heebo,Assistant,Arial';
  O.fillStyle = '#FFE2A0'; O.font = '800 76px ' + F; O.fillText(CARD[0], 0, -170); O.fillStyle = '#fff'; O.font = '800 230px ' + F; O.fillText(CARD[1], 0, 30); }
/* ---------- חיבור ---------- */
function onMut() { if (!el || !host) return; var c = host.classList, a = AS(); el.classList.toggle('prs', !spot && c.contains('is-press'));
  if (c.contains('spin') && force != 'spin') spin();
  if (a && a.peek && !prevPeek && !a.open && !a.listen && !a.think && !force && !spot) logo(); prevPeek = !!(a && a.peek);
  var op = !!(a && a.open); if (op && !prevOpen && force != 'spin' && !live()) create(); prevOpen = op; sync(); }
function spin() { L.spins++; L.lastSpin = RM() ? 'rm' : 'clip'; if (RM()) return; setForce('spin', 2500); }
function create() { L.creates++; if (RM()) return; setForce('create', 1100); }
function logo() { if (RM()) return; setForce('logo', 2600); }
/* המקום: h = מקום פתוח מעל הבית (חלון, פאנל). null = חוזר הביתה */
L.place = function (h, s) { var ch = spot !== h; spot = h || null; if (ch && covered()) wake(); mount(); if (ch && s && el) setForce(s, 3600); else if (ch && !h && force == 'show') endForce(); };
function mount() {
  var h = D.getElementById('ast9lg'), t = spot && spot.isConnected ? spot : h && h.querySelector('.lmw'); if (h && !t && !spot) { t = D.createElement('span'); t.className = 'lmw'; t.setAttribute('aria-hidden', 'true'); h.appendChild(t); }
  if (h && host !== h) { host = h; if (mo) mo.disconnect(); mo = new MutationObserver(onMut); mo.observe(h, { attributes: true, attributeFilter: ['class'] }); }
  if (!t || !el) return;
  if (el.parentNode !== t) { [].forEach.call(D.querySelectorAll('.lumi-on'), function (x) { x.classList.remove('lumi-on'); }); t.appendChild(el); (spot ? t : h).classList.add('lumi-on'); if (io) { io.disconnect(); vis = true; io.observe(t); } fit(); if (cur && cur.v.paused && !cur.v.ended && !restT) cur.v.play().catch(fail); loop(); }
  onMut();
}
/* גודל הקנבס לפי הגודל שבו הוא מוצג עכשיו: בבית קטן, בחלון גדול. חוסך עבודה לטלפון */
function fit() { if (!gx) return; var w = Math.min(480, Math.max(160, Math.round(el.offsetWidth * Math.min(3, W.devicePixelRatio || 1)))); if (!el.offsetWidth || Math.abs(w - gl.width) < 9) return; gl.width = w; gl.height = Math.round(w * 356 / 480); gx.viewport(0, 0, gl.width, gl.height); if (cur) cur.ft = -1; if (old) old.ft = -1; }
function wake() { if (paused()) { if (cur) cur.v.pause(); return; } if (cur && cur.v.paused && !restT) cur.v.play().then(loop, fail); sync(); loop(); }
function build() {
  var st = D.createElement('style'); st.id = 'lumicss'; st.textContent = CSS; D.head.appendChild(st);
  var h = D.createElement('div'); h.id = 'lumivd'; h.setAttribute('aria-hidden', 'true'); D.body.appendChild(h);
  el = D.createElement('span'); el.className = 'lm'; el.setAttribute('aria-hidden', 'true'); gl = D.createElement('canvas'); ov = D.createElement('canvas'); [gl, ov].forEach(function (c) { c.width = 480; c.height = 356; }); img = D.createElement('img'); img.alt = ''; el.append(gl, ov, img); O = ov.getContext('2d');
  gl.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gx = null; fail(new Error('context lost')); }); gl.addEventListener('webglcontextrestored', function () { gx = glInit(); cur = old = null; L.st = ''; sync(); });
  if (!RM()) gx = glInit(); if (!gx && !RM()) L.errs.push('no webgl');
  img.onload = function () { if (still) el.classList.add('in'); };
  try { io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis = e.isIntersecting; }); wake(); }); } catch (e) { io = null; }
  D.addEventListener('visibilitychange', wake); W.addEventListener('online', sync); W.addEventListener('offline', sync);
  try { var o = W.ast9Logo; if (typeof o == 'function' && !o.__lumi) { var wr = function () { var r = o.apply(this, arguments); Promise.resolve().then(mount); return r; }; wr.__lumi = 1; W.ast9Logo = wr; } } catch (e) { }
  setInterval(function () { if (!D.hidden) { if (covered()) wake(); mount(); sync(); if (forceEnd && Date.now() > forceEnd + 300) endForce(); } }, 1000);
  L.st = ''; try { if (W.ast9Place) W.ast9Place(); } catch (e) { } mount();
}
/* שאר הקליפים: אחד אחרי השני, ברקע, כשהטלפון פנוי. בחיסכון נתונים / 2G: רק כשצריך */
function rest0() { var c = navigator.connection; if (RM() || !gx || c && (c.saveData || /2g/.test(c.effectiveType || ''))) return; var Q = ORDER.slice(), ri = W.requestIdleCallback || function (f) { return setTimeout(f, 300); }, n = function () { var k = Q.shift(); if (!k) { L.all = 1; /* מוכנים מראש: המצבים שמתחילים בנגיעה, כדי שלא יתקעו את הלחיצה */ ['spin', 'think', 'listen'].forEach(function (c) { vid(c).catch(function () { }); }); return; } get(k + '.mp4').catch(function (e) { L.errs.push(String(e.message)); }).then(function () { setTimeout(function () { ri(n, { timeout: 4000 }); }, W.LUMI_GAP || 500); }); }; setTimeout(n, W.LUMI_GAP || 2500); }
L.boot = function () {
  if (L.ready || booting) return; booting = 1; L.err = 0; if (/[?&]lumi=0\b/.test(location.search)) { booting = 0; return; }
  var to = new Promise(function (ok, no) { setTimeout(function () { no(new Error('timeout')); }, 15000); });
  Promise.race([get(RM() ? 'idle.webp' : 'idle.mp4'), to]).then(function () { booting = 0; L.ready = 1; build(); rest0(); }, function (e) { booting = 0; L.err = 1; L.errs.push(String(e.message)); /* הקובץ עוד לא ירד (רשת חלשה, קבצי רקע): מנסים שוב אחרי דקה, עד 3 פעמים */ if ((L.tries = (L.tries || 0) + 1) < 4) setTimeout(function () { L.boot(); }, 60000); });
};
/* מצב לפי בקשה, פעם אחת, ואז חוזרים למה שקורה עכשיו */
L.set = function (s) { if (!el || !ST[s]) return; if (s == 'spin') return spin(); if (s == 'create') return create(); if (s == 'logo') return logo(); if (REST[s]) { force = ''; L.st = ''; return sync(); } setForce(s, ST[s].h ? 5000 : 6500); };
/* תזכורת אמיתית על הפנים: [כותרת, מספר/שעה] */
L.remind = function (c) { if (!el || force || spot || RM()) return false; CARD = c; setForce('remind', 5200); return true; };
L.el = function () { return el; };
L.size = function () { return gl ? gl.width : 0; };
L.boot();
})();
