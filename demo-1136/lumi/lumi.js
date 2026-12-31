/* לומי — הדמות של העוזר (יהב 19.12 "צחוק ומאושר", סקיצה גרסה 7). מראה בלבד: יושב בתוך #ast9lg (pointer-events:none),
   קורא את מצב העוזר ממחלקות הכפתור (ai-listen / ai-think / ai-talk / spin / is-press) ומ-AST.open. הנגיעות, הקול והפאנל לא משתנים.
   נטען רק אחרי READY; עד שהשכבות מפוענחות מוצגת התמונה הסטטית (.lumi0 ב-index.html). כשל = נשארת התמונה הסטטית. */
(function () {
'use strict';
if (window.LUMI && window.LUMI.v) return;
var D = document, W = window, V = '1';
var RMQ = '(prefers-reduced-motion: reduce)';
function RM() { try { return W.matchMedia(RMQ).matches; } catch (e) { return false; } }
function base() { return W.LUMI_BASE || 'lumi/'; }
function u(n) { return base() + n + '.webp?v=' + V; }
/* תיבות הציור של כל שכבה (מתוך 576) — לבדיקת חפיפה עם הכותרת */
var BB = { body: [144, 101, 456, 404], idle: [96, 253, 480, 475], listen: [95, 233, 480, 451], speak: [25, 248, 474, 426], think: [104, 248, 447, 480], tablet: [122, 253, 491, 478], orb: [103, 269, 501, 508], point: [99, 248, 576, 459] };
var POSES = ['idle', 'listen', 'speak', 'think', 'tablet', 'orb', 'point'];
var FR = { logo: 'idle', idle: 'idle', listen: 'listen', talk: 'speak', think: 'think', laugh: 'idle', create: 'tablet', spin: 'idle' };
var G3D = {"front":{"cx":804,"cy":711,"a":486,"b":481},"armL":{"x0":141,"y0":701,"w":445,"h":739},"armR":{"x0":1125,"y0":701,"w":333,"h":723},"prof":{"cx":803,"top":229,"bot":1194,"pts":[[0,228],[24.0,229],[90.0,235],[127.0,241],[157.5,247],[181.5,253],[197.0,259],[213.5,265],[228.0,271],[241.5,277],[255.0,283],[267.0,289],[277.5,295],[286.5,301],[295.5,307],[304.0,313],[312.0,319],[318.5,325],[326.5,331],[333.0,337],[340.0,343],[348.0,349],[355.5,355],[362.5,361],[367.5,367],[372.5,373],[376.0,379],[381.0,385],[385.0,391],[389.0,397],[393.0,403],[396.5,409],[400.0,415],[404.0,421],[408.0,427],[411.5,433],[415.5,439],[419.0,445],[422.0,451],[425.0,457],[427.5,463],[430.0,469],[433.0,475],[436.0,481],[438.0,487],[440.5,493],[443.5,499],[445.0,505],[446.5,511],[449.0,517],[451.5,523],[454.5,529],[456.0,535],[458.5,541],[460.0,547],[461.5,553],[463.0,559],[464.5,565],[466.5,571],[468.0,577],[470.0,583],[471.0,589],[473.0,595],[474.0,601],[475.0,607],[476.5,613],[477.0,619],[478.0,625],[478.5,631],[480.5,637],[481.5,643],[482.5,649],[484.0,655],[484.0,661],[485.5,667],[485.5,673],[487.0,679],[487.0,685],[488.5,691],[488.5,697],[490.0,703],[490.0,709],[490.0,715],[490.5,721],[491.5,727],[491.5,733],[491.5,739],[492.0,745],[492.0,751],[493.5,757],[494.5,763],[495.0,769],[495.0,775],[495.4,781],[495.6,787],[495.8,793],[495.8,799],[495.7,805],[495.4,811],[495.1,817],[494.6,823],[493.9,829],[493.2,835],[492.4,841],[491.4,847],[490.3,853],[489.1,859],[487.8,865],[486.4,871],[484.8,877],[483.2,883],[481.5,889],[479.6,895],[477.7,901],[475.7,907],[473.6,913],[471.3,919],[469.0,925],[466.6,931],[464.2,937],[461.6,943],[458.9,949],[457.0,955],[453.5,961],[451.5,967],[448.0,973],[444.5,979],[440.5,985],[437.0,991],[432.5,997],[429.0,1003],[424.5,1009],[420.0,1015],[415.5,1021],[412.0,1027],[407.5,1033],[403.5,1039],[399.0,1045],[393.5,1051],[388.0,1057],[380.0,1063],[373.5,1069],[367.5,1075],[360.0,1081],[352.5,1087],[345.5,1093],[339.0,1099],[332.5,1105],[323.5,1111],[314.5,1117],[304.5,1123],[294.0,1129],[283.0,1135],[270.5,1141],[260.0,1147],[244.0,1153],[227.5,1159],[209.5,1165],[188.0,1171],[161.5,1177],[129.0,1183],[88.5,1189],[0,1195]]},"R":496};
var CSS = [
'#ast9lg .lmw{position:absolute;left:15%;top:15%;width:70%;height:70%;pointer-events:none;z-index:2}',
'#ast9lg .lumi0{position:absolute;left:-53.3%;top:-44.2%;width:205.8%;height:205.8%;transition:opacity .45s ease}',
'#ast9lg.lumi-on .lumi0{opacity:0}',
'.lm{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .45s ease;--dr:3px}',
'.lm.in{opacity:1}',
'.lm-move{position:absolute;left:-53.3%;top:-44.2%;width:205.8%;height:205.8%;font-size:calc(var(--s) * .02058)}',
'.lm-float,.lm-pose,.lm-rot,.lmf,.lmx{position:absolute;inset:0}',
'.lm-sh{position:absolute;left:33%;right:33%;top:77%;height:4.5%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),rgba(0,0,0,.18) 60%,rgba(0,0,0,0));animation:lmshd 5.2s ease-in-out infinite}',
'.lm-float{animation:lmflt 5.2s ease-in-out infinite;transition:transform .5s cubic-bezier(.2,.8,.3,1)}',
'.lm-pose{transition:transform .7s cubic-bezier(.33,.9,.3,1)}',
'.lm-rot{transform-origin:50% 53%;transition:transform .14s ease-in-out}',
'@keyframes lmflt{0%,100%{transform:translateY(0) rotate(-1.2deg)}25%{transform:translateY(-1.6%) rotate(.2deg)}50%{transform:translateY(-3%) rotate(1.2deg)}75%{transform:translateY(-1.4%) rotate(.1deg)}}',
'@keyframes lmshd{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.8,.75);opacity:.55}}',
'.lmg{position:absolute;left:20.2%;top:15.7%;width:60%;height:60%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,170,80,.30),rgba(255,170,80,0));animation:lmgp 3.8s ease-in-out infinite;transition:opacity .4s,background .4s}',
'@keyframes lmgp{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:.9;transform:scale(1.08)}}',
'.lmf{background:center/100% 100% no-repeat;opacity:0;transition:opacity .3s ease .22s}',
'.lmf-body{opacity:1}',
'.lm[data-fr="back"] .lmf-back{opacity:1;transition-delay:0s}',
'.lma{position:absolute;inset:0;background:center/100% 100% no-repeat;opacity:0;transform:rotate(-4deg) scale(.97);transform-origin:50% 42%;transition:opacity .38s ease,transform .45s cubic-bezier(.3,.8,.3,1)}',
POSES.map(function (p) { return '.lm[data-fr="' + p + '"] .lma-' + p + '{opacity:1;transform:none}'; }).join(''),
'.lm[data-fr="point"] .lma-point{transform:scaleX(-1)!important;transform-origin:50.2% 42%}',
/* תנוחות ידיים רחבות — מוקטנות קצת ומוזזות מהכותרת (כמו בסקיצה) */
'.lm:is([data-fr="tablet"],[data-fr="orb"],[data-fr="point"],[data-fr="listen"],[data-fr="speak"]) .lm-float{transform:translateX(calc(var(--s) * -.087)) scale(.86);animation:none}',
'.lm.dip .lm-rot{transform:scale(.96)}',
'.lm.prs .lm-pose{transform:scale(.94)}',
'.lmc{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .16s;pointer-events:none}',
'.lm.td .lmc{opacity:1}',
'.lm.td :is(.lmf,.lma,.lme){opacity:0!important;transition:opacity .08s .17s!important}',
'.lm.tdx :is(.lmf,.lma,.lme){transition:none!important}',
'.lm[data-fr="back"] :is(.lmf-body,.lma,.lme){opacity:0!important;transition-delay:0s!important}',
'.lme{position:absolute;inset:0;transition:opacity .12s}',
'.lmy{position:absolute;width:3.3em;height:3.7em;margin:-1.85em 0 0 -1.65em;border-radius:50% 50% 44% 44%/62% 62% 38% 38%;background:radial-gradient(ellipse at 50% 38%,#fff8e6 0,#ffe0a8 34%,#ffb866 74%,#f59c40 100%);box-shadow:0 0 .55em .12em rgba(255,195,105,.95),0 0 1.9em .55em rgba(255,160,70,.45);transition:transform .2s ease-in-out}',
'.lmy.l{left:49.6%;top:41.65%}.lmy.r{left:64.3%;top:40.7%;width:3em}',
'.lm.blink .lmy{transform:scaleY(.1);transition-duration:.07s}',
/* פה — גדול ב־35% מהסקיצה כדי שהדיבור ייקרא בטלפון; מעברים רכים בין הצורות */
'.lmo{position:absolute;left:57.75%;top:49.05%;width:7.3em;height:1.7em;margin:-1.35em 0 0 -3.65em;box-sizing:border-box;border:0 solid #ffd08c;border-bottom-width:.9em;background:transparent;border-radius:0 0 3.65em 3.65em/0 0 1.7em 1.7em;filter:drop-shadow(0 0 .3em rgba(255,190,100,1)) drop-shadow(0 0 .9em rgba(255,160,70,.55));transition:height .13s ease,margin-top .13s ease,width .13s ease,margin-left .13s ease,border-radius .13s ease,background-color .13s ease,border-width .13s ease}',
'.lmo.m1{height:2.1em;margin-top:-1.25em;border-width:.45em;background:#3b2310;border-radius:1.35em 1.35em 3.65em 3.65em/.95em .95em 1.5em 1.5em}',
'.lmo.m2{height:3.1em;margin-top:-1.6em;border-width:.45em;background:#3b2310;border-radius:1.6em 1.6em 3.65em 3.65em/1.35em 1.35em 2em 2em}',
'.lmo.m3{width:4.9em;margin-left:-2.45em;height:3em;margin-top:-1.55em;border-width:.45em;background:#3b2310;border-radius:50%}',
/* מקשיב */
'.lm[data-st="listen"] .lm-pose{transform:perspective(600px) rotateX(10deg) translateY(2%) scale(1.06)}',
'.lm[data-st="listen"] .lmy{transform:scale(1.15)}',
'.lm[data-st="listen"] .lmg{background:radial-gradient(closest-side,rgba(120,200,255,.35),rgba(120,200,255,0))}',
'.lmx{overflow:visible;width:100%;height:100%}.lmx *{transform-box:fill-box;transform-origin:center}',
'.lmx .wv,.lmx .bp,.lmx .orb{opacity:0;transition:opacity .3s}',
'.lm[data-st="listen"] .wv{opacity:1}.lm[data-st="listen"] .wv path{animation:lmwave 1.5s ease-out infinite}.lm[data-st="listen"] .wv path:nth-child(2){animation-delay:.5s}.lm[data-st="listen"] .wv path:nth-child(3){animation-delay:1s}',
'@keyframes lmwave{0%{opacity:0;transform:scale(.8)}25%{opacity:1}100%{opacity:0;transform:scale(1.3)}}',
/* מדבר */
'.lm[data-st="talk"] .lm-pose{animation:lmnod 3.4s ease-in-out infinite}',
'@keyframes lmnod{0%,100%{transform:rotate(0)}28%{transform:rotate(-2.2deg) translateY(-.8%)}62%{transform:rotate(1.6deg)}}',
/* חושב — על הפנים: מבט למעלה־הצידה, עיניים מצומצמות, פה קטן ושטוח; העיגולים משניים */
'.lm[data-st="think"] .lm-pose{animation:lmtilt 5s ease-in-out infinite}',
'@keyframes lmtilt{0%,100%{transform:rotate(0)}30%,62%{transform:rotate(-4deg) translateY(-1.2%)}}',
'.lm[data-st="think"] .lmy{transform:translate(-1.1em,-1.3em) scale(.9,.62)}',
'.lm[data-st="think"] .lmo{width:3.2em;margin-left:-1.6em;height:.7em;margin-top:-.6em;border-width:0 0 .6em;border-radius:.35em}',
'.lm[data-st="think"] .bp{opacity:.4}.lm[data-st="think"] .bp .r1{animation:lmspn 7s linear infinite}.lm[data-st="think"] .bp .r2{animation:lmspn 11s linear infinite reverse}',
'@keyframes lmspn{to{transform:rotate(360deg)}}',
'.lm[data-st="think"] .lmg{background:radial-gradient(closest-side,rgba(120,200,255,.3),rgba(120,200,255,0))}',
/* צוחק — הידיים במנוחה, כל הגוף קופץ כיחידה אחת, פעם אחת */
'.lm[data-st="laugh"] .lm-pose{animation:lmbnc 1.5s ease-in-out 1}',
'@keyframes lmbnc{0%,33%,66%,100%{transform:translateY(0) scale(1.015,.985)}16%,49%,82%{transform:translateY(-1.8%) scale(.995,1.01)}}',
'.lm[data-st="laugh"] .lmg{background:radial-gradient(closest-side,rgba(255,180,90,.55),rgba(255,170,80,0));animation:none;opacity:1;transform:scale(1.2)}',
'.lm[data-st="laugh"] .lmy{background:transparent!important;box-shadow:none!important;border:0 solid #ffe0a6;border-top-width:1.2em;border-radius:50% 50% 0 0/100% 100% 0 0;width:4.4em!important;height:2.7em!important;margin:-1.1em 0 0 -2.2em!important;filter:drop-shadow(0 0 .35em rgba(255,190,100,1))}',
'.lm[data-st="laugh"] .lmo{height:3em;margin-top:-1.4em;border-width:.5em;background:#ffcf86;border-radius:.8em .8em 3.6em 3.6em/.6em .6em 2.6em 2.6em}',
/* יוצר — גלישה והקטנה רכה (ease-out), כדור קטן מתחת לסנטר */
'.lm.cr .lm-move{transition:transform .5s cubic-bezier(.2,.8,.3,1);transform:scale(.92)}',
'.lm-move{transition:transform .5s cubic-bezier(.2,.8,.3,1)}',
'.lm[data-ph="orb"] .orb{opacity:1}.lm[data-ph="orb"] .orb .og{animation:lmorb .45s ease-out forwards}',
'@keyframes lmorb{0%{transform:scale(.3);opacity:.2}100%{transform:scale(1);opacity:1}}',
'.lm[data-ph] .lmg{background:radial-gradient(closest-side,rgba(120,200,255,.35),rgba(120,200,255,0))}',
/* מסתובב בלי תלת־ממד: פנים ← מצטמצם (לא פחות מ־55%) עם הצללה ← גב ← מצטמצם ← פנים */
'.lm.s2d .lm-rot{animation:lms2d .82s linear}',
'@keyframes lms2d{0%{transform:scaleX(1);filter:none;animation-timing-function:ease-in}22%{transform:scaleX(.55);filter:brightness(.62);animation-timing-function:ease-out}34%{transform:scaleX(1);filter:none}66%{transform:scaleX(1);filter:none;animation-timing-function:ease-in}78%{transform:scaleX(.55);filter:brightness(.62);animation-timing-function:ease-out}100%{transform:scaleX(1);filter:none}}',
'.lm.rmf .lm-pose{animation:lmrmf .9s ease-in-out}@keyframes lmrmf{50%{opacity:.4}}',
/* לוגו — YH על לוח זכוכית כהה אחיד, מוחזק לפחות 1.6 שנ׳ (כשהעוזר "מציץ") */
'.lmlg{position:absolute;left:41%;top:29%;width:33%;height:29%;border-radius:30%/36%;background:rgba(7,9,14,.94);box-shadow:inset 0 0 .6em rgba(0,0,0,.8);display:grid;place-items:center;opacity:0;transition:opacity .35s}',
'.lmlg b{font:800 10.5em/1 Heebo,system-ui,sans-serif;letter-spacing:.02em;background:linear-gradient(180deg,#F4E6C6,#D9BC86 55%,#B8935C);-webkit-background-clip:text;background-clip:text;color:transparent;transform:scale(.85);transition:transform .5s cubic-bezier(.3,1.4,.5,1)}',
'.lm[data-st="logo"] .lmlg{opacity:1;transition-delay:.1s}.lm[data-st="logo"] .lmlg b{transform:none}.lm[data-st="logo"] .lme{opacity:0}',
'.lm[data-st="logo"] .lmg{background:radial-gradient(closest-side,rgba(230,195,130,.45),rgba(230,195,130,0))}',
'.lm.lmp,.lm.lmp *{animation-play-state:paused!important}',
'@media (prefers-reduced-motion:reduce){.lm,.lm *{animation:none!important}.lm-pose,.lmy{transition-property:opacity!important}.lm[data-st="listen"] .lm-pose{transform:none}.lm[data-st="listen"] .wv path{opacity:.6}.lm.rmf .lm-pose{animation:lmrmf .9s ease-in-out!important}}'
].join('\n');
function fxSVG() {
  return '<svg class="lmx" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="lmoc" cx=".4" cy=".38" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#c9f2ff"/><stop offset=".75" stop-color="#55bdf5"/><stop offset="1" stop-color="#2a8fe0" stop-opacity="0"/></radialGradient><radialGradient id="lmog"><stop offset="0" stop-color="#9fe2ff" stop-opacity=".8"/><stop offset=".45" stop-color="#4fb6f0" stop-opacity=".25"/><stop offset="1" stop-color="#4fb6f0" stop-opacity="0"/></radialGradient></defs>' +
  /* גלי הקשבה רק בצד שמאל — לא נכנסים לכותרת */
  '<g class="wv" fill="none" stroke="#9fe2ff" stroke-width=".7" stroke-linecap="round"><path d="M21 37q-4 9 0 18"/><path d="M17 33q-6 13 0 26"/><path d="M13 29q-8 17 0 34"/></g>' +
  '<g class="bp" fill="none" stroke="#8fdcff" stroke-width=".45"><circle class="r1" cx="51.6" cy="43.7" r="9" stroke-dasharray="2 1.5"/><circle class="r2" cx="51.6" cy="43.7" r="15" stroke-dasharray="5 2 1 2" stroke-opacity=".7"/></g>' +
  '<g class="orb"><g class="og"><circle cx="50.7" cy="77" r="7" fill="url(#lmog)"/><circle cx="50.7" cy="77" r="2.4" fill="url(#lmoc)" opacity=".85"/></g></g></svg>';
}
function rigHTML() {
  var f = '<i class="lmf lmf-back"></i><i class="lmf lmf-body"></i>';
  POSES.forEach(function (n) { f += '<i class="lma lma-' + n + '"></i>'; });
  return '<div class="lm-move"><div class="lm-sh"></div><div class="lm-float"><div class="lm-pose"><div class="lm-rot"><div class="lmg"></div>' + f +
    '<div class="lme"><i class="lmy l"></i><i class="lmy r"></i><i class="lmo"></i></div><div class="lmlg"><b>YH</b></div>' + fxSVG() + '</div></div></div></div>';
}
var L = { v: V, ready: 0, err: 0, st: 'idle', spins: 0, lastSpin: '', creates: 0, bb: BB, poses: POSES };
W.LUMI = L;
var prevPeek = false, el = null, host = null, mo = null, io = null, vis = true, gen = 0, timers = [], trans = '', prevOpen = false, spinOn = 0, talkT = 0, blinkT = 0, booting = 0, imgs = {};
function later(fn, ms) { var g = gen; timers.push(setTimeout(function () { if (g === gen) fn(); }, ms)); }
function clearT() { gen++; timers.forEach(clearTimeout); timers = []; }
function AS() { try { return typeof AST != 'undefined' ? AST : null; } catch (e) { return null; } }
function want() { var c = host ? host.className : ''; try { if (/(^|\s)lv9ai(\s|$)/.test(c) && typeof LV9 != 'undefined' && LV9 && LV9.on) { if (LV9.mode == 'talk') return 'talk'; if (LV9.mode == 'think') return 'think'; } } catch (e) { } return /(^|\s)ai-talk(\s|$)/.test(c) ? 'talk' : /(^|\s)ai-think(\s|$)/.test(c) ? 'think' : /(^|\s)ai-listen(\s|$)/.test(c) ? 'listen' : 'idle'; }
function frame(n) { if (!el) return; var o = el.dataset.fr; if (o !== n && !RM() && o !== 'back' && n !== 'back') { el.classList.add('dip'); setTimeout(function () { if (el) el.classList.remove('dip'); }, 130); } el.dataset.fr = n; lazyPose(n); }
function lazyPose(n) { var k = n === 'back' ? 'back' : 'a-' + n; if (imgs[k] || !el) return; imgs[k] = 1; var s = el.querySelector(n === 'back' ? '.lmf-back' : '.lma-' + n); if (s) s.style.backgroundImage = 'url("' + u(k) + '")'; }
function mouth(k) { var m = el && el.querySelector('.lmo'); if (m) m.className = 'lmo' + (k ? ' ' + k : ''); }
function talkLoop() { clearTimeout(talkT); if (!el || L.st !== 'talk' || RM()) { mouth(''); return; } if (vis && !D.hidden) mouth(['', 'm1', 'm2', 'm3', 'm1', 'm2', ''][Math.floor(Math.random() * 7)]); talkT = setTimeout(talkLoop, 120 + Math.random() * 60); }
function blinkLoop() { clearTimeout(blinkT); blinkT = setTimeout(function () { if (el && vis && !D.hidden && !RM() && /^(idle|talk|listen)$/.test(L.st)) { el.classList.add('blink'); setTimeout(function () { if (el) el.classList.remove('blink'); }, 120); } blinkLoop(); }, 2500 + Math.random() * 2500); }
function apply(s) { if (!el) return; L.st = s; el.dataset.st = s; delete el.dataset.ph; el.classList.remove('cr'); frame(FR[s] || 'idle'); if (s === 'talk') talkLoop(); else mouth(''); }
/* מעבר קצר (יוצר / צוחק) — אחר כך חוזרים למה שהעוזר עושה עכשיו */
function done() { trans = ''; apply(want()); }
function create() {
  L.creates++; if (RM() || spinOn) return; clearT(); trans = 'create'; apply('create'); el.classList.add('cr');
  later(function () { el.dataset.ph = 'orb'; frame('orb'); }, 380);
  later(function () { delete el.dataset.ph; frame('point'); el.classList.remove('cr'); }, 760);
  later(done, 1100);
}
function logo() { if (RM() || spinOn || !el || trans) return; clearT(); trans = 'logo'; apply('logo'); later(done, 2200); }
function laugh() { if (RM() || spinOn || !el) return; clearT(); trans = 'laugh'; apply('laugh'); later(done, 1600); }
/* ---------- מסתובב ---------- */
var T3 = null, texP = null;
function loadThree() {
  if (W.THREE) return Promise.resolve(W.THREE);
  if (W.__lumi3p) return W.__lumi3p;
  try { var c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return Promise.reject(new Error('save-data')); } catch (e) { }
  W.__lumi3p = new Promise(function (ok, no) { var s = D.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.async = true; s.onload = function () { W.THREE ? ok(W.THREE) : no(new Error('no THREE')); }; s.onerror = function () { W.__lumi3p = null; no(new Error('three load')); }; D.head.appendChild(s); });
  return W.__lumi3p;
}
function texCanvas(src, eyes) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { var c = D.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); x.drawImage(im, 0, 0, 512, 512);
  if (eyes) { [[250.3, 214.1, 13, 14.5], [402.1, 204.1, 12, 14.5]].forEach(function (e) { var g = x.createRadialGradient(e[0], e[1], 2, e[0], e[1], e[2] * 3.2); g.addColorStop(0, 'rgba(255,190,100,.55)'); g.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = g; x.fillRect(e[0] - 60, e[1] - 60, 120, 120);
    var g2 = x.createRadialGradient(e[0], e[1] - 3, 1, e[0], e[1], e[3]); g2.addColorStop(0, '#fff8e6'); g2.addColorStop(.4, '#ffe0a8'); g2.addColorStop(.8, '#ffb866'); g2.addColorStop(1, '#f59c40'); x.fillStyle = g2; x.beginPath(); x.ellipse(e[0], e[1], e[2], e[3], 0, 0, 7); x.fill(); });
    x.strokeStyle = '#ffd08c'; x.lineWidth = 8; x.lineCap = 'round'; x.shadowColor = 'rgba(255,180,90,1)'; x.shadowBlur = 14; x.beginPath(); x.moveTo(307, 288.5); x.quadraticCurveTo(334.5, 303.5, 362, 288.5); x.stroke(); }
  ok(c); }; im.onerror = no; im.src = src; }); }
