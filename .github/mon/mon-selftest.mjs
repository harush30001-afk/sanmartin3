// בדיקות הקבלה של הבקרה (SPEC_MON_1214 §5, T1–T8) + בדיקות עזר. בלי רשת, בלי סודות אמיתיים, בלי Firebase: הכל מוק.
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
const man = (docs, paths) => JSON.stringify({ v: 1, docs, paths });
const manGh = (a, b) => mgh({
  'GET /actions/artifacts\\?': () => ({ artifacts: [{ id: 1, name: 'yh-manifest-1', created_at: iso(NOW - 25 * H) }, { id: 2, name: 'yh-manifest-2', created_at: iso(NOW - H) }, { id: 3, name: 'yh-firestore-2', created_at: iso(NOW - H) }] }),
  'GET /artifacts/1/zip': () => zip({ 'manifest.json': a }), 'GET /artifacts/2/zip': () => zip({ 'manifest.json': b }, true),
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
  // ---- T1: האתר מחזיר 500 → M1 נכשל ונשלח מייל אחד ----
  {
    const s = await L.checkSite({ fetch: site({ index: 500 }), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T1 M1 נכשל ב-500', s.M1.s === 'fail', s.M1); t('T1 M2/M3 לא נמדד כשהדף לא נטען', s.M2.s === 'na' && s.M3.s === 'na', s);
    const W = world(null); await W.go(s);
    t('T1 מייל אחד בדיוק', W.mails.length === 1, W.mails.length); t('T1 ה-issue נוצר פעם אחת', W.created === 1);
    t('T1 תגובה על כשל חדש', W.comments.length === 1 && /M1/.test(W.comments[0]));
    const ok3 = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122\n', now: NOW });
    t('T1 אתר תקין: M1–M3 עברו', ok3.M1.s === 'pass' && ok3.M2.s === 'pass' && ok3.M3.s === 'pass', ok3);
    const down = await L.checkSite({ fetch: mfetch([[/zen$/, () => res(200)]]), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T1 האתר לא עונה אבל יש רשת → נכשל (לא "לא נמדד")', down.M1.s === 'fail', down.M1);
  }
  // ---- T2: APPV שונה מ-expected → M2 נכשל ----
  {
    const s = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', now: NOW });
    t('T2 M2 נכשל', s.M2.s === 'fail' && s.M2.n.live === 1122 && s.M2.n.expected === 1123, s.M2);
    const g = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: INDEX, expectedAppv: '1123', headTs: (NOW - 5 * 60000) / 1000, now: NOW });
    t('T2 פריסה לפני 5 דקות → לא נמדד (לא אזעקת שווא)', g.M2.s === 'na', g.M2);
    const h = await L.checkSite({ fetch: site({}, Buffer.from('<!-- v: const APPV=1122 -->x')), base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T2 M3 נכשל כשהאתר החי שונה מ-main', h.M3.s === 'fail' && h.M2.s === 'pass', h);
  }
  // ---- T3: ריצת גיבוי cancelled / ישנה → M4 נכשל ----
  {
    const art = { 'GET /runs/\\d+/artifacts': () => ({ artifacts: [{ name: 'yh-firestore-5', expired: false }] }) };
    const c = await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'cancelled', 2), brun(4, 'success', 26)], now: NOW });
    t('T3 cancelled → נכשל', c.s === 'fail' && /cancelled/.test(c.reason), c);
    const o = await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'success', 30)], now: NOW });
    t('T3 הצלחה לפני 30 שעות → נכשל', o.s === 'fail', o);
    const p = await L.checkBackupRun({ gh: mgh(art), repo: 'o/r', runs: [brun(5, 'success', 3)], now: NOW });
    t('T3 הצלחה לפני 3 שעות + artifact → עבר', p.s === 'pass', p);
    const na = await L.checkBackupRun({ gh: mgh({ 'GET /runs/\\d+/artifacts': () => ({ artifacts: [] }) }), repo: 'o/r', runs: [brun(5, 'success', 3)], now: NOW });
    t('T3 הצלחה בלי artifact → נכשל', na.s === 'fail', na);
    const viaApi = await L.checkBackupRun({ gh: mgh({ 'GET /workflows/backup.yml/runs': () => ({ workflow_runs: [brun(4, 'success', 30), brun(5, 'failure', 1)] }) }), repo: 'o/r', now: NOW });
    t('T3 דרך ה-API: הריצה החדשה ביותר נבחרת (failure)', viaApi.s === 'fail' && /failure/.test(viaApi.reason), viaApi);
  }
  // ---- T4: מניפסט — ירידה של 30% נכשלת, 0% עוברת ----
  {
    const prev = { docs: 1000, paths: { tasks: 500, cl: 300, 'projects/p1/photos': 197, tiny: 3 } };
    t('T4 0% עובר', L.compareManifests(prev, prev).s === 'pass');
    const d30 = L.compareManifests(prev, { docs: 850, paths: { ...prev.paths, tasks: 350 } });
    t('T4 30% באוסף → נכשל', d30.s === 'fail' && /tasks: 500→350/.test(d30.reason), d30);
    t('T4 3→2 באוסף קטן לא מתריע (סף מוחלט 5)', L.compareManifests(prev, { docs: 999, paths: { ...prev.paths, tiny: 2 } }).s === 'pass');
    const gone = L.compareManifests(prev, { docs: 803, paths: { tasks: 500, cl: 300, tiny: 3 } });
    t('T4 אוסף שנעלם → נכשל', gone.s === 'fail' && /photos/.test(gone.reason), gone);
    t('T4 אוסף חדש וגידול → עובר', L.compareManifests(prev, { docs: 1100, paths: { ...prev.paths, newc: 100 } }).s === 'pass');
    const viaZip = await L.checkManifest({ gh: manGh(man(1000, prev.paths), man(850, { ...prev.paths, tasks: 350 })), repo: 'o/r' });
    t('T4 דרך artifact zip (כולל data descriptor) → נכשל', viaZip.s === 'fail', viaZip);
    const viaZipOk = await L.checkManifest({ gh: manGh(man(1000, prev.paths), man(1000, prev.paths)), repo: 'o/r' });
    t('T4 דרך artifact zip, 0% → עבר', viaZipOk.s === 'pass', viaZipOk);
    const one = await L.checkManifest({ gh: mgh({ 'GET /actions/artifacts\\?': () => ({ artifacts: [{ id: 1, name: 'yh-manifest-1', created_at: iso(NOW) }] }) }), repo: 'o/r' });
    t('T4 מניפסט אחד בלבד → לא נמדד', one.s === 'na', one);
  }
  // ---- T5: שגיאת מכסה ביומן הגיבוי → M6 מסמן ----
  {
    const g = log => mgh({ 'GET /runs/9/jobs': () => ({ jobs: [{ id: 91 }] }), 'GET /jobs/91/logs': () => log });
    const q = await L.checkQuota({ gh: g('Error: 8 RESOURCE_EXHAUSTED: Quota exceeded.'), repo: 'o/r', runs: [brun(9, 'failure', 2)], now: NOW });
    t('T5 RESOURCE_EXHAUSTED → נכשל', q.s === 'fail', q);
    const q2 = await L.checkQuota({ gh: g('{"out":"x","docs":429,"mb":4.2}\nError: timeout'), repo: 'o/r', runs: [brun(9, 'failure', 2)], now: NOW });
    t('T5 המספר 429 בספירת מסמכים לא נחשב מכסה', q2.s === 'pass', q2);
    const q3 = await L.checkQuota({ gh: mgh({}), repo: 'o/r', runs: [brun(9, 'success', 2)], now: NOW });
    t('T5 אין ריצה שנכשלה → עבר (עם הסבר שזו לא מדידה)', q3.s === 'pass' && /לא מדידת מכסה/.test(q3.reason), q3);
    const q4 = await L.checkQuota({ gh: mgh({ 'GET /runs/9/jobs': () => ({ jobs: [{ id: 91 }] }) }), repo: 'o/r', runs: [brun(9, 'cancelled', 2)], now: NOW });
    t('T5 יומן לא זמין → לא נמדד', q4.s === 'na', q4);
  }
  // ---- T6: אין רשת / אין קבצים → "לא נמדד", אף פעם לא "עבר" ----
  {
    const s = await L.checkSite({ fetch: offline, base: 'https://s/', localIndex: INDEX, expectedAppv: '1122', now: NOW });
    t('T6 אין רשת → M1–M3 לא נמדד', ['M1', 'M2', 'M3'].every(k => s[k].s === 'na'), s);
    const nf = await L.checkSite({ fetch: site(), base: 'https://s/', localIndex: null, expectedAppv: null, now: NOW });
    t('T6 אין expected_appv ואין index מקומי → M2/M3 לא נמדד', nf.M2.s === 'na' && nf.M3.s === 'na', nf);
    const thr = mgh({});
    t('T6 GitHub לא זמין → M4 לא נמדד', (await L.checkBackupRun({ gh: thr, repo: 'o/r', now: NOW })).s === 'na');
    t('T6 GitHub לא זמין → M5 לא נמדד', (await L.checkManifest({ gh: thr, repo: 'o/r' })).s === 'na');
    t('T6 GitHub לא זמין → M6 לא נמדד', (await L.checkQuota({ gh: thr, repo: 'o/r', now: NOW })).s === 'na');
    t('T6 אין FIREBASE_SA → M7 לא נמדד', (await L.checkSync({ fetch: offline, saJson: '', now: NOW })).s === 'na');
    t('T6 אין רשת ל-Firestore → M7 לא נמדד', (await L.checkSync({ fetch: offline, saJson: JSON.stringify({ client_email: 'a@b', private_key: generateKeyPairSync('rsa', { modulusLength: 1024 }).privateKey.export({ type: 'pkcs8', format: 'pem' }), project_id: 'p' }), now: NOW })).s === 'na');
    t('T6 אין מצב קודם → M8 לא נמדד', L.checkLive(null, NOW, 3).s === 'na');
    t('T6 M8 פער של 5 שעות → נכשל', L.checkLive(iso(NOW - 5 * H), NOW, 3).s === 'fail');
    t('T6 M8 שעה → עבר', L.checkLive(iso(NOW - H), NOW, 3).s === 'pass');
  }
  // ---- T7: שני כשלים באותו יום → מייל אחד ----
  {
    const W = world(null);
    const f = { M1: { s: 'fail', reason: 'x' }, M2: { s: 'fail', reason: 'y' } };
    await W.go(f); t('T7 שני סוגי כשל באותה ריצה → מייל אחד', W.mails.length === 1 && /M1, M2/.test(W.mails[0].s), W.mails.map(m => m.s));
    await W.go(f, NOW + H); await W.go(f, NOW + 2 * H);
    t('T7 אותו כשל בעוד שתי ריצות באותו יום → עדיין מייל אחד', W.mails.length === 1, W.mails.length);
    t('T7 תגובה אחת בלבד ב-issue', W.comments.length === 1, W.comments.length);
    await W.go({ ...f, M3: { s: 'fail', reason: 'z' } }, NOW + 3 * H);
    t('T7 סוג כשל חדש באותו יום → מייל נוסף רק עליו', W.mails.length === 2 && /M3/.test(W.mails[1].s) && !/M1/.test(W.mails[1].s), W.mails.map(m => m.s));
    await W.go(f, NOW + 24 * H);
    t('T7 למחרת → מייל שוב', W.mails.length === 3, W.mails.length);
    await W.go({ M1: { s: 'pass', reason: 'ok' }, M2: { s: 'fail', reason: 'y' } }, NOW + 25 * H);
    t('T7 חזרה לתקינות → תגובה "חזר", בלי מייל', W.mails.length === 3 && /חזר לתקינות/.test(W.comments.at(-1)), W.comments.at(-1));
    t('T7 ה-issue נוצר פעם אחת ונשאר אחד', W.created === 1);
    const st = L.parseState(W.issue.body); t('T7 המצב ב-issue קריא למכונה', st && st.v === 1 && st.checks.M2.s === 'fail' && st.last_run === iso(NOW + 25 * H), st);
    // מייל שנכשל לא מסומן → ינסה שוב בריצה הבאה
    const W2 = world(null); let n = 0; W2.mailer = async () => { n++; if (n === 1) throw new Error('smtp'); };
    await W2.go(f); await W2.go(f, NOW + H); t('T7 מייל שנכשל נשלח שוב בריצה הבאה', n === 2, n);
    await W2.go(f, NOW + 2 * H); t('T7 SMTP נכשל: התגובה ב-issue לא חוזרת כל שעה', W2.comments.length === 1, W2.comments.length);
    // ה-issue לא נקרא → שולח (fail-open) ולא יוצר issue כפול
    const W3 = world(L.renderBody({ v: 1, last_run: iso(NOW), run_url: 'u', checks: f, mailed: { M1: L.ilDate(NOW), M2: L.ilDate(NOW) } })); W3.failRead = true;
    await W3.go(f, NOW + H); t('T7 issue לא נקרא → מייל בכל זאת, בלי ליצור issue', W3.mails.length === 1 && W3.created === 0, [W3.mails.length, W3.created]);
    // issue סגור → נפתח מחדש, לא נוצר חדש
    const W4 = world(L.renderBody({ v: 1, last_run: iso(NOW - H), run_url: 'u', checks: {}, mailed: {} })); W4.issue.state = 'closed';
    await W4.go({ M1: { s: 'pass', reason: 'ok' } }); t('T7 issue סגור נפתח מחדש', W4.issue.state === 'open' && W4.created === 0);
    // בלי סודות מייל: התגובה לא חוזרת כל שעה
    const W5 = world(null); await W5.go(f, NOW, { mailer: null }); await W5.go(f, NOW + H, { mailer: null });
    t('T7 בלי מייל: תגובה אחת ביום', W5.comments.length === 1, W5.comments.length);
  }
  // ---- T8: Firestore — לכל היותר קריאה אחת, אף כתיבה ----
  {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const sa = { client_email: 'mon@p.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), project_id: 'proj-x' };
    let jwtOk = false;
    const mk = updateTime => mfetch([
      [/oauth2\.googleapis\.com\/token/, (u, o) => { const a = new URLSearchParams(o.body).get('assertion').split('.'); jwtOk = createVerify('RSA-SHA256').update(a[0] + '.' + a[1]).verify(publicKey, Buffer.from(a[2], 'base64url')) && JSON.parse(Buffer.from(a[1], 'base64url')).iss === sa.client_email; return res(200, JSON.stringify({ access_token: 'TOKEN-SECRET-123' })); }],
      [/firestore\.googleapis\.com/, () => res(200, JSON.stringify({ name: 'x', updateTime }))],
    ]);
    const f = mk(iso(NOW - 2 * H));
    const r = await L.checkSync({ fetch: f, saJson: JSON.stringify(sa), now: NOW });
    const fs = f.calls.filter(c => /firestore\.googleapis\.com/.test(c.url));
    t('T8 קריאה אחת בדיוק ל-Firestore', fs.length === 1, fs.length);
    t('T8 רק GET, עם mask (בלי תוכן)', fs.every(c => c.method === 'GET' && /mask\.fieldPaths=/.test(c.url) && /documents\/projects\/sm3\?/.test(c.url)), fs);
    t('T8 JWT חתום נכון', jwtOk);
    t('T8 עדכון לפני שעתיים → עבר', r.s === 'pass' && r.n.reads === 1, r);
    const old = await L.checkSync({ fetch: mk(iso(NOW - 26 * H)), saJson: JSON.stringify(sa), now: NOW });
    t('T8 בלי עדכון 26 שעות (כולל שעות עבודה) → נכשל "אין פעילות"', old.s === 'fail', old);
    const sat = Date.parse('2026-12-12T18:00:00Z'); // מוצ"ש 20:00 → אחרי סוף שבוע, 0 שעות עבודה מאז שישי
    const wk = await L.checkSync({ fetch: mk(iso(Date.parse('2026-12-10T14:00:00Z'))), saJson: JSON.stringify(sa), now: sat });
    t('T8 סוף שבוע לא נחשב "אין פעילות"', wk.s === 'pass', wk);
    t('T8 שעות עבודה: יום ב׳ 12:00 כן, שבת לא', L.isWork(NOW) && !L.isWork(Date.parse('2026-12-12T10:00:00Z')));
    // הבקרה המלאה של המאגר הפרטי עם מוק: סופרים קריאות Firestore בכל הריצה
    const all = mk(iso(NOW - H)); const W = world(null);
    const out = await W.go(null, NOW, { runChecks: async () => ({ M7: await L.checkSync({ fetch: all, saJson: JSON.stringify(sa), now: NOW }) }) });
    t('T8 ריצה מלאה: ≤1 קריאה ל-Firestore, 0 כתיבות', all.calls.filter(c => /firestore/.test(c.url)).length <= 1 && !all.calls.some(c => /firestore/.test(c.url) && c.method !== 'GET'));
    // אין דליפת סודות לגוף ה-issue / לסיכום / למייל / ליומן
    const logs = []; let sum = '';
    const W2 = world(null); const f2 = mk(iso(NOW - 40 * H));
    await W2.go(null, NOW, { log: s => logs.push(s), summary: m => { sum += m; }, runChecks: async () => ({ M7: await L.checkSync({ fetch: f2, saJson: JSON.stringify(sa), now: NOW }) }) });
    const blob = [W2.issue.body, ...W2.comments, ...W2.mails.map(m => m.s + m.h), sum, ...logs].join('\n');
    t('T8 בלי סודות בשום פלט', !blob.includes('TOKEN-SECRET-123') && !blob.includes('PRIVATE KEY') && !blob.includes(sa.client_email), blob.slice(0, 200));
    void out;
  }
  // ---- issue מזויף במאגר ציבורי: issue באותו שם ממשתמש אחר לא נחשב ----
  {
    const fake = { number: 99, title: L.TITLE, state: 'open', user: { login: 'someone' }, body: L.renderBody({ v: 1, last_run: iso(NOW), run_url: 'u', checks: {}, mailed: { M1: L.ilDate(NOW) }, commented: { M1: L.ilDate(NOW) } }) };
    const real = { number: 5, title: L.TITLE, state: 'open', user: { login: L.BOT }, body: 'x' };
    t('issue של משתמש אחר באותו שם לא נבחר', (await L.findIssue(mgh({ 'GET /issues\\?': () => [fake] }), 'o/r')) === null);
    t('issue של הבוט נבחר', (await L.findIssue(mgh({ 'GET /issues\\?': () => [fake, real] }), 'o/r')).number === 5);
    const W = world(null); W.issue = fake; let created = 0;
    W.gh = mgh({ 'GET /issues\\?': () => [fake], 'POST /issues$': b => { created++; return { number: 8, ...b }; }, 'PATCH /issues/8$': () => ({}), 'POST /issues/8/comments': () => ({}) });
    await W.go({ M1: { s: 'fail', reason: 'x' } });
    t('issue מזויף לא משתיק מייל', W.mails.length === 1 && created === 1, [W.mails.length, created]);
  }
  // ---- הפניה (302) של artifact/יומן: הטוקן לא נשלח לאחסון החיצוני ----
  {
    const f = mfetch([[/api\.github\.com\/.*\/logs/, () => res(302, '', { location: 'https://blob.example/x?sig=1' })], [/blob\.example/, () => res(200, 'LOG')]]);
    const calls = []; const f2 = async (u, o = {}) => { calls.push({ u, auth: !!(o.headers && o.headers.authorization), redirect: o.redirect }); return f(u, o); };
    const txt = await L.makeGh(f2, 'TKN')('GET', '/repos/o/r/actions/jobs/1/logs', null, { raw: 'text' });
    t('302 נעקב ידנית ומחזיר את התוכן', txt === 'LOG', txt);
    t('בלי Authorization לאחסון החיצוני', calls.length === 2 && calls[0].auth && !calls[1].auth && calls[0].redirect === 'manual', calls);
  }
  // ---- עזר: unzip, parse/render ----
  {
    const z = L.unzip(zip({ 'manifest.json': '{"a":1}', 'b.txt': 'שלום' }));
    t('unzip שני קבצים', z['manifest.json'].toString() === '{"a":1}' && z['b.txt'].toString() === 'שלום');
    t('parseState על גוף בלי סימון → null', L.parseState('hello') === null);
  }
  console.log(`mon selftest: ${ok} עברו, ${bad} נכשלו`);
  return bad === 0;
}
