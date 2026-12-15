// בקרה רציפה (SPEC_MON_1214, יהב 14.12 "מאושר"; סבב 2 אחרי ביקורת Dot ANS_MON_1214).
// הלוגיקה כולה כאן, בלי רשת משלה: fetch / GitHub / מייל מוזרקים מבחוץ, כך שהבדיקות (mon-selftest.mjs) רצות בלי רשת ובלי סודות.
// ⚠ עותק זהה בשני מאגרים: sanmartin3-src/server/mon-lib.mjs ו-sanmartin3/.github/mon/mon-lib.mjs. משנים את שניהם יחד (וגם את mon-selftest.mjs).
// כללים: אף פעם לא כותבים ל-Firestore. M7 = קריאה אחת בדיוק (מטא-דאטה בלבד). אף פעם לא מדפיסים סודות, מזהי רשומות או תוכן — רק עבר/נכשל ומספרים.
// שלושה דברים נפרדים (MON-QA-01): (1) תוצאת בדיקה: pass / fail / na; (2) האם להתריע; (3) האם ההתראה נמסרה (מייל, issue). קוד היציאה נגזר מ-(3).
//   na עם expected=true = "לא נמדד" צפוי (לילה ראשון, ריצה ראשונה) → חיווי בלבד.
//   na אחר (רשת, API, טוקן) = חולף → מתריע רק אחרי NA_LIMIT ריצות ברצף, כדי לא להציף.
//   כל מה שדטרמיניסטי (מניפסט חסר/פגום/ישן, heartbeat לא תקין, מסמך חסר, סוד חסר) = fail ומתריע מיד.
import { createHash, createSign } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';

export const TITLE = 'בקרה רציפה — מצב';
export const BOT = 'github-actions[bot]';
export const HE = { pass: 'עבר', fail: 'נכשל', na: 'לא נמדד' };
export const NAMES = {
  M1: 'האתר החי עולה', M2: 'הגרסה החיה = הגרסה שאושרה', M3: 'האתר החי = הקובץ ב-main',
  M4: 'הגיבוי הלילי הצליח', M5: 'בדיקת חריגה בספירות', M6: 'סימן מכסה ב-Firestore',
  M7: 'פעילות בפרויקט (קריאה בלבד, לא הוכחת סנכרון)', M8: 'הבקרה הזו חיה',
  M8P: 'הבקרה הציבורית דיווחה (3 שעות, אזהרת פיילוט)', M8PX: 'אובדן ניטור ציבורי — הסלמה (6 שעות)',
  MAIL: 'מסירת מייל',
};
const R = (s, reason, n, extra) => Object.assign({ s, reason }, n ? { n } : {}, extra || {});
const EXP = { expected: true }; // "לא נמדד" צפוי: חיווי בלבד
export const sha256 = b => createHash('sha256').update(b).digest('hex');
export const ilDate = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date(t));
const hrs = ms => Math.round(ms / 360000) / 10;
const TO = ms => AbortSignal.timeout(ms);
const isCount = v => Number.isInteger(v) && v >= 0;
// מזהים לא יוצאים החוצה: projects/<מזהה>/tasks → projects/*/tasks (ההשוואה עצמה נשארת לפי פרויקט)
export const maskPath = p => String(p).split('/').map((x, i) => (i % 2 ? '*' : x)).join('/');

// ---------- רשת ----------
export async function online(fetch, url = 'https://api.github.com/zen') {
  try { const r = await fetch(url, { signal: TO(10000) }); return r.status > 0; } catch { return false; }
}

// ---------- M1–M3: האתר החי (מאגר ציבורי) ----------
// deploy: { ts (ms), src: 'pages-deploy' | 'pages-build' | 'index-commit' | null, state: 'success' | 'pending' | 'errored' | 'none' } (MON-QA-04)
// חלון חסד: רק לפריסה שנצפה לה סטטוס success (graceMin). פריסה ממתינה / בלי סטטוס / רק commit = חסד נפרד, מסומן "ממתינה, לא אושרה", מוגבל ל-pendingMin, ולעולם לא נחשב הצלחה.
// index.html מ-main חסר ב-checkout → M3 נכשל עם אבחון (נכתב ל-issue; אין צעד workflow שעוצר לפני הדיווח).
export async function checkSite({ fetch, base, files = ['index.html', 'd.html', 'sw.js'], localIndex, expectedAppv, deploy = {}, now = Date.now(), graceMin = 20, pendingMin = 20, onlineUrl }) {
  const codes = []; let errs = 0, live = null;
  for (const f of files) {
    try {
      const r = await fetch(base + f + '?mon=' + now, { cache: 'no-store', headers: { 'cache-control': 'no-cache' }, signal: TO(20000) });
      codes.push(r.status);
      if (f === 'index.html' && r.status === 200) live = Buffer.from(await r.arrayBuffer());
    } catch { codes.push(0); errs++; }
  }
  const out = {};
  if (errs && !(await online(fetch, onlineUrl))) {
    for (const k of ['M1', 'M2', 'M3']) out[k] = R('na', 'אין רשת ביציאה מהמריץ — לא נבדק');
    return out;
  }
  const ok = codes.filter(c => c === 200).length;
  out.M1 = ok === files.length ? R('pass', `${ok}/${files.length} קבצים החזירו 200`, { ok, of: files.length })
    : R('fail', `${ok}/${files.length} קבצים החזירו 200 · קודים: ${files.map((f, i) => f + '=' + (codes[i] || 'אין חיבור')).join(', ')}`, { ok, of: files.length, codes });
  const dts = Number(deploy.ts) || 0, age = now - dts, mins = Math.round(age / 60000);
  const src = deploy.src === 'pages-deploy' ? 'פריסת github-pages' : deploy.src === 'pages-build' ? 'בניית Pages' : deploy.src === 'index-commit' ? 'commit של index.html' : 'אין מידע פריסה';
  const st = deploy.state || 'none';
  const errNote = st === 'errored' ? ` · ${src} האחרונה נכשלה` : '';
  // מחזיר "לא נמדד" עם תווית מתאימה, או null (= אין חסד → נכשל)
  const grace = () => {
    if (!dts || age < 0) return null;
    if (st === 'success' && age < graceMin * 60000) return R('na', `${src} הושלמה לפני ${mins} דקות — מחכים שהאתר יתעדכן (עד ${graceMin} דקות)`, { deployMin: mins }, EXP);
    if (st === 'pending' && age < pendingMin * 60000) return R('na', `${src} ממתינה, לא אושרה (${mins} דקות) — חסד מוגבל עד ${pendingMin} דקות, לא הצלחה`, { deployMin: mins }, { expected: true, pending: true });
    return null;
  };
  // M2
  const exp = expectedAppv == null ? null : (String(expectedAppv).match(/^\s*(\d+)\s*$/) || [])[1];
  if (!live) out.M2 = R('na', 'index.html החי לא נטען');
  else if (!exp) out.M2 = R('fail', 'קובץ expected_appv חסר או לא מספר');
  else {
    const m = live.toString('utf8').match(/const APPV\s*=\s*(\d+)/);
    const appv = m ? m[1] : null;
    if (appv === exp) out.M2 = R('pass', `APPV חי ${appv} = מאושר ${exp}`, { live: +appv, expected: +exp });
    else if (grace()) out.M2 = grace();
    else out.M2 = R('fail', (appv ? `APPV חי ${appv} ≠ מאושר ${exp}` : 'לא נמצא const APPV באתר החי') + errNote, { live: appv ? +appv : null, expected: +exp });
  }
  // M3
  if (!live) out.M3 = R('na', 'index.html החי לא נטען');
  else if (!localIndex || !localIndex.length) out.M3 = R('fail', 'index.html מ-main חסר ב-checkout (בדיקת test -s בתוך הבקרה) — אי אפשר להשוות');
  else {
    const a = sha256(live), b = sha256(localIndex);
    if (a === b) out.M3 = R('pass', `hash זהה (${a.slice(0, 12)})`, { bytes: live.length });
    else if (grace()) out.M3 = grace();
    else out.M3 = R('fail', `hash שונה: חי ${a.slice(0, 12)} · main ${b.slice(0, 12)} (${live.length} מול ${localIndex.length} בתים)${errNote}`, { liveBytes: live.length, mainBytes: localIndex.length });
  }
  return out;
}
// מצב הפריסה (MON-QA-04), לפי הסדר: (1) הפריסה האחרונה לסביבה github-pages וסטטוסים שלה; (2) pages/builds/latest; (3) ה-commit האחרון של index.html.
// state: success רק כשנצפה סטטוס success / build=built. בלי סטטוס, queued/in_progress/building, או רק commit = pending. error/failure/errored = errored.
export async function deployInfo(gh, repo) {
  try {
    const d = await gh('GET', `/repos/${repo}/deployments?environment=github-pages&per_page=1`);
    if (Array.isArray(d) && d[0] && d[0].id != null) {
      const st = await gh('GET', `/repos/${repo}/deployments/${d[0].id}/statuses?per_page=10`);
      const list = (Array.isArray(st) ? st : []).filter(x => x && Date.parse(x.created_at)).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
      const last = list[0];
      if (last && last.state === 'success') return { ts: Date.parse(last.created_at), src: 'pages-deploy', state: 'success' };
      if (last && (last.state === 'error' || last.state === 'failure')) return { ts: Date.parse(last.created_at), src: 'pages-deploy', state: 'errored' };
      const ts = Date.parse(d[0].created_at);
      if (ts) return { ts, src: 'pages-deploy', state: 'pending' };
    }
  } catch { }
  try {
    const b = await gh('GET', `/repos/${repo}/pages/builds/latest`);
    const ts = Date.parse(b && b.updated_at);
    if (ts) return { ts, src: 'pages-build', state: b.status === 'built' ? 'success' : b.status === 'errored' ? 'errored' : 'pending' };
  } catch { }
  try {
    const c = await gh('GET', `/repos/${repo}/commits?path=index.html&sha=main&per_page=1`);
    const ts = Date.parse(c && c[0] && c[0].commit && c[0].commit.committer && c[0].commit.committer.date);
    if (ts) return { ts, src: 'index-commit', state: 'pending' };
  } catch { }
  return { ts: 0, src: null, state: 'none' };
}