function loadTex() { if (texP) return texP; texP = Promise.all([texCanvas(u('t3f'), true), texCanvas(u('t3b'), false), texCanvas(u('t3l')), texCanvas(u('t3r'))]).then(function (a) { return { f: a[0], b: a[1], aL: a[2], aR: a[3] }; }); texP.catch(function () { texP = null; }); return texP; }
function make3D(T) {
  if (el._t3) return el._t3; var TH = W.THREE; if (!TH) return null;
  try {
    var host3 = el.querySelector('.lm-rot'), cv = D.createElement('canvas'); cv.className = 'lmc'; host3.appendChild(cv);
    var px = Math.max(96, Math.min(400, Math.round(host3.clientWidth * Math.min(2, W.devicePixelRatio || 1))));
    var r = new TH.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.setPixelRatio(1); r.setSize(px, px, false); r.setClearColor(0, 0);
    var sc = new TH.Scene(), cam = new TH.OrthographicCamera(0, 2000, 0, -2000, -8000, 8000);
    var g = G3D.front, P = G3D.prof, RR = G3D.R, CX = P.cx + 200, CY = g.cy + 200, top = P.top, bot = P.bot;
    var pts = P.pts.map(function (q) { return new TH.Vector2(Math.max(q[0], .01), -(q[1] + 200)); });
    var body = new TH.Group(); body.position.set(CX, 0, 0); sc.add(body);
    var half = function (front, canvas) { var geo = new TH.LatheGeometry(pts, 64, front ? -Math.PI / 2 : Math.PI / 2, Math.PI), p = geo.attributes.position, uv = geo.attributes.uv;
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), Y = -p.getY(i) - 200; uv.setXY(i, front ? (x + RR) / (2 * RR) : (RR - x) / (2 * RR), 1 - (Y - top) / (bot + 1 - top)); } uv.needsUpdate = true;
      var tx = new TH.CanvasTexture(canvas); return new TH.Mesh(geo, new TH.MeshBasicMaterial({ map: tx, side: TH.DoubleSide })); };
    body.add(half(true, T.f)); body.add(half(false, T.b));
    var shade = new TH.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } },
      vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float k;varying vec3 n;void main(){vec3 m=n;if(!gl_FrontFacing)m=-m;float l=dot(m,normalize(vec3(-.45,.5,.75)));float a=clamp(.38-.62*l,0.,.6);float rim=pow(1.-max(abs(m.z),0.),2.2);a=max(a,rim*.45);gl_FragColor=vec4(.06,.045,.03,a*k);}', side: TH.DoubleSide });
    var sh = new TH.Mesh(new TH.LatheGeometry(pts, 48), shade); sh.scale.set(1.004, 1, 1.004); sh.renderOrder = 2; body.add(sh);
    var arms = []; [[G3D.armL, T.aL, -90], [G3D.armR, T.aR, 90]].forEach(function (a) { var b = a[0], tx = new TH.Texture(a[1]); tx.needsUpdate = true;
      var m = new TH.Mesh(new TH.PlaneGeometry(b.w, b.h), new TH.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .02, depthWrite: false }));
      var ax = b.x0 + b.w / 2 + 200, ay = -(b.y0 + b.h / 2 + 200); m.position.set(ax, ay, 0); sc.add(m); arms.push({ m: m, R: Math.abs(ax - CX), phi: a[2] }); });
    var o = { r: r, cv: cv };
    o.draw = function (yd) { body.rotation.y = yd * Math.PI / 180; var m = Math.abs(((yd % 360) + 540) % 360 - 180); shade.uniforms.k.value = Math.min(.85, m / 28);
      arms.forEach(function (A) { var ang = (A.phi + yd) * Math.PI / 180, s = Math.sin(ang), c = Math.cos(ang); A.m.position.x = CX + A.R * s; A.m.position.z = A.R * c;
        A.m.scale.x = (.55 + .45 * Math.abs(s)) * (s * Math.sin(A.phi * Math.PI / 180) < 0 ? -1 : 1); A.m.material.color.setScalar(c < -.2 ? .55 + .45 * (1 + c) : 1); });
      r.render(sc, cam); };
    el._t3 = o; return o;
  } catch (e) { el._t3 = false; return null; }
}
var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, eout = function (t) { return 1 - Math.pow(1 - t, 3); };
function spin3D(dir, T, end) {
  var o = make3D(T); if (!o) return false; var g = gen, D0 = 0;
  o.draw(0); el.classList.add('td'); var t0 = performance.now() + 120;
  (function f(now) {
    if (g !== gen || !el) { if (el) el.classList.remove('td'); return; }
    var t = Math.max(0, now - t0), y = t < 120 ? -8 * eout(t / 120) : t < 920 ? -8 + 374 * ease((t - 120) / 800) : t < 1180 ? 366 - 6 * eout((t - 920) / 260) : 360;
    if (!D0 && t > 0) D0 = typeof dir == 'function' ? dir() : dir; o.draw(y * (D0 || 1));
    if (t < 1180) requestAnimationFrame(f); else { o.draw(0); setTimeout(function () { if (!el) return; el.classList.add('tdx'); el.classList.remove('td'); setTimeout(function () { if (el) el.classList.remove('tdx'); }, 400); end(); }, 60); }
  })(performance.now());
  return true;
}
function spin2D(end) { el.classList.add('s2d'); later(function () { frame('back'); }, 180); later(function () { frame('idle'); }, 640); later(function () { el.classList.remove('s2d'); end(); }, 840); }
/* תלת־ממד נטען רק אחרי הסיבוב הראשון, כשהטלפון פנוי (לא בזמן שהאצבע מסובבת) — מהסיבוב הבא */
function prep3D() { if (T3 || W.__lumiNo3 || prep3D.on) return; prep3D.on = 1; var ri = W.requestIdleCallback || function (f) { return setTimeout(f, 600); };
  ri(function () { loadThree().then(loadTex).then(function (T) { ri(function () { if (el && !spinOn) { try { if (make3D(T)) T3 = T; else W.__lumiNo3 = 1; } catch (e) { W.__lumiNo3 = 1; } } prep3D.on = 0; }, { timeout: 3000 }); }).catch(function () { W.__lumiNo3 = 1; prep3D.on = 0; }); }, { timeout: 4000 }); }
