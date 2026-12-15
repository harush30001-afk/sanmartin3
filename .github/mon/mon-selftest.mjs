// בדיקות הקבלה של הבקרה (SPEC_MON_1214 §5, T1–T8) + ממצאי Dot (ANS_MON_1214, MON-QA-01..05) + בדיקות עזר. בלי רשת, בלי סודות אמיתיים, בלי Firebase: הכל מוק.
// ⚠ עותק זהה ב-sanmartin3-src/server/ וב-sanmartin3/.github/mon/. מורץ מ-mon-site.mjs / mon-data.mjs --selftest.
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import * as L from './mon-lib.mjs';

const H = 3600000, NOW = Date.parse('2026-12-14T10:00:00Z'); // יום ב׳, 12:00 שעון ישראל = שעות עבודה
const INDEX = Buffer.from('<html>…\n<!-- v: const APPV=1122 -->\n</html>'); // אותו פורמט כמו index.html:1898 באתר

let ok = 0, bad = 0;
const t = (name, cond, info) => { if (cond) ok++; else { bad++; console.log('✗', name, info === undefined ? '' : JSON.stringify(info)); } };

const res = (status, body = '', hdr = {}) => ({ status, headers: { get: k => hdr[k.toLowerCase()] ?? null }, ok: status >= 200 && status < 300, arrayBuffer: async () => { const b = Buffer.from(body); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, text: async () => String(body), json: async () => JSON.parse(body) });
// fetch מדומה: routes = [[regex, (url, opt) => res | throw]]
function mfetch(routes) {
  const calls = [];
  const f = async (url, opt = {}) => { calls.push({ url, method: opt.method || 'GET' }); for (const [re, h] of routes) if (re.test(url)) return h(url, opt); throw new TypeError('fetch failed'); };
  f.calls = calls; return f;
}
const site = (codes = {}, idx = INDEX) => mfetch([
  [/zen$/, () => res(200, 'ok')],
  [/index\.html/, () => res(codes.index || 200, idx)], [/d\.html/, () => res(codes.d || 200, 'd')], [/sw\.js/, () => res(codes.sw || 200, 'sw')],
]);
const offline = mfetch([]);
// GitHub מדומה: routes = { 'METHOD path-regex': fn(body, path) }
function mgh(routes) {
  const calls = [];
  const g = async (method, path, body, o) => { calls.push({ method, path, body }); for (const [k, h] of Object.entries(routes)) { const [m, re] = [k.split(' ')[0], new RegExp(k.slice(k.indexOf(' ') + 1))]; if (m === method && re.test(path)) return h(body, path, o); } const e = new Error('404'); e.status = 404; throw e; };
  g.calls = calls; return g;
}
const iso = ms => new Date(ms).toISOString();
const brun = (id, conclusion, agoH) => ({ id, conclusion, created_at: iso(NOW - agoH * H - 600000), updated_at: iso(NOW - agoH * H) });
function zip(files, descriptor = false) { // zip קטן לבדיקה (deflate), עם או בלי data descriptor
  const loc = [], cen = []; let off = 0;
  for (const [name, data] of Object.entries(files)) {
    const n = Buffer.from(name), c = deflateRawSync(Buffer.from(data));
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(descriptor ? 8 : 0, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(descriptor ? 0 : c.length, 18); lh.writeUInt32LE(descriptor ? 0 : data.length, 22); lh.writeUInt16LE(n.length, 26);
    const dd = descriptor ? Buffer.alloc(16) : Buffer.alloc(0); if (descriptor) { dd.writeUInt32LE(0x08074b50, 0); dd.writeUInt32LE(c.length, 8); dd.writeUInt32LE(data.length, 12); }
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(8, 10); ch.writeUInt32LE(c.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(n.length, 28); ch.writeUInt32LE(off, 42);
    loc.push(lh, n, c, dd); cen.push(ch, n); off += 30 + n.length + c.length + dd.length;
  }
  const cd = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(cen.length / 2, 8); e.writeUInt16LE(cen.length / 2, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...loc, cd, e]);
}
const sum = p => Object.values(p).reduce((a, b) => a + b, 0);
// r = ריצה (brun) → at = 5 דקות אחרי תחילת הריצה (בתוך החלון); או מזהה בלבד → בלי at (פגום, R3)
const man = (r, paths, extra = {}) => JSON.stringify({ v: 1, run_id: String(typeof r === 'object' ? r.id : r), ...(typeof r === 'object' ? { at: iso(Date.parse(r.created_at) + 300000) } : {}), docs: sum(paths), paths, enc_sha256: 'e'.repeat(64), ...extra });
// GitHub מדומה של ריצות גיבוי + מניפסטים לפי מזהה ריצה. files: { runId: תוכן manifest.json | null (אין artifact) }
const manGh = (files, extraArts = []) => mgh({
  'GET /actions/artifacts\\?': () => ({ artifacts: Object.keys(files).filter(id => files[id] != null).map(id => ({ id: 1000 + +id, name: 'yh-manifest-' + id, workflow_run: { id: +id } })).concat(extraArts) }),
  'GET /artifacts/(\\d+)/zip': (b, path) => { const id = +path.match(/artifacts\/(\d+)\/zip/)[1] - 1000; const c = files[id]; return c === 'BADZIP' ? Buffer.from('not a zip') : zip({ 'manifest.json': c }, id % 2 === 0); },
});
// מריץ את כל הבקרה עם issue מדומה בזיכרון
function world(initialBody) {
  const W = { issue: initialBody == null ? null : { number: 7, title: L.TITLE, state: 'open', body: initialBody, user: { login: L.BOT } }, comments: [], mails: [], created: 0, failRead: false };
  const boom = () => { const e = new Error('x'); e.status = 502; throw e; };
  W.failWrite = 0; W.failComment = 0; W.patches = 0; W.failPatchNo = 0; // מספר הכשלים הבאים שיוזרקו; failPatchNo = מספר ה-PATCH (מצטבר) שייכשל
  W.gh = mgh({
    'GET /issues\\?': () => { if (W.failRead) boom(); return W.issue ? [W.issue] : []; },
    'POST /issues$': b => { if (W.failWrite > 0) { W.failWrite--; boom(); } W.created++; W.issue = { number: 7, title: b.title, state: 'open', body: b.body, user: { login: L.BOT } }; return W.issue; },
    'PATCH /issues/7$': b => { if (W.failWrite > 0) { W.failWrite--; boom(); } W.patches++; if (W.patches === W.failPatchNo) boom(); Object.assign(W.issue, b); return W.issue; },
    'GET /issues/7/comments': () => W.comments.map(body => ({ body, user: { login: L.BOT } })),
    'POST /issues/7/comments': b => { if (W.failComment > 0) { W.failComment--; boom(); } W.comments.push(b.body); return {}; },
  });
  W.mailer = async (s, h) => { W.mails.push({ s, h }); };
  W.go = (checks, now = NOW, extra = {}) => L.runMonitor({ gh: W.gh, repo: 'o/r', where: 'בדיקה', runUrl: 'https://x/run/1', now, runChecks: async () => checks, mailer: W.mailer, log: () => { }, ...extra });
  return W;
}

export async function run() {
  ok = 0; bad = 0;
  const GOODP = { tasks: 500, cl: 300, 'projects/projZQ81/photos': 197, tiny: 3 };
  // ---- T1: האתר מחזיר 500 → M1 נכשל, מתריע ----
  {
    const s = await L.checkSite({ fetch: site({ index: 500 }), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T1 M1 נכשל ב-500', s.M1.s === 'fail', s.M1);
    const W = world(null); const r = await W.go(s, NOW, { requireMail: false, mailer: null });
    t('T1 ציבורי: התראה ב-issue (alerting כולל M1), ה-issue נוצר פעם אחת', W.created === 1 && L.parseState(W.issue.body).alerting.includes('M1') && r.exitCode === 0, r.delivery);
    const W2 = world(null); await W2.go(s);
    t('T1 פרטי: מייל אחד בדיוק', W2.mails.length === 1, W2.mails.length);
    const ok3 = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122\n', now: NOW });
    t('T1 אתר תקין: M1–M3 עברו', ok3.M1.s === 'pass' && ok3.M2.s === 'pass' && ok3.M3.s === 'pass', ok3);
    const down = await L.checkSite({ fetch: mfetch([[/zen$/, () => res(200)]]), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T1 האתר לא עונה אבל יש רשת → נכשל', down.M1.s === 'fail', down.M1);
  }
  // ---- T2 + MON-QA-04: APPV, M3, חלון המתנה לפי פריסה ----
  {
    const s = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', now: NOW });
    t('T2 M2 נכשל', s.M2.s === 'fail' && s.M2.n.live === 1122 && s.M2.n.expected === 1123, s.M2);
    const g = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-build', state: 'success' }, now: NOW });
    t('QA-04 בניית Pages שהושלמה לפני 5 דקות → לא נמדד צפוי, עם מקור הזמן', g.M2.s === 'na' && g.M2.expected && !g.M2.pending && /בניית Pages הושלמה/.test(g.M2.reason), g.M2);
    // R3 (Dot §4.3): חסד רק לפריסה עם סטטוס הצלחה שנצפה. ממתינה / בלי סטטוס = חסד נפרד, מסומן ומוגבל (20 דקות), אף פעם לא הצלחה.
    const gp = await L.checkSite({ fetch: site({}, Buffer.from('<!-- v: const APPV=1122 -->other')), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-deploy', state: 'pending' }, now: NOW });
    t('R3 פריסה ממתינה לפני 5 דקות, תוכן חי שונה → לא נמדד "ממתינה, לא הצלחה" (pending), לא עבר', gp.M2.s === 'na' && gp.M2.pending && /ממתינה, לא אושרה/.test(gp.M2.reason) && /לא הצלחה/.test(gp.M2.reason) && gp.M3.s === 'na' && gp.M3.pending, [gp.M2, gp.M3]);
    const gp2 = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 25 * 60000, src: 'pages-deploy', state: 'pending' }, now: NOW });
    t('R3 פריסה ממתינה 25 דקות → החסד המוגבל נגמר, נכשל', gp2.M2.s === 'fail', gp2.M2);
    const gn = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-deploy' }, now: NOW });
    t('R3 פריסה בלי מצב ידוע → אין חסד, נכשל', gn.M2.s === 'fail', gn.M2);
    const gs = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 25 * 60000, src: 'pages-deploy', state: 'success' }, now: NOW });
    t('R3 פריסה מוצלחת לפני 25 דקות והאתר עדיין ישן → נכשל', gs.M2.s === 'fail', gs.M2);
    const ge = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-build', state: 'errored' }, now: NOW });
    t('QA-04 בניית Pages נכשלה → אין חסד, נכשל', ge.M2.s === 'fail' && /נכשלה/.test(ge.M2.reason), ge.M2);
    const go = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 60 * 60000, src: 'index-commit', state: 'pending' }, now: NOW });
    t('QA-04 פריסה לפני שעה → נכשל', go.M2.s === 'fail', go.M2);
    const h = await L.checkSite({ fetch: site({}, Buffer.from('<!-- v: const APPV=1122 -->x')), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T2 M3 נכשל כשהאתר החי שונה מ-main', h.M3.s === 'fail' && h.M2.s === 'pass', h);
    const ni = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: null, expectedAppv: '1122', now: NOW });
    t('QA-04 אין index.html מ-main ב-checkout → M3 נכשל (לא "לא נמדד")', ni.M3.s === 'fail', ni.M3);
    const d0 = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 77, created_at: iso(NOW - 3 * H) }], 'GET /deployments/77/statuses': () => [{ state: 'success', created_at: iso(NOW - 2.5 * H) }, { state: 'in_progress', created_at: iso(NOW - 3 * H) }], 'GET /pages/builds/latest': () => ({ status: 'built', updated_at: iso(NOW) }) }), 'o/r');
    t('QA-04 deployInfo: קודם פריסת github-pages (זמן ה-success, state=success)', d0.src === 'pages-deploy' && d0.ts === NOW - 2.5 * H && d0.state === 'success', d0);
    const dp = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 79, created_at: iso(NOW - 4 * 60000) }], 'GET /deployments/79/statuses': () => [{ state: 'in_progress', created_at: iso(NOW - 3 * 60000) }], 'GET /pages/builds/latest': () => ({ status: 'built', updated_at: iso(NOW - 2 * 60000) }) }), 'o/r');
    t('R3 deployInfo: פריסה in_progress → pending (לא success, גם כשבניית Pages ישנה built)', dp.state === 'pending' && dp.src === 'pages-deploy' && dp.ts === NOW - 4 * 60000, dp);
    const dn = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 80, created_at: iso(NOW - 4 * 60000) }], 'GET /deployments/80/statuses': () => [] }), 'o/r');
    t('R3 deployInfo: פריסה בלי סטטוס → pending', dn.state === 'pending', dn);
    const de = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 78, created_at: iso(NOW) }], 'GET /deployments/78/statuses': () => [{ state: 'failure', created_at: iso(NOW - 60000) }] }), 'o/r');
    t('QA-04 deployInfo: פריסה שנכשלה מסומנת errored', de.src === 'pages-deploy' && de.state === 'errored', de);
    const d1 = await L.deployInfo(mgh({ 'GET /pages/builds/latest': () => ({ status: 'built', updated_at: iso(NOW - H) }) }), 'o/r');
    t('QA-04 deployInfo: בניית Pages קודמת (built = success)', d1.src === 'pages-build' && d1.ts === NOW - H && d1.state === 'success', d1);
    const d1b = await L.deployInfo(mgh({ 'GET /pages/builds/latest': () => ({ status: 'building', updated_at: iso(NOW - 60000) }) }), 'o/r');
    t('R3 deployInfo: בנייה בתהליך → pending', d1b.state === 'pending', d1b);
    const d2 = await L.deployInfo(mgh({ 'GET /commits\\?path=index.html': () => [{ commit: { committer: { date: iso(NOW - 2 * H) } } }] }), 'o/r');
    t('QA-04 deployInfo: בלי Pages → ה-commit האחרון של index.html, pending (לא הצלחה)', d2.src === 'index-commit' && d2.ts === NOW - 2 * H && d2.state === 'pending', d2);
    const dz = await L.deployInfo(mgh({}), 'o/r');
    t('QA-04 deployInfo: בלי כלום → אין חסד', dz.ts === 0 && dz.state === 'none');
  }
  // ---- T3: M4 ----
  {
    const art = { 'GET /runs/\\d+/artifacts': () => ({ artifacts: [{ name: 'yh-firestore-5', expired: false }] }) };
    t('T3 cancelled → נכשל', (await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'cancelled', 2), brun(4, 'success', 26)], now: NOW })).s === 'fail');
    t('T3 הצלחה לפני 30 שעות → נכשל', (await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'success', 30)], now: NOW })).s === 'fail');
    t('T3 הצלחה לפני 3 שעות + artifact → עבר', (await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'success', 3)], now: NOW })).s === 'pass');
    t('T3 הצלחה בלי artifact → נכשל', (await L.checkBackupRun({ gh: mgh({ 'GET /runs/\\d+/artifacts': () => ({ artifacts: [] }) }), repo: 'o/r', runs: [brun(5, 'success', 3)], now: NOW })).s === 'fail');
    const viaApi = await L.checkBackupRun({ gh: mgh({ 'GET /workflows/backup.yml/runs': () => ({ workflow_runs: [brun(4, 'success', 30), brun(5, 'failure', 1), { id: 6, status: 'in_progress', created_at: iso(NOW) }] }) }), repo: 'o/r', now: NOW });
    t('T3 דרך ה-API: ריצה בתהליך מסוננת, האחרונה שהסתיימה (failure) נבחרת', viaApi.s === 'fail' && /failure/.test(viaApi.reason), viaApi);
  }
  // ---- T4 + MON-QA-03: M5 לפי מזהי ריצה ----
  {
    const prev = { docs: sum(GOODP), paths: GOODP };
    t('T4 0% עובר', L.compareManifests(prev, prev).s === 'pass');
    const d30 = L.compareManifests(prev, { docs: sum(GOODP) - 150, paths: { ...GOODP, tasks: 350 } });
    t('T4 30% באוסף → נכשל', d30.s === 'fail' && /tasks: 500→350/.test(d30.reason), d30);
    t('T4 3→2 באוסף קטן לא מתריע (סף 5)', L.compareManifests(prev, { docs: sum(GOODP) - 1, paths: { ...GOODP, tiny: 2 } }).s === 'pass');
    const P96 = { a: 50, b: 46, v: 4 };
    const dot = L.compareManifests({ docs: 100, paths: P96 }, { docs: 96, paths: { a: 50, b: 46 } });
    t('QA-03 (Dot) אוסף של 4 מסמכים נעלם, 100→96 → מתריע בלי קשר לסף', dot.s === 'fail' && /נעלם/.test(dot.reason), dot);
    t('T4 אוסף חדש וגידול → עובר', L.compareManifests(prev, { docs: sum(GOODP) + 100, paths: { ...GOODP, newc: 100 } }).s === 'pass');
    const r20 = brun(20, 'success', 2), r19 = brun(19, 'success', 26), runs = [r20, r19];
    const viaZip = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, { ...GOODP, tasks: 350 }) }), repo: 'o/r', runs, now: NOW });
    t('T4 דרך artifact לפי run id → נכשל', viaZip.s === 'fail', viaZip);
    const viaOk = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP) }), repo: 'o/r', runs, now: NOW });
    t('T4 דרך artifact, 0% → עבר', viaOk.s === 'pass', viaOk);
    const nonNum = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: JSON.stringify({ v: 1, run_id: '20', at: iso(NOW - 2 * H - 300000), enc_sha256: 'e'.repeat(64), docs: 'x', paths: { tasks: 'many' } }) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 (Dot) ספירות לא מספריות → נכשל, לא עבר', nonNum.s === 'fail' && /פגום/.test(nonNum.reason), nonNum);
    const neg = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, { ...GOODP, tasks: -5 }) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 ספירה שלילית → נכשל', neg.s === 'fail', neg);
    const mism = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r19, GOODP) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 run_id לא תואם → נכשל', mism.s === 'fail' && /run_id/.test(mism.reason), mism);
    const corrupt = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: 'BADZIP' }), repo: 'o/r', runs, now: NOW });
    t('QA-03 zip פגום → נכשל', corrupt.s === 'fail', corrupt);
    const missing = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: null }), repo: 'o/r', runs, now: NOW });
    t('QA-02/03 הגיבוי האחרון הצליח בלי מניפסט (היו קודם) → נכשל, לא השוואה ישנה', missing.s === 'fail' && /אין לו מניפסט/.test(missing.reason), missing);
    // R3 (Dot §4.2 / §6): "לא נמדד צפוי" פג. MANIFEST_SINCE + חלון התחלה של 2 גיבויים מוצלחים.
    const first = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 3 * H) });
    t('R3 עוד אף מניפסט, גיבוי 1/2 מאז MANIFEST_SINCE → לא נמדד צפוי (חלון התחלה)', first.s === 'na' && first.expected && /1\/2/.test(first.reason), first);
    const expired = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 40 * H) });
    t('R3 (Dot) שני גיבויים אחרי הסף בלי מניפסט → נכשל, לא "לפני לילה ראשון"', expired.s === 'fail' && /חלון ההתחלה נגמר/.test(expired.reason) && !expired.expected, expired);
    const noSince = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs, now: NOW });
    t('R3 בלי MANIFEST_SINCE אין חלון התחלה בכלל → אין מניפסט = נכשל', noSince.s === 'fail', noSince);
    const owed = await L.checkManifest({ gh: manGh({ 20: man(r20, GOODP) }), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 40 * H) });
    t('R3 מניפסט רק לגיבוי האחרון, הלילה הקודם (אחרי הסף) בלי → נכשל, לא צפוי', owed.s === 'fail' && owed.n.owed === 1, owed);
    const owed0 = await L.checkManifest({ gh: manGh({ 20: man(r20, GOODP) }), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 3 * H) });
    t('R3 הלילה הקודם היה לפני הסף → לא נמדד צפוי (חלון התחלה)', owed0.s === 'na' && owed0.expected, owed0);
    // R3: זמן המניפסט (at) נבדק מול חלון הריצה
    const atOut = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP, { at: iso(NOW - 10 * H) }) }), repo: 'o/r', runs, now: NOW });
    t('R3 (Dot) at מחוץ לחלון הריצה → נכשל', atOut.s === 'fail' && /מחוץ לחלון/.test(atOut.reason), atOut);
    const atBad = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP, { at: 'yesterday' }) }), repo: 'o/r', runs, now: NOW });
    t('R3 (Dot) at לא תקין → נכשל', atBad.s === 'fail' && /at/.test(atBad.reason), atBad);
    const atNone = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(20, GOODP) }), repo: 'o/r', runs, now: NOW });
    t('R3 at חסר → נכשל', atNone.s === 'fail', atNone);
    const noEnc = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP, { enc_sha256: undefined }) }), repo: 'o/r', runs, now: NOW });
    t('R3 (Dot §4.5) שלב המניפסט נקטע (אין enc_sha256) → M5 נכשל ומסמן מה חסר', noEnc.s === 'fail' && /enc_sha256/.test(noEnc.reason), noEnc);
    const atPrev = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP, { at: iso(NOW - 2 * H) }), 20: man(r20, GOODP) }), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 40 * H) });
    t('R3 מניפסט קודם עם at של ריצה אחרת (הועתק) → לא משמש להשוואה, נכשל', atPrev.s === 'fail', atPrev);
    const stale = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP) }), repo: 'o/r', runs: [brun(20, 'success', 30), brun(19, 'success', 54)], now: NOW });
    t('QA-03 הגיבוי המוצלח האחרון ישן (30 שעות) → נכשל', stale.s === 'fail', stale);
    const s20 = brun(20, 'success', 2), s19 = brun(19, 'success', 3), s18 = brun(18, 'success', 26);
    const same = await L.checkManifest({ gh: manGh({ 18: man(s18, GOODP), 19: man(s19, { ...GOODP, tasks: 100 }), 20: man(s20, GOODP) }), repo: 'o/r', runs: [s20, s19, s18], now: NOW });
    t('QA-03 שתי ריצות באותו לילה: משווה ללילה הקודם (18), לא ל-19', same.s === 'pass' && same.n.prevDocs === sum(GOODP), same);
    const rerunNoMan = await L.checkManifest({ gh: manGh({ 18: man(s18, GOODP), 19: man(s19, GOODP) }), repo: 'o/r', runs: [s20, s19, s18], now: NOW });
    t('R3 (Dot) ריצה חוזרת באותו לילה בלי מניפסט → נכשל (לא נופל למניפסט של הריצה הקודמת)', rerunNoMan.s === 'fail', rerunNoMan);
    const onlySame = await L.checkManifest({ gh: manGh({ 19: man(s19, GOODP), 20: man(s20, GOODP) }), repo: 'o/r', runs: [s20, s19], now: NOW, manifestSince: iso(NOW - 4 * H) });
    t('QA-03 רק ריצות מאותו לילה (אחרי הסף) → לא נמדד צפוי, לא עבר', onlySame.s === 'na' && onlySame.expected, onlySame);
    const art = await L.checkManifest({ gh: manGh({ 19: man(r19, GOODP), 20: man(r20, GOODP) }, [{ id: 5000, name: 'yh-manifest-21', workflow_run: { id: 21 } }]), repo: 'o/r', runs, now: NOW });
    t('QA-03 מניפסט של ריצה אחרת לא נבחר', art.s === 'pass', art);
    const hist = await L.checkManifest({ gh: mgh({ 'GET /actions/artifacts\\?': () => { const e = new Error('x'); e.status = 503; throw e; } }), repo: 'o/r', runs, now: NOW, manifestSince: iso(NOW - 40 * H) });
    t('R3 (Dot) היסטוריה לא זמינה → לא נמדד חולף (לא צפוי, מתריע אחרי 2 ברצף)', hist.s === 'na' && !hist.expected && /לא זמינה/.test(hist.reason), hist);
    const Wh = world(null); await Wh.go({ M5: hist }); await Wh.go({ M5: hist }, NOW + 3 * H);
    t('R3 היסטוריה לא זמינה 2 ריצות ברצף → מתריע (מייל)', Wh.mails.length === 1 && /M5/.test(Wh.mails[0].s), Wh.mails.map(m => m.s));
    const E64 = 'e'.repeat(64);
    t('QA-03 manifestProblem: תקין → null', L.manifestProblem({ v: 1, run_id: '1', enc_sha256: E64, docs: 5, paths: { a: 5 } }, 1) === null);
    t('QA-03 manifestProblem: שלילי עם סכום תואם → פגום', L.manifestProblem({ v: 1, run_id: '1', enc_sha256: E64, docs: 3, paths: { a: 5, b: -2 } }, 1) !== null);
    t('QA-03 manifestProblem: מחרוזת מספרית → פגום', L.manifestProblem({ v: 1, run_id: '1', enc_sha256: E64, docs: 5, paths: { a: '5' } }, 1) !== null);
    t('QA-03 manifestProblem: סכום ≠ docs', L.manifestProblem({ v: 1, run_id: '1', enc_sha256: E64, docs: 5, paths: { a: 3 } }, 1) !== null);
  }
  // ---- T5: M6 ----
  {
    const g = log => mgh({ 'GET /runs/9/jobs': () => ({ jobs: [{ id: 91 }] }), 'GET /jobs/91/logs': () => log });
    t('T5 RESOURCE_EXHAUSTED → נכשל', (await L.checkQuota({ gh: g('Error: 8 RESOURCE_EXHAUSTED: Quota exceeded.'), repo: 'o/r', runs: [brun(9, 'failure', 2)], now: NOW })).s === 'fail');
    t('T5 "docs":429 לא נחשב מכסה', (await L.checkQuota({ gh: g('{"docs":429}\nError: timeout'), repo: 'o/r', runs: [brun(9, 'failure', 2)], now: NOW })).s === 'pass');
    const q3 = await L.checkQuota({ gh: mgh({}), repo: 'o/r', runs: [brun(9, 'success', 2)], now: NOW });
    t('T5 אין ריצה שנכשלה → עבר (עם הסבר)', q3.s === 'pass' && /לא מדידת מכסה/.test(q3.reason), q3);
    t('T5 יומן לא זמין → לא נמדד', (await L.checkQuota({ gh: mgh({ 'GET /runs/9/jobs': () => ({ jobs: [{ id: 91 }] }) }), repo: 'o/r', runs: [brun(9, 'cancelled', 2)], now: NOW })).s === 'na');
  }
  // ---- T6 + MON-QA-01: לא נמדד ----
  {
    const s = await L.checkSite({ fetch: offline, base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T6 אין רשת → M1–M3 לא נמדד (חולף, לא צפוי)', ['M1', 'M2', 'M3'].every(k => s[k].s === 'na' && !s[k].expected), s);
    t('T6 אין expected_appv → M2 נכשל (דטרמיניסטי)', (await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: null, now: NOW })).M2.s === 'fail');
    const thr = mgh({});
    t('T6 GitHub לא זמין → M4 לא נמדד', (await L.checkBackupRun({ gh: thr, repo: 'o/r', now: NOW })).s === 'na');
    t('T6 GitHub לא זמין → M5 לא נמדד', (await L.checkManifest({ gh: thr, repo: 'o/r', now: NOW })).s === 'na');
    t('T6 GitHub לא זמין → M6 לא נמדד', (await L.checkQuota({ gh: thr, repo: 'o/r', now: NOW })).s === 'na');
    const noRo = await L.checkSync({ fetch: offline, saJson: '', now: NOW });
    t('R3 (QA-05) אין FIREBASE_SA_RO → "לא נמדד – חסר חשבון קריאה", מתריע מיד (לא שקט, בלי נפילה ל-FIREBASE_SA)', noRo.s === 'na' && noRo.alert && /חסר חשבון קריאה/.test(noRo.reason) && /FIREBASE_SA_RO/.test(noRo.reason), noRo);
    const Wro = world(null); const rro = await Wro.go({ M7: noRo });
    t('R3 חסר חשבון קריאה → מייל כבר בריצה הראשונה, M7 ב-alerting', Wro.mails.length === 1 && rro.state.alerting.includes('M7'), rro.state.alerting);
    const sa0 = JSON.stringify({ client_email: 'a@b', private_key: generateKeyPairSync('rsa', { modulusLength: 1024 }).privateKey.export({ type: 'pkcs8', format: 'pem' }), project_id: 'p' });
    const m7na = await L.checkSync({ fetch: offline, saJson: sa0, now: NOW });
    t('T6 אין רשת ל-Firestore → M7 לא נמדד חולף', m7na.s === 'na' && !m7na.expected, m7na);
    t('T6 אין מצב קודם → M8 לא נמדד צפוי', L.checkLive(null, NOW, 3).s === 'na' && L.checkLive(null, NOW, 3).expected);
    t('T6 M8 פער 5 שעות → נכשל; שעה → עבר', L.checkLive(iso(NOW - 5 * H), NOW, 3).s === 'fail' && L.checkLive(iso(NOW - H), NOW, 3).s === 'pass');
    t('QA-03 (Dot) heartbeat עם תאריך לא תקין → נכשל, לא עבר', L.checkLive('not-a-date', NOW, 3).s === 'fail' && L.checkLive(12345, NOW, 3).s === 'fail');
    t('QA-03 heartbeat בעתיד → נכשל', L.checkLive(iso(NOW + 5 * H), NOW, 3).s === 'fail');
    // לא נמדד חולף מתריע רק אחרי naLimit ברצף; צפוי לעולם לא
    const W = world(null); const na = { M7: { s: 'na', reason: 'רשת' }, M5: { s: 'na', reason: 'לילה ראשון', expected: true } };
    await W.go(na); t('QA-01 לא נמדד חולף, ריצה 1 → בלי מייל', W.mails.length === 0);
    await W.go(na, NOW + 3 * H); t('QA-01 לא נמדד חולף, ריצה 2 ברצף → מייל על M7 בלבד', W.mails.length === 1 && /M7/.test(W.mails[0].s) && !/M5/.test(W.mails[0].s), W.mails.map(m => m.s));
    t('QA-01 na_streak נשמר ב-JSON', L.parseState(W.issue.body).na_streak.M7 === 2 && L.parseState(W.issue.body).na_streak.M5 === 0);
  }
  // ---- T7: dedupe + מסירה ----
  {
    const W = world(null);
    const f = { M1: { s: 'fail', reason: 'x' }, M2: { s: 'fail', reason: 'y' } };
    await W.go(f); t('T7 שני סוגי כשל באותה ריצה → מייל אחד', W.mails.length === 1 && /M1, M2/.test(W.mails[0].s), W.mails.map(m => m.s));
    await W.go(f, NOW + H); await W.go(f, NOW + 2 * H);
    t('T7 אותו כשל בעוד שתי ריצות באותו יום → מייל אחד, תגובה אחת', W.mails.length === 1 && W.comments.length === 1, [W.mails.length, W.comments.length]);
    await W.go({ ...f, M3: { s: 'fail', reason: 'z' } }, NOW + 3 * H);
    t('T7 סוג חדש באותו יום → מייל רק עליו', W.mails.length === 2 && /M3/.test(W.mails[1].s) && !/M1/.test(W.mails[1].s), W.mails.map(m => m.s));
    await W.go(f, NOW + 24 * H); t('T7 למחרת → מייל שוב', W.mails.length === 3);
    await W.go({ M1: { s: 'pass', reason: 'ok' }, M2: { s: 'fail', reason: 'y' } }, NOW + 25 * H);
    t('T7 חזרה לתקינות → תגובה "חזר", בלי מייל', W.mails.length === 3 && /חזר לתקינות/.test(W.comments.at(-1)));
    t('T7 issue אחד', W.created === 1);
    const W2 = world(null); let n = 0; W2.mailer = async () => { n++; if (n === 1) throw new Error('smtp'); };
    const r1 = await W2.go(f); await W2.go(f, NOW + H); await W2.go(f, NOW + 2 * H);
    t('T7 מייל שנכשל נשלח שוב; התגובה לא חוזרת', n === 2 && W2.comments.length === 1, [n, W2.comments.length]);
    t('QA-01 מייל נכשל + issue נכתב → יציאה 0, ו-MAIL ברשימת ההתראות', r1.exitCode === 0 && r1.delivery.mail === 'failed' && r1.state.alerting.includes('MAIL'), r1.delivery);
    // MON-QA-01: כל נתיבי המסירה נכשלו → יציאה 1
    const W3 = world(null); W3.failRead = true; W3.mailer = async () => { throw new Error('smtp'); };
    const r3 = await W3.go(f); t('QA-01 (Dot) מייל נכשל וגם issue נכשל → יציאה 1', r3.exitCode === 1, r3.delivery);
    const W4 = world(null); W4.failRead = true; const r4 = await W4.go(f);
    t('R3 (Dot §4.1) issue לא נקרא אבל המייל נמסר → יציאה 1, "מייל נמסר, תיאום לא זמין", בלי issue כפול', r4.exitCode === 1 && /^מייל התקבל ב-SMTP \(הגעה לתיבה לא מאומתת\), תיאום לא זמין/.test(r4.verdict) && /לא ודאי/.test(r4.verdict) && W4.mails.length === 1 && W4.created === 0, [r4.delivery, r4.verdict]);
    t('R3 מייל נכשל + issue נכתב → "תיאום נכתב"', r1.verdict === 'תיאום נכתב');
    // R3 (Dot מקרה 1): כל הבדיקות עברו אבל PATCH של גוף ה-issue נכשל → לא ירוק
    const okAll = { M4: { s: 'pass', reason: 'ok' }, M5: { s: 'pass', reason: 'ok' }, M8: { s: 'pass', reason: 'ok' } };
    const Wg = world(null); await Wg.go(okAll); const body0 = Wg.issue.body; Wg.failWrite = 1; let smg = ''; const lg = [];
    const rg = await Wg.go(okAll, NOW + H, { summary: x => { smg += x; }, log: x => lg.push(x) });
    t('R3 (Dot) הכל עבר אבל PATCH הגוף נכשל → יציאה 1, issue=failed, הגוף הישן לא השתנה', rg.exitCode === 1 && rg.delivery.issue === 'failed' && Wg.issue.body === body0, rg.delivery);
    t('R3 ... ואין "תקין" בפלט: הפסק "מייל לא נמסר, תיאום לא זמין"', rg.verdict === 'מייל לא נשלח, תיאום לא זמין' && /תיאום לא זמין/.test(smg) && lg.some(x => /יציאה=1/.test(x)), [rg.verdict, smg.slice(0, 120)]);
    const Wg2 = world(null); await Wg2.go(okAll); Wg2.failWrite = 1;
    const rg2 = await Wg2.go({ ...okAll, M4: { s: 'fail', reason: 'x' } }, NOW + H);
    t('R3 (Dot) כשל + מייל נמסר + PATCH נכשל → יציאה 1 ו"מייל נמסר, תיאום לא זמין"', rg2.exitCode === 1 && /^מייל התקבל ב-SMTP/.test(rg2.verdict) && /לא ודאי/.test(rg2.verdict) && Wg2.mails.length === 1, [rg2.verdict, rg2.delivery]);
    // R3 (Dot מקרה 2): חותמות רק אחרי הצלחה; תגובה שנכשלה נשלחת שוב באותו יום, רק היא
    const Wc = world(null); Wc.failComment = 1;
    const rc1 = await Wc.go(f);
    const Jc = L.parseState(Wc.issue.body);
    t('R3 (Dot) הגוף נכתב, התגובה נדחתה → יציאה 0, "תגובה נכשלה", commented לא נחתם, delivery.comment=failed ב-JSON', rc1.exitCode === 0 && /תגובה נכשלה/.test(rc1.verdict) && !Jc.commented.M1 && Jc.delivery.comment === 'failed' && Jc.attempts.comment.result === 'failed' && Wc.comments.length === 0, [rc1.verdict, Jc.delivery, Jc.commented]);
    const rc2 = await Wc.go(f, NOW + H);
    const Jc2 = L.parseState(Wc.issue.body);
    t('R3 (Dot) הריצה הבאה באותו יום: רק התגובה נשלחת שוב (מייל לא), ונחתמת אחרי הצלחה', Wc.comments.length === 1 && Wc.mails.length === 1 && Jc2.commented.M1 === L.ilDate(NOW) && Jc2.delivery.comment === 'ok' && rc2.verdict === 'תיאום נכתב', [Wc.comments.length, Wc.mails.length, Jc2.commented]);
    await Wc.go(f, NOW + 2 * H);
    t('R3 ... והריצה שאחריה לא שולחת שוב', Wc.comments.length === 1 && Wc.mails.length === 1);
    const Wm = world(null); let mn = 0; Wm.mailer = async () => { mn++; if (mn === 1) throw new Error('smtp'); };
    await Wm.go(f); const Jm = L.parseState(Wm.issue.body);
    t('R3 מייל שנכשל: mailed לא נחתם, attempts.mail=failed ב-JSON; התגובה כן נמסרה', !Jm.mailed.M1 && Jm.attempts.mail.result === 'failed' && Jm.commented.M1 && Wm.comments.length === 1, Jm);
    await Wm.go(f, NOW + H);
    t('R3 ... בריצה הבאה רק המייל נשלח שוב (בלי תגובה כפולה)', mn === 2 && Wm.comments.length === 1 && L.parseState(Wm.issue.body).mailed.M1 === L.ilDate(NOW));
    // "חזר לתקינות" שנכשל נשמר ונשלח שוב
    const Wv = world(null); await Wv.go(f); Wv.failComment = 1;
    await Wv.go({ M1: { s: 'pass', reason: 'ok' }, M2: { s: 'pass', reason: 'ok' } }, NOW + H);
    const Jv = L.parseState(Wv.issue.body);
    await Wv.go({ M1: { s: 'pass', reason: 'ok' }, M2: { s: 'pass', reason: 'ok' } }, NOW + 2 * H);
    t('R3 תגובת "חזר" שנכשלה נשמרת (recovered_pending) ונשלחת בריצה הבאה, פעם אחת', Jv.recovered_pending.includes('M1') && Wv.comments.filter(c => /חזר לתקינות/.test(c)).length === 1 && L.parseState(Wv.issue.body).recovered_pending.length === 0, [Jv.recovered_pending, Wv.comments]);
    const W5 = world(null); W5.failRead = true; const r5 = await W5.go(f, NOW, { mailer: null });
    t('QA-01 פרטי בלי מייל מוגדר וה-issue נכשל → יציאה 1', r5.exitCode === 1);
    const W6 = world(null); W6.failRead = true; const r6 = await W6.go({ M1: { s: 'pass', reason: 'ok' } }, NOW, { mailer: null, requireMail: false });
    t('QA-01 ציבורי: ה-issue לא נקרא → יציאה 1 גם בלי כשל', r6.exitCode === 1);
    const W6b = world(null); W6b.failWrite = 1; const r6b = await W6b.go({ M1: { s: 'pass', reason: 'ok' } }, NOW, { mailer: null, requireMail: false });
    t('R3 ציבורי: יצירת ה-issue נכשלה → יציאה 1, "תיאום לא זמין"', r6b.exitCode === 1 && /תיאום לא זמין/.test(r6b.verdict), r6b.verdict);
    const W7 = world(null); const r7 = await W7.go(f, NOW, { mailer: null, requireMail: false });
    t('QA-01 ציבורי: כשל שדווח ב-issue → יציאה 0', r7.exitCode === 0 && r7.delivery.issue === 'ok');
    // "חזר לתקינות" רק אחרי התראה אמיתית
    const Wr = world(null);
    await Wr.go({ M2: { s: 'na', reason: 'חלון פריסה', expected: true }, M7: { s: 'na', reason: 'רשת' } });
    await Wr.go({ M2: { s: 'pass', reason: 'ok' }, M7: { s: 'pass', reason: 'ok' } }, NOW + H);
    t('T7 לא נמדד צפוי/חולף בודד → עבר: בלי תגובת "חזר"', Wr.comments.length === 0, Wr.comments);
    await Wr.go({ M2: { s: 'fail', reason: 'x' }, M7: { s: 'pass', reason: 'ok' } }, NOW + 2 * H);
    await Wr.go({ M2: { s: 'pass', reason: 'ok' }, M7: { s: 'pass', reason: 'ok' } }, NOW + 3 * H);
    await Wr.go({ M2: { s: 'pass', reason: 'ok' }, M7: { s: 'pass', reason: 'ok' } }, NOW + 4 * H);
    t('T7 התראה → עבר: תגובת "חזר" אחת בדיוק', Wr.comments.filter(c => /חזר לתקינות/.test(c)).length === 1, Wr.comments);
    const W8 = world(L.renderBody({ v: 1, last_run: iso(NOW - H), next_due_by: iso(NOW), run_url: 'u', alerting: [], checks: {}, mailed: {}, commented: {}, na_streak: {} })); W8.issue.state = 'closed';
    await W8.go({ M1: { s: 'pass', reason: 'ok' } }); t('T7 issue סגור נפתח מחדש', W8.issue.state === 'open' && W8.created === 0);
  }
  // ---- MON-QA-05: ערוץ התיאום, מזהים, issue מזויף, הפניה, ציבורי→פרטי ----
  {
    // ערוץ התיאום נכתב ונקרא בקורא עצמאי, גם כשהמייל נכשל
    const W = world(null); W.mailer = async () => { throw new Error('smtp'); };
    await W.go({ M4: { s: 'fail', reason: 'x' }, M8: { s: 'pass', reason: 'ok' } });
    const blk = W.issue.body.split('<!-- mon-state -->')[1].match(/```json\n([\s\S]*?)\n```/)[1];
    const J = JSON.parse(blk);
    t('QA-05 ערוץ התיאום: JSON נכתב ונקרא בקורא עצמאי למרות כשל מייל', J.v === 1 && J.alerting.includes('M4') && J.alerting.includes('MAIL') && J.delivery.mail === 'failed' && Date.parse(J.next_due_by) > Date.parse(J.last_run), J);
    t('QA-05 last_run גם כשורה פשוטה מחוץ לבלוק', /^last_run: \d{4}-/m.test(W.issue.body));
    t('QA-03 parseState: מצב עם טיפוסים שגויים → bad', L.parseState(L.renderBody({ v: 1, last_run: 5, checks: {} })).bad === true && L.parseState('<!-- mon-state -->\n```json\n{oops\n```').bad === true);
    // issue מזויף
    const fake = { number: 99, title: L.TITLE, state: 'open', user: { login: 'someone' }, body: 'x' };
    const real = { number: 5, title: L.TITLE, state: 'open', user: { login: L.BOT }, body: 'x' };
    t('QA-05 issue של משתמש אחר באותו שם לא נבחר', (await L.findIssue(mgh({ 'GET /issues\\?': () => [fake] }), 'o/r')) === null);
    const gq = mgh({ 'GET /issues\\?': () => [] }); await L.findIssue(gq, 'o/r');
    t('QA-05 findIssue ממיין לפי עדכון אחרון (לא נופל מהעמוד הראשון כשיש הרבה PR)', /sort=updated/.test(gq.calls[0].path) && /state=all/.test(gq.calls[0].path), gq.calls[0].path);
    t('QA-05 issue של הבוט נבחר', (await L.findIssue(mgh({ 'GET /issues\\?': () => [fake, real] }), 'o/r')).number === 5);
    // הפניה (302) לא מעבירה טוקן — בדיקה מבודדת ברמת fetch
    const f = mfetch([[/api\.github\.com\/.*\/logs/, () => res(302, '', { location: 'https://blob.example/x?sig=1' })], [/blob\.example/, () => res(200, 'LOG')]]);
    const calls = []; const f2 = async (u, o = {}) => { calls.push({ u, auth: !!(o.headers && o.headers.authorization), redirect: o.redirect }); return f(u, o); };
    const txt = await L.makeGh(f2, 'TKN')('GET', '/repos/o/r/actions/jobs/1/logs', null, { raw: 'text' });
    t('QA-05 302 נעקב ידנית, בלי Authorization לאחסון החיצוני', txt === 'LOG' && calls.length === 2 && calls[0].auth && !calls[1].auth && calls[0].redirect === 'manual', calls);
    // ציבורי → פרטי: אימות נתונים לא אמינים
    const pubSt = { v: 1, last_run: iso(NOW), alerting: ['M1', 'M9', 'X<script>', 'M2'], checks: { M1: { s: 'fail', reason: 'קודים <b>500</b> | `x`' }, M2: { s: 'pass', reason: 'ok' } } };
    const pa = L.publicAlerts(pubSt);
    t('QA-05 התראות ציבוריות: רק M1–M3 במצב כשל, מנוקות', Object.keys(pa).join() === 'P.M1' && !/[<>|`]/.test(pa['P.M1'].reason), pa);
    t('QA-05 מצב ציבורי פגום → אין התראות מזויפות', Object.keys(L.publicAlerts({ bad: true })).length === 0);
    const Wp = world(null); await Wp.go(L.publicPart(pubSt, NOW + H));
    t('QA-05 כשל ציבורי טרי נשלח במייל מהפרטי (P.M1)', Wp.mails.length === 1 && /P\.M1/.test(Wp.mails[0].s), Wp.mails.map(m => m.s));
    // R3 (Dot §6.3, M8P): 3 שעות = אזהרת פיילוט, 6 = הסלמה; מצב ישן = "מצב ידוע אחרון (גיל X)", לא כשל נוכחי
    const p1 = L.publicPart(pubSt, NOW + H);
    t('R3 מצב ציבורי בן שעה → M8P/M8PX עברו, P.M1 כשל נוכחי', p1.M8P.s === 'pass' && p1.M8PX.s === 'pass' && p1['P.M1'].s === 'fail', p1);
    const p4 = L.publicPart(pubSt, NOW + 4 * H);
    t('R3 (Dot) 4 שעות → M8P "אזהרת פיילוט: הבקרה הציבורית לא דיווחה", לא "האתר נפל"; M8PX עוד לא', p4.M8P.s === 'fail' && /אזהרת פיילוט: הבקרה הציבורית לא דיווחה/.test(p4.M8P.reason) && /לא אומר שהאתר נפל/.test(p4.M8P.reason) && p4.M8PX.s === 'pass', [p4.M8P, p4.M8PX]);
    t('R3 (Dot) מצב ישן: P.M1 = "מצב ידוע אחרון (גיל 4 שעות)", לא נמדד צפוי, לא כשל נוכחי', p4['P.M1'].s === 'na' && p4['P.M1'].stale && p4['P.M1'].expected && /^מצב ידוע אחרון \(גיל 4 שעות\)/.test(p4['P.M1'].reason), p4['P.M1']);
    const p7 = L.publicPart(pubSt, NOW + 7 * H);
    t('R3 (Dot) 7 שעות → M8PX הסלמה', p7.M8PX.s === 'fail' && /הסלמה/.test(p7.M8PX.reason), p7.M8PX);
    const Ws = world(null); const rs = await Ws.go(p4, NOW + 4 * H);
    t('R3 מצב ציבורי ישן → המייל על M8P בלבד, לא על P.M1', Ws.mails.length === 1 && /M8P/.test(Ws.mails[0].s) && !/P\.M1/.test(Ws.mails[0].s) && !rs.state.alerting.includes('P.M1'), Ws.mails.map(m => m.s));
    const prr = L.publicPart(null, NOW, { readErr: 502 });
    t('R3 (Dot) קריאת המצב הציבורי נכשלה → "אובדן ניטור ציבורי", לא נמדד חולף, בלי P.*', prr.M8P.s === 'na' && !prr.M8P.expected && /אובדן ניטור ציבורי/.test(prr.M8P.reason) && !Object.keys(prr).some(k => k.startsWith('P.')), prr);
    const prr2 = L.publicPart(null, NOW, { readErr: 502, lastAgeH: 7.2 });
    t('R3 קריאה נכשלת עם גיל ידוע 7.2 שעות → גיל מדווח, M8PX הסלמה', /7\.2 שעות/.test(prr2.M8P.reason) && prr2.M8PX.s === 'fail', prr2);
    const Wq = world(null); await Wq.go(prr); await Wq.go(prr, NOW + 3 * H);
    t('R3 קריאה ציבורית נכשלת 2 ריצות ברצף → מתריע על M8P', Wq.mails.length === 1 && /M8P/.test(Wq.mails[0].s), Wq.mails.map(m => m.s));
    t('R3 מצב ציבורי פגום / זמן בעתיד → M8P נכשל', L.publicPart({ bad: true }, NOW).M8P.s === 'fail' && L.publicPart({ v: 1, last_run: iso(NOW + 5 * H), checks: {} }, NOW).M8P.s === 'fail');
    // אין מזהי רשומות/תוכן באף פלט
    const q20 = brun(20, 'success', 2), q19 = brun(19, 'success', 26), runs = [q20, q19];
    const P1 = { 'projects/projZQ81/tasks': 50, 'projects/projZQ81/photos': 40, 'pii/*/tn': 30, cl: 20 };
    const m5 = await L.checkManifest({ gh: manGh({ 19: man(q19, P1), 20: man(q20, { 'projects/projZQ81/tasks': 50, 'pii/*/tn': 30, cl: 20 }) }), repo: 'o/r', runs, now: NOW });
    const logs = []; let sm = ''; const Wl = world(null);
    await Wl.go({ M5: m5 }, NOW, { log: x => logs.push(x), summary: x => { sm += x; } });
    const blob = [Wl.issue.body, ...Wl.comments, ...Wl.mails.map(m => m.s + m.h), sm, ...logs].join('\n');
    t('QA-05 אוסף שנעלם מדווח, בלי מזהה הפרויקט באף פלט', m5.s === 'fail' && /projects\/\*\/photos/.test(blob) && !blob.includes('projZQ81'), blob.slice(0, 300));
  }
  // ---- R4 (Dot ANS_MON_1214_R3 §4): 5 החריגות + שער + דמה ----
  {
    const f = { M1: { s: 'fail', reason: 'x' } };
    // (1+2) תגובה נמסרה, אישור המסירה בגוף נכשל → ריצה אדומה, הגוף נשאר pending; הבודק מתריע; הריצה הבאה לא משכפלת (סימון אירוע)
    const W = world(null); W.failPatchNo = 1; // PATCH ראשון = אישור המסירה (הגוף נוצר ב-POST)
    const r1 = await W.go(f); const J1 = L.parseState(W.issue.body);
    t('R4 (Dot) תגובה נמסרה, אישור לא נכתב → יציאה 1, "תיאום חלקי", הגוף נשאר comment=pending עם comment_since', r1.exitCode === 1 && /תיאום חלקי/.test(r1.verdict) && J1.delivery.comment === 'pending' && J1.delivery.comment_since && W.comments.length === 1, [r1.verdict, J1.delivery]);
    const v1 = L.watchVerdict('o/r', W.issue, J1, NOW + 30 * 60000);
    t('R4 (Dot חריגה 1) הבודק: pending בן 30 דקות → בעיה, גם כשהגוף נכתב וה-next_due_by לא עבר', !v1.ok && v1.problems.some(x => /pending/.test(x)), v1);
    t('R4 הבודק: pending בן 5 דקות (ריצה באמצע) → עוד לא בעיה', L.watchVerdict('o/r', W.issue, J1, NOW + 5 * 60000).ok);
    const r2 = await W.go(f, NOW + H);
    t('R4 (Dot חריגה 2) הריצה הבאה: סימון האירוע נמצא → אין תגובה כפולה, commented נחתם, ok-verified', W.comments.length === 1 && L.parseState(W.issue.body).commented.M1 === L.ilDate(NOW) && L.parseState(W.issue.body).delivery.comment === 'ok-verified' && r2.exitCode === 0, [W.comments.length, L.parseState(W.issue.body).delivery]);
    t('R4 כל שורת תגובה נושאת סימון אירוע', /<!-- mon-evt:M1@\d{4}-\d\d-\d\d -->/.test(W.comments[0]), W.comments[0]);
    // (3) תאריכים: עתיד, יעד לפני הדופק, טווח ארוך
    const st = (lr, nd) => ({ v: 1, last_run: iso(lr), next_due_by: iso(nd), checks: {}, delivery: { issue: 'ok', comment: 'not-needed' } });
    const fut = L.watchVerdict('o/r', { number: 1 }, st(NOW + 365 * 24 * H, NOW + 365 * 24 * H + 7 * H), NOW);
    t('R4 (Dot חריגה 3) last_run ו-next_due_by תקינים תחבירית אבל שנה בעתיד → נכשל (לא ok וגיל שלילי)', !fut.ok && fut.problems.some(x => /בעתיד/.test(x)), fut);
    t('R4 next_due_by לפני last_run → נכשל', !L.watchVerdict('o/r', { number: 1 }, st(NOW - H, NOW - 2 * H), NOW).ok);
    const span = L.watchVerdict('o/r', { number: 1 }, st(NOW - H, NOW + 30 * 24 * H), NOW);
    t('R4 טווח של 30 יום → נכשל "טווח לא סביר"', !span.ok && span.problems.some(x => /טווח/.test(x)), span);
    // כל כלל לבד (בלי שכלל אחר יתפוס במקומו)
    const fut20 = L.watchVerdict('o/r', { number: 1 }, st(NOW + 20 * 60000, NOW + 20 * 60000 + 7 * H), NOW);
    t('R4 last_run 20 דקות בעתיד (יעד סביר) → נכשל "בעתיד"', !fut20.ok && fut20.problems.length === 1 && /בעתיד/.test(fut20.problems[0]), fut20);
    const rev = L.watchVerdict('o/r', { number: 1 }, st(NOW + 5 * 60000, NOW + 4 * 60000), NOW);
    t('R4 next_due_by דקה לפני last_run (שניהם עוד לא עברו) → נכשל', !rev.ok && rev.problems.length === 1 && /לא אחרי/.test(rev.problems[0]), rev);
    const sp25 = L.watchVerdict('o/r', { number: 1 }, st(NOW - H, NOW + 23.5 * H), NOW);
    t('R4 טווח 24.5 שעות (יעד בתוך יממה) → נכשל "טווח לא סביר"', !sp25.ok && sp25.problems.length === 1 && /טווח/.test(sp25.problems[0]), sp25);
    t('R4 מצב תקין (לפני שעה, יעד בעוד 6) → ok', L.watchVerdict('o/r', { number: 1 }, st(NOW - H, NOW + 6 * H), NOW).ok);
    // (4) שני גיבויים באותו לילה + (5) חלון התחלה ישן
    const a2 = brun(31, 'success', 2), a1 = brun(30, 'success', 3);
    const sameNight = await L.checkManifest({ gh: manGh({ 31: man(a2, GOODP) }), repo: 'o/r', runs: [a2, a1], now: NOW, manifestSince: iso(NOW - 4 * 24 * H) });
    t('R4 (Dot חריגה 4) שני גיבויים באותו לילה, מניפסט רק לאחרון, הסף לפני 4 ימים → "אין כיסוי" (נכשל), לא "2/2 צפוי"', sameNight.s === 'fail' && /אין כיסוי/.test(sameNight.reason) && /1\/2 לילות/.test(sameNight.reason), sameNight);
    const sameNew = await L.checkManifest({ gh: manGh({ 31: man(a2, GOODP) }), repo: 'o/r', runs: [a2, a1], now: NOW, manifestSince: iso(NOW - 4 * H) });
    t('R4 שני גיבויים באותו לילה נספרים כלילה אחד (1/2), בתוך 3 ימים → צפוי', sameNew.s === 'na' && sameNew.expected && /1\/2 לילות/.test(sameNew.reason), sameNew);
    const old1 = await L.checkManifest({ gh: manGh({ 31: man(a2, GOODP) }), repo: 'o/r', runs: [a2], now: NOW, manifestSince: iso(NOW - 21 * 24 * H) });
    t('R4 (Dot חריגה 5) הצלחה יחידה אחרי סף ישן (21 יום) עם מניפסט → "אין כיסוי", לא צפוי ולא אחוז', old1.s === 'fail' && /אין כיסוי/.test(old1.reason) && !/%/.test(old1.reason), old1);
    const old0 = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs: [a2], now: NOW, manifestSince: iso(NOW - 21 * 24 * H) });
    t('R4 הצלחה יחידה אחרי סף ישן בלי מניפסט → "אין כיסוי" נכשל', old0.s === 'fail' && /אין כיסוי/.test(old0.reason), old0);
    // מסלול דמה: אף פנייה לרשת
    const f0 = globalThis.fetch; const lg = [];
    const dr = await L.dryRun({ where: 'בדיקה', log: x => lg.push(x) }); const calls = []; try { await globalThis.fetch('https://x'); } catch (e) { calls.push(String(e.message)); }
    globalThis.fetch = f0;
    t('R4 מסלול דמה: תקין, 0 פניות לרשת, fetch חסום, מייל ותגובה בזיכרון בלבד', dr && /פניות של הבקרה לרשת 0/.test(lg[0]) && /dry/.test(calls[0]), lg);
  }
  // ---- R5 (Dot ANS_MON_1214_R4 §4): מייל כפול, manifest_since עתידי, שעון הדמה ----
  {
    // (1) Dot §4 צעד 1: מצב שמור עם M1 תקין; ריצה 2: M1 נכשל, מייל מוצלח, כתיבת הגוף הראשונה נכשלת; ריצה 3 באותו יום: הגוף חוזר לעבוד
    const mk = () => { const W = world(null); const box = { l: null }; W.ledger = () => ({ prev: box.l, save: o => { box.l = JSON.parse(JSON.stringify(o)); } }); return W; };
    const W = mk();
    await W.go({ M1: { s: 'pass', reason: 'ok' } }, NOW, { ledger: W.ledger() });
    W.failWrite = 1; const r2 = await W.go({ M1: { s: 'fail', reason: 'x' } }, NOW + H, { ledger: W.ledger() });
    const r3 = await W.go({ M1: { s: 'fail', reason: 'x' } }, NOW + 2 * H, { ledger: W.ledger() });
    t('R5 (Dot §4 צעד 1) מייל מוצלח + כתיבת גוף ראשונה נכשלה → בריצה הבאה באותו יום אין מייל שני (רישום ledger), תגובה אחת', W.mails.length === 1 && W.comments.length === 1 && r2.exitCode === 1 && r3.exitCode === 0, [W.mails.length, W.comments.length]);
    t('R5 הפסק בריצה 2: "SMTP" ו"הגעה לתיבה לא מאומתת", ולא "נמסר"; ledger בלבד = "לא ודאי"', /SMTP/.test(r2.verdict) && /לא מאומתת/.test(r2.verdict) && !/נמסר/.test(r2.verdict) && /ledger בלבד/.test(r2.verdict) && /לא ודאי/.test(r2.verdict) && r2.mailRecord === 'ledger', r2.verdict);
    const Wn = world(null); await Wn.go({ M1: { s: 'pass', reason: 'ok' } }); Wn.failWrite = 1;
    const n2 = await Wn.go({ M1: { s: 'fail', reason: 'x' } }, NOW + H);
    t('R5 בלי ledger וגוף נכשל → "אין שום תיעוד … מייל כפול אפשרי (לא ודאי)" — לא מבטיחים מייל יחיד', n2.mailRecord === 'none' && /אין שום תיעוד/.test(n2.verdict) && /לא ודאי/.test(n2.verdict), n2.verdict);
    const Wl = mk(); const rl = await Wl.go({ M1: { s: 'fail', reason: 'x' } }, NOW, { ledger: Wl.ledger() });
    t('R5 מייל + גוף נשמרו → תיעוד ledger+body, בלי "לא ודאי"', rl.mailRecord === 'ledger+body' && !/לא ודאי/.test(rl.verdict) && L.parseState(Wl.issue.body).delivery.mail_meaning === 'SMTP קיבל; הגעה לתיבה לא מאומתת', [rl.mailRecord, rl.verdict]);
    // (2) Dot §4 צעד 2: הגיבוי האחרון הצליח בלי מניפסט, manifest_since בעוד 21 יום
    const b1 = brun(41, 'success', 2);
    const f21 = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs: [b1], now: NOW, manifestSince: iso(NOW + 21 * 24 * H) });
    t('R5 (Dot §4 צעד 2) manifest_since בעוד 21 יום → "תצורה שגויה" (נכשל, מתריע), לא חלון צפוי ‎-21/3', f21.s === 'fail' && /תצורה שגויה/.test(f21.reason) && !/-21/.test(f21.reason), f21);
    const f2 = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs: [b1], now: NOW, manifestSince: iso(NOW + 2 * 24 * H) });
    t('R5 manifest_since בעוד יומיים → "טרם הגיע מועד ההפעלה", חיווי נפרד (notYet), לא מדידה', f2.s === 'na' && f2.notYet && /טרם הגיע מועד ההפעלה/.test(f2.reason), f2);
    const f7 = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs: [b1], now: NOW, manifestSince: iso(NOW + 8 * 24 * H) });
    t('R5 גבול: 8 ימים קדימה → תצורה שגויה; תאריך לא תקין → תצורה שגויה', f7.s === 'fail' && (await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs: [b1], now: NOW, manifestSince: 'xx' })).s === 'fail', f7);
    // (3) Dot §4 צעד 3: dryRun עם שעון קבוע 14.12 23:30 בישראל (21:30Z) — חציית תאריך → מייל ותגובה אחת לכל יום, תקין
    const f0 = globalThis.fetch; const lg = [];
    const d1 = await L.dryRun({ where: 'בדיקה', log: x => lg.push(x), now: Date.parse('2026-12-14T21:30:00Z') });
    globalThis.fetch = f0;
    t('R5 (Dot §4 צעד 3) dryRun ב-14.12 23:30 ישראל → תקין, שני תאריכים, מייל אחד לכל יום', d1 && /2026-12-14 → 2026-12-15/.test(lg[0]) && /מיילים בזיכרון 2 \(צפוי 2\)/.test(lg[0]), lg[0]);
    const lg2 = []; const d2 = await L.dryRun({ where: 'בדיקה', log: x => lg2.push(x) }); globalThis.fetch = f0;
    t('R5 dryRun בשעון ברירת המחדל הקבוע → אותו תאריך ישראל, מייל אחד', d2 && /מיילים בזיכרון 1 \(צפוי 1\)/.test(lg2[0]) && L.ilDate(L.DRY_T0) === L.ilDate(L.DRY_T0 + H), lg2[0]);
    const Wd = world(null); const fx = { M1: { s: 'fail', reason: 'x' } };
    await Wd.go(fx, Date.parse('2026-12-14T21:00:00Z')); await Wd.go(fx, Date.parse('2026-12-14T21:50:00Z')); await Wd.go(fx, Date.parse('2026-12-14T22:10:00Z')); await Wd.go(fx, Date.parse('2026-12-14T23:00:00Z'));
    t('R5 חציית תאריך ישראל (23:00, 23:50 → 00:10, 01:00) → מייל ותגובה אחת בכל יום, בדיוק', Wd.mails.length === 2 && Wd.comments.length === 2, [Wd.mails.length, Wd.comments.length]);
  }
  // ---- T8: Firestore — לכל היותר קריאה אחת, אף כתיבה, אף סוד ----
  {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const sa = { client_email: 'mon@p.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), project_id: 'proj-x' };
    let jwtOk = false;
    const mk = (updateTime, st = 200) => mfetch([
      [/oauth2\.googleapis\.com\/token/, (u, o) => { const a = new URLSearchParams(o.body).get('assertion').split('.'); jwtOk = createVerify('RSA-SHA256').update(a[0] + '.' + a[1]).verify(publicKey, Buffer.from(a[2], 'base64url')) && JSON.parse(Buffer.from(a[1], 'base64url')).iss === sa.client_email; return res(200, JSON.stringify({ access_token: 'TOKEN-SECRET-123' })); }],
      [/firestore\.googleapis\.com/, () => res(st, JSON.stringify({ name: 'x', updateTime }))],
    ]);
    const f = mk(iso(NOW - 2 * H));
    const r = await L.checkSync({ fetch: f, saJson: JSON.stringify(sa), now: NOW });
    const fs = f.calls.filter(c => /firestore\.googleapis\.com/.test(c.url));
    t('T8 קריאה אחת בדיוק ל-Firestore, GET עם mask', fs.length === 1 && fs.every(c => c.method === 'GET' && /mask\.fieldPaths=/.test(c.url)), fs);
    t('T8 JWT חתום נכון; עדכון לפני שעתיים → עבר', jwtOk && r.s === 'pass' && r.n.reads === 1, r);
    t('T8 בלי עדכון 26 שעות עבודה → נכשל', (await L.checkSync({ fetch: mk(iso(NOW - 26 * H)), saJson: JSON.stringify(sa), now: NOW })).s === 'fail');
    t('T8 סוף שבוע לא נחשב "אין פעילות"', (await L.checkSync({ fetch: mk(iso(Date.parse('2026-12-10T14:00:00Z'))), saJson: JSON.stringify(sa), now: Date.parse('2026-12-12T18:00:00Z') })).s === 'pass');
    t('QA-01 updateTime לא תקין → נכשל', (await L.checkSync({ fetch: mk('garbage'), saJson: JSON.stringify(sa), now: NOW })).s === 'fail');
    t('QA-01 מסמך חסר (404) → נכשל', (await L.checkSync({ fetch: mk('', 404), saJson: JSON.stringify(sa), now: NOW })).s === 'fail');
    const logs = []; let sm = ''; const W2 = world(null); const f2 = mk(iso(NOW - 40 * H));
    await W2.go(null, NOW, { log: s => logs.push(s), summary: m => { sm += m; }, runChecks: async () => ({ M7: await L.checkSync({ fetch: f2, saJson: JSON.stringify(sa), now: NOW }) }) });
    const blob = [W2.issue.body, ...W2.comments, ...W2.mails.map(m => m.s + m.h), sm, ...logs].join('\n');
    t('T8 בלי סודות ובלי מזהה הפרויקט בשום פלט', !blob.includes('TOKEN-SECRET-123') && !blob.includes('PRIVATE KEY') && !blob.includes(sa.client_email) && !blob.includes('proj-x') && !blob.includes('sm3'), blob.slice(0, 200));
    t('T8 ריצה מלאה: ≤1 קריאה, 0 כתיבות', f2.calls.filter(c => /firestore/.test(c.url)).length <= 1 && !f2.calls.some(c => /firestore/.test(c.url) && c.method !== 'GET'));
  }
  {
    const z = L.unzip(zip({ 'manifest.json': '{"a":1}', 'b.txt': 'שלום' }));
    t('unzip שני קבצים', z['manifest.json'].toString() === '{"a":1}' && z['b.txt'].toString() === 'שלום');
    t('maskPath', L.maskPath('projects/abc/tasks') === 'projects/*/tasks' && L.maskPath('tasks') === 'tasks');
  }
  console.log(`mon selftest: ${ok} עברו, ${bad} נכשלו`);
  return bad === 0;
}