// ---------- GitHub API ----------
export function makeGh(fetch, token, api = 'https://api.github.com') {
  return async (method, path, body, { raw } = {}) => {
    // raw (zip של artifact, יומן ריצה): GitHub עונה 302 לאחסון חיצוני. עוקבים ידנית ובלי כותרת ההרשאה, כדי שהטוקן לא יישלח החוצה
    let r = await fetch(api + path, {
      method, redirect: raw ? 'manual' : 'follow', signal: TO(30000),
      headers: { authorization: `Bearer ${token}`, accept: raw ? '*/*' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (raw && r.status >= 300 && r.status < 400) {
      const loc = r.headers && r.headers.get && r.headers.get('location');
      if (!loc) { const e = new Error(`GitHub ${method} ${path.split('?')[0]} → ${r.status} בלי location`); e.status = r.status; throw e; }
      r = await fetch(new URL(loc, api).href, { method: 'GET', signal: TO(60000) });
    }
    if (!r.ok) { const e = new Error(`GitHub ${method} ${path.split('?')[0]} → ${r.status}`); e.status = r.status; throw e; }
    if (raw === 'text') return r.text();
    if (raw === 'buf') return Buffer.from(await r.arrayBuffer());
    return r.status === 204 ? null : r.json();
  };
}

// ---------- M4 + M6 ----------
export async function backupRuns(gh, repo) {
  const r = await gh('GET', `/repos/${repo}/actions/workflows/backup.yml/runs?status=completed&per_page=30`);
  // הסינון לפי סטטוס נעשה כאן, לא רק בפרמטר
  return (r.workflow_runs || []).filter(x => x && x.status !== 'in_progress' && x.status !== 'queued' && Date.parse(x.created_at))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}
const runTime = r => Date.parse(r.updated_at || r.created_at);
export async function checkBackupRun({ gh, repo, runs, now = Date.now(), maxAgeH = 26 }) {
  try {
    runs = runs || await backupRuns(gh, repo);
    const run = runs[0];
    if (!run) return R('fail', 'אין אף ריצת גיבוי שהסתיימה');
    const age = hrs(now - runTime(run));
    if (run.conclusion !== 'success') return R('fail', `ריצת הגיבוי האחרונה: ${String(run.conclusion).slice(0, 20)} (לפני ${age} שעות)`, { ageH: age });
    if (!(age <= maxAgeH)) return R('fail', `הגיבוי המוצלח האחרון לפני ${age} שעות (מותר ${maxAgeH})`, { ageH: age });
    const a = await gh('GET', `/repos/${repo}/actions/runs/${run.id}/artifacts`);
    const has = (a.artifacts || []).some(x => /^yh-firestore-/.test(x.name) && !x.expired);
    if (!has) return R('fail', 'הריצה הצליחה אבל אין artifact של הגיבוי', { ageH: age });
    return R('pass', `success לפני ${age} שעות, artifact קיים`, { ageH: age });
  } catch (e) { return R('na', `GitHub API לא זמין (${e.status || 'רשת'})`); }
}
export const QUOTA_RE = /RESOURCE_EXHAUSTED|Quota exceeded|429 Too Many Requests|status(?: code)?[:= ]+429\b/i;
export async function checkQuota({ gh, repo, runs, now = Date.now(), windowH = 26 }) {
  try {
    runs = runs || await backupRuns(gh, repo);
    const bad = runs.filter(r => r.conclusion !== 'success' && now - runTime(r) < windowH * 3600000).slice(0, 3);
    if (!bad.length) return R('pass', `אין ריצת גיבוי שנכשלה ב-${windowH} שעות, אז אין סימן מכסה (זו לא מדידת מכסה אמיתית)`, { failedRuns: 0 });
    let read = 0, hit = 0;
    for (const run of bad) {
      let jobs = [];
      try { jobs = (await gh('GET', `/repos/${repo}/actions/runs/${run.id}/jobs`)).jobs || []; } catch { continue; }
      for (const j of jobs) {
        try { const t = await gh('GET', `/repos/${repo}/actions/jobs/${j.id}/logs`, null, { raw: 'text' }); read++; if (QUOTA_RE.test(t)) hit++; } catch { }
      }
    }
    if (hit) return R('fail', `נמצא סימן מכסה (RESOURCE_EXHAUSTED/429) ב-${hit} יומנים של ריצות גיבוי שנכשלו`, { failedRuns: bad.length, hits: hit });
    if (!read) return R('na', `${bad.length} ריצות גיבוי נכשלו, אבל היומנים שלהן לא זמינים`, { failedRuns: bad.length });
    return R('pass', `${bad.length} ריצות נכשלו, ב-${read} יומנים אין סימן מכסה`, { failedRuns: bad.length, logs: read });
  } catch (e) { return R('na', `GitHub API לא זמין (${e.status || 'רשת'})`); }
}

// ---------- M5: בדיקת חריגה בספירות (MON-QA-03) ----------
export function unzip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip פגום');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('zip פגום');
    const meth = buf.readUInt16LE(p + 10), csz = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nl).toString('utf8');
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28);
    const raw = buf.slice(ds, ds + csz);
    out[name] = meth === 0 ? raw : meth === 8 ? inflateRawSync(raw) : null;
    p += 46 + nl + xl + cl;
  }
  return out;
}
// מניפסט תקין: v=1, run_id תואם לריצה, docs ומספרי האוספים מספרים שלמים אי-שליליים, ולפחות אוסף אחד. מחזיר סיבה או null.
// run: מזהה ריצה, או { id, created_at, updated_at } — אז גם זמן המניפסט (at) חייב להיות בתוך חלון הריצה (±5 דקות)
export function manifestProblem(m, run) {
  const runId = run && typeof run === 'object' ? run.id : run;
  if (!m || typeof m !== 'object' || Array.isArray(m)) return 'לא אובייקט';
  if (m.v !== 1) return 'גרסה לא מוכרת';
  if (String(m.run_id) !== String(runId)) return 'run_id לא תואם לריצה';
  if (run && typeof run === 'object') {
    const at = typeof m.at === 'string' ? Date.parse(m.at) : NaN, a = Date.parse(run.created_at), b = Date.parse(run.updated_at || run.created_at);
    if (!Number.isFinite(at)) return 'זמן המניפסט (at) חסר או לא תקין';
    if (!(at >= a - 300000 && at <= b + 300000)) return 'זמן המניפסט (at) מחוץ לחלון הריצה';
  }
  // enc_sha256 נכתב בשלב המניפסט שאחרי ההצפנה. חסר = השלב נכשל או נקטע (למשל זמן) → המניפסט חלקי, הגיבוי המוצפן עצמו נשמר
  if (typeof m.enc_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(m.enc_sha256)) return 'חלקי: חסר enc_sha256 (שלב המניפסט שאחרי ההצפנה נכשל או נקטע)';
  if (!isCount(m.docs)) return 'docs לא מספר תקין';
  if (!m.paths || typeof m.paths !== 'object' || Array.isArray(m.paths)) return 'אין paths';
  const v = Object.values(m.paths);
  if (!v.length) return 'paths ריק';
  if (!v.every(isCount)) return 'ספירה לא מספרית או שלילית';
  if (v.reduce((a, b) => a + b, 0) !== m.docs) return 'סכום האוספים ≠ docs';
  return null;
}
// סף חריגה (לא מדד שלמות): אוסף שירד ביותר מ-dropPct% וגם ב-minAbs לפחות; סך הכל ירד ביותר מ-totalPct%.
// אוסף שהיה ונעלם = נכשל בלי קשר לסף. backups/ לא נכנס לגיבוי בכוונה (backup.mjs, SKIP) ולכן גם לא למניפסט.
export const M5_DEFAULTS = { dropPct: 20, minAbs: 5, totalPct: 10 };
export function compareManifests(prev, cur, o = M5_DEFAULTS) {
  const P = prev.paths, C = cur.paths, bad = [], gone = [];
  for (const k of Object.keys(P)) {
    const p = P[k], c = C[k] || 0, d = p - c;
    if (p > 0 && !c) gone.push(`${maskPath(k)}: ${p}→0`);
    else if (d >= o.minAbs && (d / p) * 100 > o.dropPct) bad.push(`${maskPath(k)}: ${p}→${c} (‎-${Math.round((d / p) * 100)}%)`);
  }
  const td = prev.docs - cur.docs;
  if (prev.docs && td > 0 && (td / prev.docs) * 100 > o.totalPct) bad.push(`סך הכל: ${prev.docs}→${cur.docs} (‎-${Math.round((td / prev.docs) * 100)}%)`);
  const n = { prevDocs: prev.docs, curDocs: cur.docs, collections: Object.keys(C).length, gone: gone.length, drops: bad.length };
  if (gone.length || bad.length) return R('fail', [gone.length ? `אוסף נעלם: ${gone.join(' · ')}` : '', bad.length ? `ירידה חריגה: ${bad.join(' · ')}` : ''].filter(Boolean).join(' · '), n);
  return R('pass', `${cur.docs} מסמכים (קודם ${prev.docs}), אין אוסף שנעלם ואין ירידה מעל ${o.dropPct}%`, n);
}
// הזוג: המניפסט של ריצת הגיבוי המוצלחת האחרונה, מול המניפסט של הריצה המוצלחת הקודמת מלילה אחר (עד 7 לילות אחורה).
// "לא נמדד (צפוי)" פג (R3+R4): manifestSince = הזמן שממנו כל גיבוי מוצלח חייב לייצר מניפסט — מקובץ ההגדרות server/mon-config.json (manifest_since), לא מ-YAML.
//   חלון התחלה = פחות מ-startNights (2) **לילות** שונים (לפי תאריך ישראל) עם גיבוי מוצלח מאז manifestSince, **וגם** פחות מ-startDays (3) ימי שעון קיר מאז.
//   שני גיבויים באותו לילה נספרים כלילה אחד. אחרי הפקיעה, אין זוג להשוואה = נכשל "אין כיסוי" (התראה), אף פעם לא "צפוי" ואף פעם לא אחוז מומצא.
//   בלי manifestSince תקין אין חלון בכלל. היסטוריה לא זמינה (API) = "לא נמדד" חולף (מתריע אחרי 2 ריצות ברצף).
//   R5 (MON-R4-QA-02): manifest_since בעתיד — עד futureMaxDays (7) = "טרם הגיע מועד ההפעלה" (חיווי נפרד, לא מדידה); מעבר לזה = נכשל "תצורה שגויה".
//   חלון שלילי לעולם לא מתקבל.
export async function checkManifest({ gh, repo, runs, now = Date.now(), maxAgeH = 26, opts = M5_DEFAULTS, manifestSince, startNights = 2, startDays = 3, futureMaxDays = 7 }) {
  if (manifestSince != null) {
    const sv = typeof manifestSince === 'string' ? Date.parse(manifestSince) : NaN;
    if (!Number.isFinite(sv)) return R('fail', 'תצורה שגויה: manifest_since לא תאריך תקין', null, { config: true });
    if (sv > now + futureMaxDays * 86400000) return R('fail', `תצורה שגויה: manifest_since (${manifestSince.slice(0, 10)}) רחוק בעתיד, מעל ${futureMaxDays} ימים — לא חלון תקין`, { daysAhead: Math.round((sv - now) / 8640000) / 10 }, { config: true });
    if (sv > now) return R('na', `טרם הגיע מועד ההפעלה של חובת המניפסט (${manifestSince.slice(0, 10)}, בעוד ${Math.round((sv - now) / 8640000) / 10} ימים) — לא מדידה`, null, { expected: true, notYet: true });
  }
  try {
    runs = runs || await backupRuns(gh, repo);
    const succ = runs.filter(r => r.conclusion === 'success');
    if (!succ.length) return R('na', 'אין ריצת גיבוי מוצלחת — ראו M4', null, EXP);
    const since = typeof manifestSince === 'string' ? Date.parse(manifestSince) : NaN;
    const post = Number.isFinite(since) ? succ.filter(r => Date.parse(r.created_at) >= since) : [];
    const nights = new Set(post.map(r => ilDate(Date.parse(r.created_at)))).size;
    const days = Number.isFinite(since) ? Math.floor((now - since) / 86400000 * 10) / 10 : null;
    const inStart = Number.isFinite(since) && nights < startNights && now - since < startDays * 86400000;
    const startNote = Number.isFinite(since) ? `${nights}/${startNights} לילות, ${days}/${startDays} ימים מאז ${manifestSince.slice(0, 10)}` : 'manifest_since לא מוגדר';
    const cur = succ[0];
    const age = hrs(now - runTime(cur));
    if (!(age <= maxAgeH)) return R('fail', `הגיבוי המוצלח האחרון לפני ${age} שעות — אין מניפסט טרי להשוואה`, { ageH: age });
    const l = await gh('GET', `/repos/${repo}/actions/artifacts?per_page=100`);
    const arts = (l.artifacts || []).filter(a => a && /^yh-manifest-\d+$/.test(a.name));
    const artOf = run => arts.find(a => a.name === `yh-manifest-${run.id}` && !a.expired && (!a.workflow_run || a.workflow_run.id == null || String(a.workflow_run.id) === String(run.id)));
    const load = async (run) => {
      const a = artOf(run); if (!a) return { missing: true };
      let m; try { const f = unzip(await gh('GET', `/repos/${repo}/actions/artifacts/${a.id}/zip`, null, { raw: 'buf' })); m = JSON.parse(f['manifest.json'].toString('utf8')); } catch (e) { if (e.status) throw e; return { problem: 'לא נקרא (zip/JSON פגום)' }; }
      const p = manifestProblem(m, run); return p ? { problem: p } : { m };
    };
    const c = await load(cur);
    if (c.missing) {
      if (arts.length) return R('fail', 'הגיבוי האחרון הצליח אבל אין לו מניפסט (היו מניפסטים קודם)', { ageH: age });
      if (inStart) return R('na', `עוד לא נוצר אף מניפסט — חלון התחלה (${startNote})`, { postNights: nights }, EXP);
      return R('fail', `אין כיסוי: אין אף מניפסט אחרי שחלון ההתחלה נגמר (${startNote})`, { postNights: nights });
    }
    if (c.problem) return R('fail', `המניפסט של הגיבוי האחרון פגום: ${c.problem}`, { ageH: age });
    const night = ilDate(Date.parse(cur.created_at));
    let owed = 0; // גיבויים מלילות קודמים, אחרי manifestSince, שהיו אמורים לתת מניפסט תקין ולא נתנו
    for (const r of succ.slice(1)) {
      if (ilDate(Date.parse(r.created_at)) === night) continue; // ריצה חוזרת באותו לילה = לא השוואה ללילה הקודם
      if (now - runTime(r) > 8 * 86400000) break;
      const p = await load(r);
      if (p.m) return compareManifests(p.m, c.m, opts);
      if (Number.isFinite(since) && Date.parse(r.created_at) >= since) owed++;
    }
    if (owed || !inStart) return R('fail', `אין כיסוי: אין מניפסט תקין מלילה קודם להשוואה (${owed ? owed + ' גיבויים מלילות קודמים בלי מניפסט תקין · ' : ''}${startNote}) — לא מחושב אחוז`, { curDocs: c.m.docs, owed });
    return R('na', `אין עדיין לילה קודם עם מניפסט — חלון התחלה (${startNote})`, { curDocs: c.m.docs }, EXP);
  } catch (e) { return R('na', `היסטוריית הגיבויים לא זמינה (GitHub ${e.status || 'רשת'})`); }
}

