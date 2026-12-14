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
const man = (run_id, paths, extra = {}) => JSON.stringify({ v: 1, run_id: String(run_id), docs: sum(paths), paths, ...extra });
// GitHub מדומה של ריצות גיבוי + מניפסטים לפי מזהה ריצה. files: { runId: תוכן manifest.json | null (אין artifact) }
const manGh = (files, extraArts = []) => mgh({
  'GET /actions/artifacts\\?': () => ({ artifacts: Object.keys(files).filter(id => files[id] != null).map(id => ({ id: 1000 + +id, name: 'yh-manifest-' + id, workflow_run: { id: +id } })).concat(extraArts) }),
  'GET /artifacts/(\\d+)/zip': (b, path) => { const id = +path.match(/artifacts\/(\d+)\/zip/)[1] - 1000; const c = files[id]; return c === 'BADZIP' ? Buffer.from('not a zip') : zip({ 'manifest.json': c }, id % 2 === 0); },
});
// מריץ את כל הבקרה עם issue מדומה בזיכרון
function world(initialBody) {
  const W = { issue: initialBody == null ? null : { number: 7, title: L.TITLE, state: 'open', body: initialBody, user: { login: L.BOT } }, comments: [], mails: [], created: 0, failRead: false };
  W.gh = mgh({
    'GET /issues\\?': () => { if (W.failRead) { const e = new Error('x'); e.status = 502; throw e; } return W.issue ? [W.issue] : []; },
    'POST /issues$': b => { W.created++; W.issue = { number: 7, title: b.title, state: 'open', body: b.body, user: { login: L.BOT } }; return W.issue; },
    'PATCH /issues/7$': b => { Object.assign(W.issue, b); return W.issue; },
    'POST /issues/7/comments': b => { W.comments.push(b.body); return {}; },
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
    const g = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-build' }, now: NOW });
    t('QA-04 בניית Pages לפני 5 דקות → לא נמדד צפוי, עם מקור הזמן', g.M2.s === 'na' && g.M2.expected && /בניית Pages/.test(g.M2.reason), g.M2);
    const ge = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 5 * 60000, src: 'pages-build', errored: true }, now: NOW });
    t('QA-04 בניית Pages נכשלה → אין חסד, נכשל', ge.M2.s === 'fail' && /נכשלה/.test(ge.M2.reason), ge.M2);
    const go = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', deploy: { ts: NOW - 60 * 60000, src: 'index-commit' }, now: NOW });
    t('QA-04 פריסה לפני שעה → נכשל', go.M2.s === 'fail', go.M2);
    const h = await L.checkSite({ fetch: site({}, Buffer.from('<!-- v: const APPV=1122 -->x')), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T2 M3 נכשל כשהאתר החי שונה מ-main', h.M3.s === 'fail' && h.M2.s === 'pass', h);
    const ni = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: null, expectedAppv: '1122', now: NOW });
    t('QA-04 אין index.html מ-main ב-checkout → M3 נכשל (לא "לא נמדד")', ni.M3.s === 'fail', ni.M3);
    const d0 = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 77, created_at: iso(NOW - 3 * H) }], 'GET /deployments/77/statuses': () => [{ state: 'success', created_at: iso(NOW - 2.5 * H) }, { state: 'in_progress', created_at: iso(NOW - 3 * H) }], 'GET /pages/builds/latest': () => ({ status: 'built', updated_at: iso(NOW) }) }), 'o/r');
    t('QA-04 deployInfo: קודם פריסת github-pages (זמן ה-success)', d0.src === 'pages-deploy' && d0.ts === NOW - 2.5 * H, d0);
    const de = await L.deployInfo(mgh({ 'GET /deployments\\?environment=github-pages': () => [{ id: 78, created_at: iso(NOW) }], 'GET /deployments/78/statuses': () => [{ state: 'failure', created_at: iso(NOW - 60000) }] }), 'o/r');
    t('QA-04 deployInfo: פריסה שנכשלה מסומנת errored', de.src === 'pages-deploy' && de.errored, de);
    const d1 = await L.deployInfo(mgh({ 'GET /pages/builds/latest': () => ({ status: 'built', updated_at: iso(NOW - H) }) }), 'o/r');
    t('QA-04 deployInfo: בניית Pages קודמת', d1.src === 'pages-build' && d1.ts === NOW - H, d1);
    const d2 = await L.deployInfo(mgh({ 'GET /commits\\?path=index.html': () => [{ commit: { committer: { date: iso(NOW - 2 * H) } } }] }), 'o/r');
    t('QA-04 deployInfo: בלי Pages → ה-commit האחרון של index.html', d2.src === 'index-commit' && d2.ts === NOW - 2 * H, d2);
    t('QA-04 deployInfo: בלי כלום → אין חסד', (await L.deployInfo(mgh({}), 'o/r')).ts === 0);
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
    const runs = [brun(20, 'success', 2), brun(19, 'success', 26)];
    const viaZip = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, { ...GOODP, tasks: 350 }) }), repo: 'o/r', runs, now: NOW });
    t('T4 דרך artifact לפי run id → נכשל', viaZip.s === 'fail', viaZip);
    const viaOk = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, GOODP) }), repo: 'o/r', runs, now: NOW });
    t('T4 דרך artifact, 0% → עבר', viaOk.s === 'pass', viaOk);
    const nonNum = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: JSON.stringify({ v: 1, run_id: '20', docs: 'x', paths: { tasks: 'many' } }) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 (Dot) ספירות לא מספריות → נכשל, לא עבר', nonNum.s === 'fail' && /פגום/.test(nonNum.reason), nonNum);
    const neg = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, { ...GOODP, tasks: -5 }) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 ספירה שלילית → נכשל', neg.s === 'fail', neg);
    const mism = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(19, GOODP) }), repo: 'o/r', runs, now: NOW });
    t('QA-03 run_id לא תואם → נכשל', mism.s === 'fail' && /run_id/.test(mism.reason), mism);
    const corrupt = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: 'BADZIP' }), repo: 'o/r', runs, now: NOW });
    t('QA-03 zip פגום → נכשל', corrupt.s === 'fail', corrupt);
    const missing = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: null }), repo: 'o/r', runs, now: NOW });
    t('QA-02/03 הגיבוי האחרון הצליח בלי מניפסט (היו קודם) → נכשל, לא השוואה ישנה', missing.s === 'fail' && /אין לו מניפסט/.test(missing.reason), missing);
    const first = await L.checkManifest({ gh: manGh({}), repo: 'o/r', runs, now: NOW });
    t('QA-03 עוד אף מניפסט → לא נמדד צפוי', first.s === 'na' && first.expected, first);
    const stale = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, GOODP) }), repo: 'o/r', runs: [brun(20, 'success', 30), brun(19, 'success', 54)], now: NOW });
    t('QA-03 הגיבוי המוצלח האחרון ישן (30 שעות) → נכשל', stale.s === 'fail', stale);
    const same = await L.checkManifest({ gh: manGh({ 18: man(18, GOODP), 19: man(19, { ...GOODP, tasks: 100 }), 20: man(20, GOODP) }), repo: 'o/r', runs: [brun(20, 'success', 2), brun(19, 'success', 3), brun(18, 'success', 26)], now: NOW });
    t('QA-03 שתי ריצות באותו לילה: משווה ללילה הקודם (18), לא ל-19', same.s === 'pass' && same.n.prevDocs === sum(GOODP), same);
    const onlySame = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, GOODP) }), repo: 'o/r', runs: [brun(20, 'success', 2), brun(19, 'success', 3)], now: NOW });
    t('QA-03 רק ריצות מאותו לילה → לא נמדד צפוי, לא עבר', onlySame.s === 'na' && onlySame.expected, onlySame);
    const art = await L.checkManifest({ gh: manGh({ 19: man(19, GOODP), 20: man(20, GOODP) }, [{ id: 5000, name: 'yh-manifest-21', workflow_run: { id: 21 } }]), repo: 'o/r', runs, now: NOW });
    t('QA-03 מניפסט של ריצה אחרת לא נבחר', art.s === 'pass', art);
    t('QA-03 manifestProblem: שלילי עם סכום תואם → פגום', L.manifestProblem({ v: 1, run_id: '1', docs: 3, paths: { a: 5, b: -2 } }, 1) !== null);
    t('QA-03 manifestProblem: מחרוזת מספרית → פגום', L.manifestProblem({ v: 1, run_id: '1', docs: 5, paths: { a: '5' } }, 1) !== null);
    t('QA-03 manifestProblem: סכום ≠ docs', L.manifestProblem({ v: 1, run_id: '1', docs: 5, paths: { a: 3 } }, 1) !== null);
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
    t('QA-01 אין FIREBASE_SA → M7 נכשל (לא "לא נמדד" שקט)', (await L.checkSync({ fetch: offline, saJson: '', now: NOW })).s === 'fail');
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
    t('QA-01 issue נכשל אבל המייל נמסר → יציאה 0 (fail-open), בלי issue כפול', r4.exitCode === 0 && W4.mails.length === 1 && W4.created === 0, r4.delivery);
    const W5 = world(null); W5.failRead = true; const r5 = await W5.go(f, NOW, { mailer: null });
    t('QA-01 פרטי בלי מייל מוגדר וה-issue נכשל → יציאה 1', r5.exitCode === 1);
    const W6 = world(null); W6.failRead = true; const r6 = await W6.go({ M1: { s: 'pass', reason: 'ok' } }, NOW, { mailer: null, requireMail: false });
    t('QA-01 ציבורי: ה-issue לא נכתב → יציאה 1 גם בלי כשל', r6.exitCode === 1);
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
    const Wp = world(null); await Wp.go({ ...pa, M8P: { s: 'pass', reason: 'ok' } });
    t('QA-05 כשל ציבורי נשלח במייל מהפרטי (P.M1)', Wp.mails.length === 1 && /P\.M1/.test(Wp.mails[0].s));
    // אין מזהי רשומות/תוכן באף פלט
    const runs = [brun(20, 'success', 2), brun(19, 'success', 26)];
    const P1 = { 'projects/projZQ81/tasks': 50, 'projects/projZQ81/photos': 40, 'pii/*/tn': 30, cl: 20 };
    const m5 = await L.checkManifest({ gh: manGh({ 19: man(19, P1), 20: man(20, { 'projects/projZQ81/tasks': 50, 'pii/*/tn': 30, cl: 20 }) }), repo: 'o/r', runs, now: NOW });
    const logs = []; let sm = ''; const Wl = world(null);
    await Wl.go({ M5: m5 }, NOW, { log: x => logs.push(x), summary: x => { sm += x; } });
    const blob = [Wl.issue.body, ...Wl.comments, ...Wl.mails.map(m => m.s + m.h), sm, ...logs].join('\n');
    t('QA-05 אוסף שנעלם מדווח, בלי מזהה הפרויקט באף פלט', m5.s === 'fail' && /projects\/\*\/photos/.test(blob) && !blob.includes('projZQ81'), blob.slice(0, 300));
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