function spin(dir) {
  if (!el || spinOn) return; L.spins++; clearT(); trans = 'spin'; spinOn = 1; apply('spin');
  var end = function () { spinOn = 0; done(); };
  if (RM()) { L.lastSpin = 'rm'; el.classList.add('rmf'); later(function () { el.classList.remove('rmf'); end(); }, 900); return; }
  lazyPose('back');
  if (W.THREE && T3) { L.lastSpin = '3d'; if (spin3D(dir, T3, end)) return; }
  L.lastSpin = '2d'; spin2D(function () { end(); prep3D(); });
}
/* ---------- חיבור לכפתור העוזר ---------- */
function onMut() {
  if (!el || !host) return; var c = host.classList;
  el.classList.toggle('prs', c.contains('is-press'));
  var a0 = AS();
  if (c.contains('spin') && !spinOn) { var r0 = a0 ? a0.rot : 0; setTimeout(function () { var a1 = AS(); if (a1 && el && el._dir === 0) el._dir = a1.rot < r0 ? -1 : 1; }, 90); el._dir = 0; spin(function () { return el && el._dir || 1; }); }
  if (a0 && a0.peek && !prevPeek && !a0.open && !a0.listen && !a0.think && !trans && want() === 'idle') logo(); prevPeek = !!(a0 && a0.peek);
  var a = AS(), op = !!(a && a.open);
  if (op && !prevOpen && !spinOn && want() === 'idle') create();
  prevOpen = op;
  var w = want();
  if (trans && w !== 'idle' && trans !== 'spin') { clearT(); trans = ''; }
  if (!trans && w !== L.st) apply(w);
}
function mount() {
  var h = D.getElementById('ast9lg'); if (!h || !el) return;
  var w = h.querySelector('.lmw'); if (!w) { w = D.createElement('span'); w.className = 'lmw'; w.setAttribute('aria-hidden', 'true'); h.appendChild(w); }
  if (host !== h || !w.contains(el)) { host = h; w.appendChild(el); h.classList.add('lumi-on');
    if (mo) mo.disconnect(); mo = new MutationObserver(onMut); mo.observe(h, { attributes: true, attributeFilter: ['class'] });
    if (io) { io.disconnect(); io.observe(h); } }
  var s = w.offsetWidth; if (s) el.style.setProperty('--s', s + 'px');
  onMut();
}
function pause() { if (!el) return; var p = !vis || D.hidden; el.classList.toggle('lmp', p); }
function build() {
  if (!D.getElementById('lumicss')) { var st = D.createElement('style'); st.id = 'lumicss'; st.textContent = CSS; D.head.appendChild(st); }
  el = D.createElement('span'); el.className = 'lm'; el.innerHTML = rigHTML(); el.dataset.st = 'idle'; el.dataset.fr = 'idle';
  el.querySelector('.lmf-body').style.backgroundImage = 'url("' + u('body') + '")';
  el.querySelector('.lma-idle').style.backgroundImage = 'url("' + u('a-idle') + '")'; imgs['a-idle'] = 1;
  try { io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis = e.isIntersecting; }); pause(); }); } catch (e) { io = null; }
  D.addEventListener('visibilitychange', pause);
  /* הבית נבנה מחדש לפעמים — מחזירים את לומי לכפתור החדש מיד אחרי הציור */
  try { var o = W.ast9Logo; if (typeof o == 'function' && !o.__lumi) { var wr = function () { var r = o.apply(this, arguments); Promise.resolve().then(mount); return r; }; wr.__lumi = 1; W.ast9Logo = wr; } } catch (e) { }
  setInterval(function () { if (!D.hidden) mount(); }, 1000);
  mount(); requestAnimationFrame(function () { requestAnimationFrame(function () { if (el) el.classList.add('in'); }); });
  blinkLoop();
}
function dec(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(i); }, function () { ok(i); }); }; i.onerror = no; i.src = src; }); }
L.boot = function () {
  if (L.ready || booting) return; booting = 1; L.err = 0;
  if (/[?&]lumi=0\b/.test(location.search)) { booting = 0; return; }
  var to = new Promise(function (ok, no) { setTimeout(function () { no(new Error('timeout')); }, 12000); });
  Promise.race([Promise.all([dec(u('body')), dec(u('a-idle'))]), to]).then(function () {
    booting = 0; L.ready = 1; build();
    /* שאר התנוחות — ברקע, בזמן פנוי */
    var rest = ['a-listen', 'a-speak', 'a-think'], ri = W.requestIdleCallback || function (f) { return setTimeout(f, 300); };
    ri(function () { rest.forEach(function (k) { var i = new Image(); i.src = u(k); }); });
  }, function () { booting = 0; L.err = 1; });
};
L.set = function (s) { if (!el) return; if (s === 'laugh') return laugh(); if (s === 'create') return create(); if (s === 'logo') { trans = ''; return logo(); } if (s === 'spin') return spin(1); clearT(); trans = ''; apply(s); };
L.el = function () { return el; };
L.boot();
})();