// ---------- M7: קריאה אחת בלבד ----------
const b64u = s => Buffer.from(s).toString('base64url');
export async function gToken(fetch, sa, now = Date.now()) {
  const iat = Math.floor(now / 1000), aud = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const un = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud, iat, exp: iat + 600 }));
  const jwt = un + '.' + createSign('RSA-SHA256').update(un).sign(sa.private_key).toString('base64url');
  const r = await fetch(aud, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString(), signal: TO(20000) });
  if (!r.ok) { const e = new Error('token'); e.status = r.status; throw e; }
  return (await r.json()).access_token;
}
const WD = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });
export function isWork(t) {
  const p = Object.fromEntries(WD.formatToParts(new Date(t)).map(x => [x.type, x.value]));
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].includes(p.weekday) && +p.hour >= 7 && +p.hour < 19;
}
export function workHoursBetween(from, to) {
  const S = 900000; let n = 0;
  for (let t = Math.max(from, to - 14 * 86400000); t < to; t += S) if (isWork(t)) n++;
  return n / 4;
}
// MON-QA-05 (R2): הבקרה משתמשת **רק** בחשבון קריאה נפרד (סוד FIREBASE_SA_RO, תפקיד Cloud Datastore Viewer או צר ממנו).
// אין נפילה ל-FIREBASE_SA של הגיבוי. חסר → "לא נמדד – חסר חשבון קריאה" ומתריע מיד (alert: true).
export async function checkSync({ fetch, saJson, docPath = 'projects/sm3', now = Date.now(), maxWorkH = 6, api = 'https://firestore.googleapis.com' }) {
  if (!saJson) return R('na', 'לא נמדד – חסר חשבון קריאה (FIREBASE_SA_RO)', null, { alert: true });
  let sa; try { sa = JSON.parse(saJson); } catch { return R('fail', 'FIREBASE_SA_RO לא תקין (JSON)'); }
  if (!sa || !sa.client_email || !sa.private_key || !sa.project_id) return R('fail', 'FIREBASE_SA_RO חסר שדות');
  try {
    const tok = await gToken(fetch, sa, now);
    const url = `${api}/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/${docPath}?mask.fieldPaths=mon_none_x`;
    const r = await fetch(url, { method: 'GET', headers: { authorization: `Bearer ${tok}` }, signal: TO(20000) });
    if (r.status === 404) return R('fail', 'מסמך הפרויקט לא נמצא', { reads: 1 });
    if (!r.ok) return R('na', `Firestore החזיר ${r.status}`, { reads: 1 });
    let j; try { j = await r.json(); } catch { return R('fail', 'תשובת Firestore לא תקינה', { reads: 1 }); }
    const up = Date.parse(j && j.updateTime);
    if (!up || up > now + 600000) return R('fail', 'אין updateTime תקין בתשובה', { reads: 1 });
    const wh = workHoursBetween(up, now), ageH = hrs(now - up);
    if (wh > maxWorkH) return R('fail', `אין פעילות: העדכון האחרון לפני ${ageH} שעות (${wh} שעות עבודה, מותר ${maxWorkH})`, { ageH, workH: wh, reads: 1 });
    return R('pass', `עדכון אחרון לפני ${ageH} שעות (${wh} שעות עבודה). זה לא מוכיח סנכרון, רק שמישהו כתב`, { ageH, workH: wh, reads: 1 });
  } catch (e) { return R('na', `Firestore לא נקרא (${e.status || 'רשת'})`); }
}

// ---------- M8: heartbeat ----------
export function checkLive(prevLastRun, now, maxGapH) {
  if (prevLastRun == null) return R('na', 'אין ריצה קודמת רשומה (ריצה ראשונה)', null, EXP);
  const t = typeof prevLastRun === 'string' ? Date.parse(prevLastRun) : NaN;
  if (!Number.isFinite(t)) return R('fail', 'זמן הריצה הקודמת לא תקין');
  if (t > now + 600000) return R('fail', 'זמן הריצה הקודמת בעתיד');
  const g = hrs(now - t);
  return g > maxGapH ? R('fail', `פער של ${g} שעות מהריצה הקודמת (מותר ${maxGapH})`, { gapH: g }) : R('pass', `${g} שעות מהריצה הקודמת`, { gapH: g });
}

// ---------- מצב ב-issue = ערוץ התיאום (JSON קריא למכונה) ----------
const MARK = '<!-- mon-state -->';
const isMap = (o, f) => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(f);
// null = אין סימון (issue חדש); { bad: true } = יש סימון אבל המצב פגום; אחרת המצב
export function parseState(body) {
  const i = (body || '').indexOf(MARK); if (i < 0) return null;
  const m = body.slice(i).match(/```json\n([\s\S]*?)\n```/);
  let s; try { s = m && JSON.parse(m[1]); } catch { return { bad: true }; }
  const ok = s && s.v === 1 && typeof s.last_run === 'string' && isMap(s.checks, c => c && ['pass', 'fail', 'na'].includes(c.s) && typeof c.reason === 'string')
    && isMap(s.mailed || {}, v => typeof v === 'string') && isMap(s.commented || {}, v => typeof v === 'string') && isMap(s.na_streak || {}, isCount)
    && Array.isArray(s.alerting || []) && (s.alerting || []).every(x => typeof x === 'string')
    && Array.isArray(s.recovered_pending || []) && (s.recovered_pending || []).every(x => typeof x === 'string')
    && (s.attempts == null || (typeof s.attempts === 'object' && !Array.isArray(s.attempts)));
  return ok ? s : { bad: true };
}
export function renderBody(st) {
  const rows = Object.entries(st.checks).map(([k, c]) => `| ${k} | ${NAMES[k] || k} | ${c.s === 'pass' ? '✅' : c.s === 'fail' ? '❌' : '⚪'} ${HE[c.s]}${c.s === 'na' && c.expected ? ' (צפוי)' : ''} | ${String(c.reason).replace(/\|/g, '/')} |`).join('\n');
  return `last_run: ${st.last_run}\nnext_due_by: ${st.next_due_by}\nalerting: ${(st.alerting || []).join(', ') || '—'}\n\n**עדכון אחרון:** ${st.last_run} · [הריצה](${st.run_url})\n\n| # | בדיקה | מצב | סיבה |\n|---|---|---|---|\n${rows}\n\n` +
    `הגוף הזה נכתב מחדש בכל ריצה. התראה חדשה או חזרה לתקינות = תגובה (לכל היותר אחת ביום לכל סוג). בלי פרטים אישיים, בלי מזהים ובלי סודות.\n` +
    `קריאה למכונה: GET issues?state=all&sort=updated&direction=desc, issue בשם "${TITLE}" שנפתח ע"י ${BOT}, הבלוק שאחרי הסימון mon-state. אם last_run עבר את next_due_by — הבקרה לא רצה.\n\n${MARK}\n\`\`\`json\n${JSON.stringify(st, null, 1)}\n\`\`\`\n`;
}
// מה מתריע: fail תמיד; na לא-צפוי רק אחרי naLimit ריצות ברצף
// alert: true = "לא נמדד" שמתריע מיד (למשל חסר חשבון קריאה)
export function alerting(checks, streak, naLimit) {
  return Object.keys(checks).filter(k => checks[k].s === 'fail' || (checks[k].s === 'na' && (checks[k].alert || (!checks[k].expected && (streak[k] || 0) >= naLimit))));
}
export async function findIssue(gh, repo) {
  const l = await gh('GET', `/repos/${repo}/issues?state=all&sort=updated&direction=desc&per_page=100`);
  const c = (Array.isArray(l) ? l : []).filter(i => i && !i.pull_request && i.title === TITLE && i.user && i.user.login === BOT)
    .sort((a, b) => (a.state === 'open' ? 0 : 1) - (b.state === 'open' ? 0 : 1) || b.number - a.number);
  return c[0] || null;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function mailHtml(where, kinds, checks, runUrl) {
  const li = kinds.map(k => `<li><b>${esc(k)} · ${esc(NAMES[k.replace(/^P\./, '')] || k)}:</b> ${esc(checks[k].reason)}</li>`).join('');
  return `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6"><h2 style="color:#8a1c1c;margin:0 0 8px">בקרה רציפה: התראה (${esc(where)})</h2><ul>${li}</ul>` +
    `<p><a href="${esc(runUrl)}">פרטי הריצה</a>. אותה התראה לא תישלח שוב היום. המצב המלא ב-issue "${esc(TITLE)}".</p></div>`;
}
// נתונים מהמאגר הציבורי = לא אמינים: מאמתים ומנקים לפני שהם נכנסים להתראה פרטית
export function publicAlerts(pubState) {
  const out = {};
  if (!pubState || pubState.bad || !pubState.checks) return out;
  for (const k of (pubState.alerting || [])) {
    if (typeof k !== 'string' || !/^M[123]$/.test(k)) continue;
    const c = pubState.checks[k]; if (!c || !['fail', 'na'].includes(c.s)) continue;
    out['P.' + k] = R('fail', 'מהבקרה הציבורית: ' + String(c.reason).replace(/[\u0000-\u001f<>`|]/g, ' ').slice(0, 200));
  }
  return out;
}
// מצב הבקרה הציבורית כפי שהפרטית רואה אותו (MON-QA-05 R2, סעיף 6.3):
//   M8P = גיל המצב: מעל warnH (3) = אזהרת פיילוט "הבקרה הציבורית לא דיווחה" (לא "האתר נפל"); M8PX = מעל escH (6) = הסלמה.
//   מצב ישן: P.M1–P.M3 מוצגים כ"מצב ידוע אחרון (גיל X)", לא ככשל נוכחי ולא מתריעים. issue לא נקרא = "אובדן ניטור ציבורי" (לא נמדד חולף).
//   זה גיל המצב בלבד; בעיות מסירה של הציבורית עצמה (issue לא נכתב) נראות כאן רק כגיל שעולה.
//   lastAgeH = גיל המצב הציבורי לפי הריצה הפרטית הקודמת + הזמן שעבר מאז (אם ידוע) — כך גם קריאה שנכשלת מדווחת גיל ומסלימה אחרי 6 שעות.
export function publicPart(pubState, now, { readErr, warnH = 3, escH = 6, lastAgeH } = {}) {
  if (readErr) {
    const a = Number.isFinite(lastAgeH) && lastAgeH >= 0 ? Math.round(lastAgeH * 10) / 10 : null;
    const ageTxt = a == null ? 'גיל לא ידוע' : `גיל ידוע אחרון לפחות ${a} שעות`;
    return { M8P: R('na', `אובדן ניטור ציבורי: ה-issue הציבורי לא נקרא (${readErr}) — ${ageTxt}`, a == null ? null : { ageH: a }),
      M8PX: a != null && a > escH ? R('fail', `הסלמה: אובדן ניטור ציבורי — ${ageTxt} (מעל ${escH}), והקריאה נכשלת`, { ageH: a }) : R('na', `אובדן ניטור ציבורי: ${ageTxt}`, null, EXP) };
  }
  if (!pubState) return { M8P: R('na', 'אובדן ניטור ציבורי: אין מצב ציבורי (הבקרה הציבורית לא כתבה אף פעם?)'), M8PX: R('na', 'אין מצב ציבורי', null, EXP) };
  if (pubState.bad) return { M8P: R('fail', 'אובדן ניטור ציבורי: המצב הציבורי פגום'), M8PX: R('na', 'המצב הציבורי פגום', null, EXP) };
  const t = typeof pubState.last_run === 'string' ? Date.parse(pubState.last_run) : NaN;
  if (!Number.isFinite(t) || t > now + 600000) return { M8P: R('fail', 'אובדן ניטור ציבורי: זמן הדיווח הציבורי לא תקין'), M8PX: R('na', 'זמן לא תקין', null, EXP) };
  const age = hrs(now - t);
  const out = {
    M8P: age > warnH ? R('fail', `אזהרת פיילוט: הבקרה הציבורית לא דיווחה ${age} שעות (מותר ${warnH}). זה לא אומר שהאתר נפל — אין מדידה עדכנית`, { ageH: age }) : R('pass', `דיווח ציבורי לפני ${age} שעות`, { ageH: age }),
    M8PX: age > escH ? R('fail', `הסלמה: אובדן ניטור ציבורי ${age} שעות (מעל ${escH})`, { ageH: age }) : R('pass', `גיל המצב הציבורי ${age} שעות (סף הסלמה ${escH})`, { ageH: age }),
  };
  const pa = publicAlerts(pubState);
  for (const [k, c] of Object.entries(pa)) out[k] = age > warnH ? R('na', `מצב ידוע אחרון (גיל ${age} שעות), לא מדידה נוכחית: ${c.reason}`, { ageH: age }, { expected: true, stale: true }) : c;
  return out;
}

// ---------- בודק דופק חיצוני (R4): משותף ל-mon-watch.mjs ול-workflow mon-watch ----------
// בעיה (ok=false) על: issue חסר/לא נקרא/פגום · זמנים לא תקינים · last_run בעתיד · next_due_by לפני last_run · טווח מעל maxSpanH ·
//   next_due_by שעבר · delivery.comment=pending ישן מ-pendingMin (הגוף הראשון נכתב ואישור המסירה לא) · issue לא ok.
// delivery = בעיות מסירה שלא מבטלות את הדופק (מייל לא נמסר, תגובה נכשלה ותנוסה שוב).
export function watchVerdict(repo, issue, st, now, err, { maxSpanH = 24, futureMin = 10, pendingMin = 20 } = {}) {
  const r = { repo, at: new Date(now).toISOString(), ok: false, problems: [], delivery: [] };
  if (err) { r.problems.push(`issue לא נקרא (${err})`); return r; }
  if (!issue) { r.problems.push('אין issue מצב — הבקרה לא כתבה אף פעם'); return r; }
  if (!st || st.bad) { r.problems.push('המצב ב-issue פגום'); return r; }
  const due = Date.parse(st.next_due_by), last = Date.parse(st.last_run);
  r.last_run = st.last_run; r.next_due_by = st.next_due_by;
  if (!Number.isFinite(due) || !Number.isFinite(last)) r.problems.push('זמנים לא תקינים במצב');
  else {
    r.ageH = Math.round((now - last) / 360000) / 10;
    if (last > now + futureMin * 60000) r.problems.push(`last_run בעתיד (${-r.ageH} שעות קדימה) — דופק לא אמין`);
    if (due > now + (maxSpanH * 60 + futureMin) * 60000) r.problems.push('next_due_by רחוק בעתיד יותר מהטווח המותר');
    if (due <= last) r.problems.push('next_due_by לא אחרי last_run');
    else if (due - last > maxSpanH * 3600000) r.problems.push(`טווח לא סביר: next_due_by − last_run = ${Math.round((due - last) / 360000) / 10} שעות (מותר ${maxSpanH})`);
    if (now > due) r.problems.push(`הבקרה לא דיווחה בזמן: last_run לפני ${r.ageH} שעות, next_due_by עבר`);
  }
  const d = st.delivery || {};
  if (d.issue && d.issue !== 'ok') r.problems.push(`delivery.issue=${d.issue}`);
  if (d.comment === 'pending') {
    const since = Date.parse(d.comment_since || st.last_run), m = Math.round((now - since) / 60000);
    if (!Number.isFinite(since) || now - since > pendingMin * 60000) r.problems.push(`מסירת תגובה לא הוכרעה (pending) כבר ${Number.isFinite(m) ? m : '?'} דקות — אישור המסירה לא נכתב`);
  }
  if (Array.isArray(st.alerting) && st.alerting.length) r.alerting = st.alerting;
  if (d.comment === 'failed') r.delivery.push('תגובה ב-issue נכשלה בריצה האחרונה (תנוסה שוב)');
  if (Array.isArray(st.alerting) && st.alerting.includes('MAIL')) r.delivery.push('מייל לא נמסר בריצה האחרונה');
  r.ok = r.problems.length === 0;
  return r;
}

// רישום מסירת המייל (R5): ה-artifact האחרון בשם mon-ledger-<run_id> (לא של הריצה הנוכחית). null אם אין / פגום.
export async function readLedger(gh, repo, curRunId) {
  const l = await gh('GET', `/repos/${repo}/actions/artifacts?per_page=100`);
  const c = (l.artifacts || []).filter(a => a && /^mon-ledger-\d+$/.test(a.name) && !a.expired && a.name !== `mon-ledger-${curRunId}`)
    .sort((a, b) => +b.name.slice(11) - +a.name.slice(11));
  if (!c[0]) return null;
  const f = unzip(await gh('GET', `/repos/${repo}/actions/artifacts/${c[0].id}/zip`, null, { raw: 'buf' }));
  let j; try { j = JSON.parse(f['ledger.json'].toString('utf8')); } catch { return null; }
  return j && j.v === 1 && isMap(j.mailed || {}, v => typeof v === 'string') ? j : null;
}

// הריצה כולה.
// deps: { gh, repo, where, runUrl, now, runChecks(prevState) → checks, mailer(subject, html) | null, naLimit, maxGapH, requireMail, log, summary }
// מסירה (MON-QA-01 R2): גוף ה-issue = ערוץ התיאום והדופק. לא נכתב → הריצה נכשלת (יציאה 1), גם אם המייל נמסר ("מייל נמסר, תיאום לא זמין").
// חותמות mailed / commented נכתבות רק אחרי תשובת הצלחה. תגובה שנכשלה תנוסה שוב בריצה הבאה באותו יום — רק הערוץ שלא נמסר.
// מצב המסירה נשמר ב-JSON (delivery של הריצה הזו + attempts שמצטבר בין ריצות).
// R5 (MON-R4-QA-01): ledger = { prev: { mailed } | null, save(obj) } — רישום מסירת מייל עמיד שלא תלוי ב-issue (artifact קטן לכל ריצה, נקרא בריצה הבאה).
//   נכתב מיד אחרי שה-SMTP קיבל, לפני כתיבת הגוף. כך כשל בכתיבת הגוף אחרי מייל מוצלח לא גורם למייל כפול בריצה הבאה.
//   אם גם ה-ledger וגם הגוף לא נשמרו — אין שום תיעוד: מסומן "לא ודאי" (כפילות אפשרית בריצה הבאה; אין הבטחה למייל יחיד).
//   קבלה ב-SMTP אינה הוכחה שהמייל הגיע לתיבה, ולכן הפלט אומר "SMTP קיבל", לא "נמסר".
export async function runMonitor({ gh, repo, where, runUrl, now = Date.now(), runChecks, mailer, naLimit = 2, maxGapH = 7, requireMail = true, log = console.log, summary, ledger = null }) {
  let issue = null, prev = null, readOk = true;
  try { issue = await findIssue(gh, repo); prev = issue ? parseState(issue.body) : null; } catch (e) { readOk = false; log(`issue המצב לא נקרא (${e.status || 'רשת'})`); }
  const checks = await runChecks(prev && !prev.bad ? prev : (prev && prev.bad ? { bad: true } : null));
  const P = prev && !prev.bad ? prev : {};
  const streak = {};
  for (const [k, c] of Object.entries(checks)) streak[k] = c.s === 'na' && !c.expected ? ((P.na_streak || {})[k] || 0) + 1 : 0;
  for (const [k, c] of Object.entries(checks)) if (c.s === 'na' && !c.expected && !c.alert && streak[k] >= naLimit) c.reason = `לא נמדד ${streak[k]} ריצות ברצף: ${c.reason}`;
  const today = ilDate(now), mailed = { ...(P.mailed || {}) }, commented = { ...(P.commented || {}) };
  const lm = ledger && ledger.prev && isMap(ledger.prev.mailed || {}, v => typeof v === 'string') ? ledger.prev.mailed || {} : {};
  for (const [k, d] of Object.entries(lm)) if (!mailed[k] || d > mailed[k]) mailed[k] = d; // הרישום העמיד גובר כשהגוף לא נשמר
  const attempts = { ...(P.attempts && typeof P.attempts === 'object' ? P.attempts : {}) };
  const alert = alerting(checks, streak, naLimit);
  const newMail = alert.filter(k => mailed[k] !== today);
  const newComment = alert.filter(k => commented[k] !== today);
  // "חזר לתקינות" רק למה שבאמת התריע בריצה הקודמת, ושעוד לא נמסרה עליו תגובת "חזר" (recovered_pending נשמר אם התגובה נכשלה)
  const recovered = [...new Set(Object.keys(checks).filter(k => checks[k].s === 'pass' && (P.alerting || []).includes(k)).concat((P.recovered_pending || []).filter(k => checks[k] && checks[k].s === 'pass')))];
  for (const [k, c] of Object.entries(checks)) log(`${k} ${HE[c.s]}${c.s === 'na' && c.expected ? ' (צפוי)' : ''} — ${c.reason}`);
  // ערוץ 1: מייל — חותמת רק אחרי הצלחה
  let mail = newMail.length ? (mailer ? 'pending' : (requireMail ? 'not-configured' : 'n/a')) : 'not-needed';
  if (mail === 'pending') {
    try { await mailer(`בקרה: ${newMail.join(', ')} (${where})`, mailHtml(where, newMail, checks, runUrl)); mail = 'sent'; for (const k of newMail) mailed[k] = today; log(`SMTP קיבל את המייל: ${newMail.join(', ')} (הגעה לתיבה לא מאומתת)`); }
    catch { mail = 'failed'; log('שליחת המייל נכשלה — ינסה שוב בריצה הבאה'); }
  }
  let mailRecord = mail === 'sent' ? 'none' : 'n/a';
  if (mail === 'sent' && ledger && ledger.save) {
    try { await ledger.save({ v: 1, mailed: { ...mailed }, at: new Date(now).toISOString() }); mailRecord = 'ledger'; }
    catch { log('רישום המסירה (ledger) לא נכתב'); }
  }
  if (mail === 'n/a') for (const k of newMail) mailed[k] = today;
  if (mail !== 'not-needed' && mail !== 'n/a') attempts.mail = { at: new Date(now).toISOString(), result: mail };
  const alertingAll = alert.concat(mail === 'failed' || mail === 'not-configured' ? ['MAIL'] : []);
  const old = ilDate(now - 7 * 86400000);
  // זהות אירוע (R4): כל שורת תגובה נושאת סימון <!-- mon-evt:… --> (סוג@יום). לפני שליחה חוזרת מחפשים את הסימון בתגובות הקיימות.
  const evA = k => `${k}@${today}`, evR = k => `ok:${k}@${today}`;
  const lineA = k => `❌ ${k} ${NAMES[k.replace(/^P\./, '')] || ''}: ${checks[k].reason} <!-- mon-evt:${evA(k)} -->`;
  const lineR = k => `✅ ${k} ${NAMES[k.replace(/^P\./, '')] || ''}: חזר לתקינות <!-- mon-evt:${evR(k)} -->`;
  const lines = newComment.map(lineA).concat(recovered.map(lineR));
  const st = { v: 1, where, repo, last_run: new Date(now).toISOString(), next_due_by: new Date(now + maxGapH * 3600000).toISOString(), run_url: runUrl,
    alerting: alertingAll, delivery: { mail, ...(mail === 'sent' ? { mail_meaning: 'SMTP קיבל; הגעה לתיבה לא מאומתת' } : {}), issue: 'ok', comment: lines.length ? 'pending' : 'not-needed', ...(lines.length ? { comment_since: new Date(now).toISOString() } : {}) }, checks, mailed, commented, attempts,
    recovered_pending: recovered, na_streak: streak };
  const clean = () => { for (const m of [mailed, commented]) for (const k of Object.keys(m)) if (m[k] < old) delete m[k]; };
  clean();
  // ערוץ 2: גוף ה-issue (דופק + תיאום). ערוץ 3: תגובה. אחריה גוף מעודכן עם החותמות — רק אם התגובה הצליחה.
  let issueSt = readOk ? 'pending' : 'read-failed', comment = st.delivery.comment, comments = 0, confirm = 'not-needed', created = false;
  if (readOk) {
    try {
      const body = renderBody(st);
      if (!issue) { issue = await gh('POST', `/repos/${repo}/issues`, { title: TITLE, body }); created = true; }
      else await gh('PATCH', `/repos/${repo}/issues/${issue.number}`, { body, ...(issue.state !== 'open' ? { state: 'open' } : {}) });
      issueSt = 'ok';
    } catch (e) { issueSt = 'failed'; log(`עדכון גוף ה-issue נכשל (${e.status || 'רשת'})`); }
  }
  if (issueSt === 'ok' && lines.length) {
    // אימות לפי זהות אירוע: מה שכבר נמסר (גם אם החותמת שלו לא נשמרה בריצה קודמת) לא נשלח שוב
    const seen = new Set();
    if (!created) {
      try {
        const cs = await gh('GET', `/repos/${repo}/issues/${issue.number}/comments?since=${new Date(now - 48 * 3600000).toISOString()}&per_page=100`);
        for (const c of (Array.isArray(cs) ? cs : [])) if (c && c.user && c.user.login === BOT) for (const m of String(c.body || '').matchAll(/<!-- mon-evt:(\S+) -->/g)) seen.add(m[1]);
      } catch (e) { log(`חיפוש תגובות קודמות נכשל (${e.status || 'רשת'}) — שולח בכל זאת (עדיף כפול מאשר חסר)`); }
    }
    const sendA = newComment.filter(k => !seen.has(evA(k))), sendR = recovered.filter(k => !seen.has(evR(k)));
    const dup = lines.length - sendA.length - sendR.length;
    if (dup) log(`${dup} שורות כבר נמסרו (סימון אירוע נמצא) — לא נשלחות שוב`);
    const out = sendA.map(lineA).concat(sendR.map(lineR));
    try {
      if (out.length) { await gh('POST', `/repos/${repo}/issues/${issue.number}/comments`, { body: out.join('\n') + `\n\n[הריצה](${runUrl})` }); comments++; }
      comment = out.length ? 'ok' : 'ok-verified'; for (const k of newComment) commented[k] = today; st.recovered_pending = [];
    } catch (e) {
      comment = 'failed'; for (const k of newComment) if (seen.has(evA(k))) commented[k] = today;
      st.recovered_pending = recovered.filter(k => !seen.has(evR(k)));
      log(`התגובה ב-issue נכשלה (${e.status || 'רשת'}) — תנוסה שוב בריצה הבאה`);
    }
    st.delivery.comment = comment; delete st.delivery.comment_since; attempts.comment = { at: st.last_run, result: comment };
    try { await gh('PATCH', `/repos/${repo}/issues/${issue.number}`, { body: renderBody(st) }); confirm = 'ok'; }
    catch (e) { confirm = 'failed'; log(`עדכון אישור המסירה בגוף נכשל (${e.status || 'רשת'}) — הגוף נשאר "pending"; הבודק החיצוני יתריע`); }
  }
  st.delivery.issue = issueSt;
  // קוד יציאה: גוף ה-issue לא נכתב = אין דופק ואין תיאום → 1, בלי קשר למייל
  // R4: גם אישור המסירה שלא נכתב (הגוף נשאר pending) = ריצה אדומה — לא מחכים לדופק הבא כדי לגלות
  const exitCode = issueSt === 'ok' && confirm !== 'failed' ? 0 : 1;
  if (mail === 'sent' && issueSt === 'ok') mailRecord = mailRecord === 'ledger' ? 'ledger+body' : 'body';
  const mailCertain = mail !== 'sent' || mailRecord !== 'none';
  const verdict = (issueSt === 'ok' ? (confirm === 'failed' ? 'תיאום חלקי: אישור המסירה לא נכתב (הגוף נשאר pending)' : comment === 'failed' ? 'תיאום נכתב, תגובה נכשלה (תנוסה שוב)' : 'תיאום נכתב')
    : mail === 'sent' ? 'מייל התקבל ב-SMTP (הגעה לתיבה לא מאומתת), תיאום לא זמין' : 'מייל לא נשלח, תיאום לא זמין')
    + (mail === 'sent' && issueSt !== 'ok' ? (mailRecord === 'ledger' ? ' · תיעוד המייל: ledger בלבד — אם העלאתו תיכשל, מייל כפול אפשרי (לא ודאי)' : ' · אין שום תיעוד למייל — מייל כפול אפשרי בריצה הבאה (לא ודאי)') : '');
  log(`מסירה: מייל=${mail} (תיעוד: ${mailRecord}${mailCertain ? '' : ', לא ודאי'}) · issue=${issueSt} · תגובה=${comment} · אישור=${confirm} · ${verdict} · יציאה=${exitCode}`);
  if (summary) summary(`## ${TITLE} (${where})\n\n**${verdict}** · last_run: ${st.last_run} · התראות: ${alertingAll.join(', ') || '—'} · מייל: ${mail} · issue: ${issueSt} · תגובה: ${comment}\n\n| # | בדיקה | מצב | סיבה |\n|---|---|---|---|\n` +
    Object.entries(checks).map(([k, c]) => `| ${k} | ${NAMES[k.replace(/^P\./, '')] || k} | ${HE[c.s]}${c.s === 'na' && c.expected ? ' (צפוי)' : ''} | ${String(c.reason).replace(/\|/g, '/')} |`).join('\n') + '\n');
  return { checks, mailed: mail === 'sent' ? newMail : [], comments, state: st, exitCode, delivery: st.delivery, verdict, mailRecord };
}

// ---------- מסלול דמה (R4): הרצה ידנית כשהשער כבוי ----------
// חוסם את fetch הגלובלי, מריץ את runMonitor פעמיים מול issue בזיכרון ומייל בזיכרון, ובודק ש-dedupe עובד. שום פנייה לייצור.
// R5 (MON-R4-QA-03): שעון מוזרק. ברירת מחדל = שעון קבוע (DRY_T0, 12:00 בישראל) כך ששתי הריצות (t0, t0+שעה) תמיד באותו תאריך ישראל.
//   אם השעון שניתן גורם לחציית תאריך — הציפייה היא מייל ותגובה אחת **לכל יום** (לא כשל כוזב).
export const DRY_T0 = Date.parse('2026-01-15T10:00:00Z');
export async function dryRun({ where, log = console.log, summary, now = DRY_T0 } = {}) {
  let net = 0;
  globalThis.fetch = async () => { net++; throw new Error('dry: רשת חסומה'); };
  const mem = { issue: null, comments: [], mails: 0 };
  const gh = async (method, path, body) => {
    if (method === 'GET' && /\/issues\?/.test(path)) return mem.issue ? [mem.issue] : [];
    if (method === 'GET' && /\/comments/.test(path)) return mem.comments.map(b => ({ body: b, user: { login: BOT } }));
    if (method === 'POST' && /\/issues$/.test(path)) return (mem.issue = { number: 1, title: body.title, state: 'open', body: body.body, user: { login: BOT } });
    if (method === 'PATCH') { Object.assign(mem.issue, body); return mem.issue; }
    if (method === 'POST' && /\/comments$/.test(path)) { mem.comments.push(body.body); return {}; }
    throw Object.assign(new Error('dry'), { status: 404 });
  };
  const checks = () => ({ M1: R('fail', 'דמה: כשל לבדיקת המסלול'), M2: R('pass', 'דמה') });
  const t0 = now, q = () => { };
  const a = await runMonitor({ gh, repo: 'dry/dry', where: where + ' · דמה', runUrl: 'dry', now: t0, runChecks: async () => checks(), mailer: async () => { mem.mails++; }, log: q });
  const b = await runMonitor({ gh, repo: 'dry/dry', where: where + ' · דמה', runUrl: 'dry', now: t0 + 3600000, runChecks: async () => checks(), mailer: async () => { mem.mails++; }, log: q });
  const days = new Set([ilDate(t0), ilDate(t0 + 3600000)]).size; // 1 = אותו יום, 2 = חציית תאריך ישראל
  const ok = a.exitCode === 0 && b.exitCode === 0 && mem.mails === days && mem.comments.length === days && net === 0;
  const msg = `מסלול דמה (MON_ENABLED כבוי): ${ok ? 'תקין' : 'נכשל'} · שעון ${ilDate(t0)}${days > 1 ? ' → ' + ilDate(t0 + 3600000) : ''} (ישראל) · issue בזיכרון, מיילים בזיכרון ${mem.mails} (צפוי ${days}), תגובות ${mem.comments.length}, פניות של הבקרה לרשת ${net}. שום פנייה לייצור (Firebase, מייל, כתיבה ל-GitHub).`;
  log(msg); if (summary) summary(`## ${TITLE} (${where})\n\n${msg}\n`);
  return ok;
}
