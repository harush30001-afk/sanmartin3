// בקרה רציפה (SPEC_MON_1214, יהב 14.12 "מאושר": מאגר ציבורי, מייל בכשל, סנכרון אפשרות 1 קריאה בלבד, מניפסט ספירות).
// הלוגיקה כולה כאן, בלי רשת משלה: fetch / GitHub / מייל מוזרקים מבחוץ, כך שהבדיקות (mon-selftest.mjs) רצות בלי רשת ובלי סודות.
// ⚠ עותק זהה בשני מאגרים: sanmartin3-src/server/mon-lib.mjs ו-sanmartin3/.github/mon/mon-lib.mjs. משנים את שניהם יחד (וגם את mon-selftest.mjs).
// כללים: אף פעם לא כותבים ל-Firestore. M7 = קריאה אחת בדיוק (מטא-דאטה בלבד, mask בלי שדות). אף פעם לא מדפיסים סודות או תוכן נתונים — רק עבר/נכשל ומספרים.
import { createHash, createSign } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';

export const TITLE = 'בקרה רציפה — מצב';
export const HE = { pass: 'עבר', fail: 'נכשל', na: 'לא נמדד' };
export const NAMES = {
  M1: 'האתר החי עולה', M2: 'הגרסה החיה = הגרסה שאושרה', M3: 'האתר החי = הקובץ ב-main',
  M4: 'הגיבוי הלילי הצליח', M5: 'הגיבוי שלם (מניפסט ספירות)', M6: 'סימן מכסה ב-Firestore',
  M7: 'פעילות בפרויקט (קריאה בלבד, לא הוכחת סנכרון)', M8: 'הבקרה הזו חיה', M8P: 'הבקרה הציבורית (האתר) חיה',
};
const R = (s, reason, n) => (n ? { s, reason, n } : { s, reason });
export const sha256 = b => createHash('sha256').update(b).digest('hex');
export const ilDate = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date(t));
const hrs = ms => Math.round(ms / 360000) / 10;
const TO = ms => AbortSignal.timeout(ms);

// ---------- רשת: האם למריץ יש יציאה בכלל (כדי ש"אין רשת" ייצא "לא נמדד" ולא "נכשל" או "עבר") ----------
export async function online(fetch) {
  try { const r = await fetch('https://api.github.com/zen', { signal: TO(10000) }); return r.status > 0; } catch { return false; }
}

// ---------- M1–M3: האתר החי (מאגר ציבורי) ----------
// base: כתובת האתר עם / בסוף · localIndex: index.html מ-main (Buffer) · expectedAppv: התוכן של expected_appv · headTs: זמן ה-commit האחרון ב-main (שניות)
export async function checkSite({ fetch, base, files = ['index.html', 'd.html', 'sw.js'], localIndex, expectedAppv, headTs, now = Date.now(), graceMin = 20 }) {
  const codes = []; let errs = 0, live = null;
  for (const f of files) {
    try {
      const r = await fetch(base + f + '?mon=' + now, { cache: 'no-store', headers: { 'cache-control': 'no-cache' }, signal: TO(20000) });
      codes.push(r.status);
      if (f === 'index.html' && r.status === 200) live = Buffer.from(await r.arrayBuffer());
    } catch { codes.push(0); errs++; }
  }
  const out = {};
  if (errs && !(await online(fetch))) {
    for (const k of ['M1', 'M2', 'M3']) out[k] = R('na', 'אין רשת ביציאה מהמריץ — לא נבדק');
    return out;
  }
  const ok = codes.filter(c => c === 200).length;
  out.M1 = ok === files.length ? R('pass', `${ok}/${files.length} קבצים החזירו 200`, { ok, of: files.length })
    : R('fail', `${ok}/${files.length} קבצים החזירו 200 · קודים: ${files.map((f, i) => f + '=' + (codes[i] || 'אין חיבור')).join(', ')}`, { ok, of: files.length, codes });
  const fresh = headTs && (now - headTs * 1000) < graceMin * 60000; // פריסה טרייה: GitHub Pages עוד מתעדכן
  // M2: APPV חי מול expected_appv
  const exp = expectedAppv == null ? null : (String(expectedAppv).match(/\d+/) || [])[0];
  if (!live) out.M2 = R('na', 'index.html החי לא נטען');
  else if (!exp) out.M2 = R('na', 'אין קובץ expected_appv (או שהוא ריק)');
  else {
    const m = live.toString('utf8').match(/const APPV\s*=\s*(\d+)/);
    const appv = m ? m[1] : null;
    if (appv === exp) out.M2 = R('pass', `APPV חי ${appv} = מאושר ${exp}`, { live: +appv, expected: +exp });
    else if (fresh) out.M2 = R('na', `פריסה לפני פחות מ-${graceMin} דקות — מחכים שהאתר יתעדכן (חי ${appv}, מאושר ${exp})`);
    else out.M2 = R('fail', appv ? `APPV חי ${appv} ≠ מאושר ${exp}` : 'לא נמצא const APPV באתר החי', { live: appv ? +appv : null, expected: +exp });
  }
  // M3: hash של index.html החי מול הקובץ ב-main
  if (!live) out.M3 = R('na', 'index.html החי לא נטען');
  else if (!localIndex) out.M3 = R('na', 'אין index.html מקומי מ-main');
  else {
    const a = sha256(live), b = sha256(localIndex);
    if (a === b) out.M3 = R('pass', `hash זהה (${a.slice(0, 12)})`, { bytes: live.length });
    else if (fresh) out.M3 = R('na', `פריסה לפני פחות מ-${graceMin} דקות — מחכים שהאתר יתעדכן`);
    else out.M3 = R('fail', `hash שונה: חי ${a.slice(0, 12)} · main ${b.slice(0, 12)} (${live.length} מול ${localIndex.length} בתים)`, { liveBytes: live.length, mainBytes: localIndex.length });
  }
  return out;
}

// ---------- GitHub API ----------
export function makeGh(fetch, token, api = 'https://api.github.com') {
  return async (method, path, body, { raw } = {}) => {
    // raw (zip של artifact, יומן ריצה): GitHub עונה 302 לאחסון חיצוני. עוקבים ידנית ובלי כותרת ההרשאה, כדי שהטוקן לא יישלח החוצה והאחסון לא ידחה
    let r = await fetch(api + path, {
      method, redirect: raw ? 'manual' : 'follow', signal: TO(30000),
      headers: { authorization: `Bearer ${token}`, accept: raw ? '*/*' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (raw && r.status >= 300 && r.status < 400) {
      const loc = r.headers && r.headers.get && r.headers.get('location');
      if (!loc) { const e = new Error(`GitHub ${method} ${path.split('?')[0]} → ${r.status} בלי location`); e.status = r.status; throw e; }
      r = await fetch(loc, { method: 'GET', signal: TO(60000) });
    }
    if (!r.ok) { const e = new Error(`GitHub ${method} ${path.split('?')[0]} → ${r.status}`); e.status = r.status; throw e; }
    if (raw === 'text') return r.text();
    if (raw === 'buf') return Buffer.from(await r.arrayBuffer());
    return r.status === 204 ? null : r.json();
  };
}

// ---------- M4 + M6: ריצות backup.yml ----------
export async function backupRuns(gh, repo) {
  const r = await gh('GET', `/repos/${repo}/actions/workflows/backup.yml/runs?status=completed&per_page=10`);
  return (r.workflow_runs || []).slice().sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}
export async function checkBackupRun({ gh, repo, runs, now = Date.now(), maxAgeH = 26 }) {
  try {
    runs = runs || await backupRuns(gh, repo);
    const run = runs[0];
    if (!run) return R('na', 'אין אף ריצת גיבוי שהסתיימה');
    const age = hrs(now - Date.parse(run.updated_at || run.created_at));
    if (run.conclusion !== 'success') return R('fail', `ריצת הגיבוי האחרונה: ${run.conclusion} (לפני ${age} שעות)`, { conclusion: run.conclusion, ageH: age });
    if (age > maxAgeH) return R('fail', `הגיבוי המוצלח האחרון לפני ${age} שעות (מותר ${maxAgeH})`, { ageH: age });
    const a = await gh('GET', `/repos/${repo}/actions/runs/${run.id}/artifacts`);
    const has = (a.artifacts || []).some(x => /^yh-firestore-/.test(x.name) && !x.expired);
    if (!has) return R('fail', 'הריצה הצליחה אבל אין artifact של הגיבוי', { ageH: age });
    return R('pass', `success לפני ${age} שעות, artifact קיים`, { ageH: age });
  } catch (e) { return R('na', `GitHub API לא זמין (${e.status || 'רשת'})`); }
}
// M6: אין מדידת מכסה אמיתית (דורש monitoring.viewer). מחפשים סימן מכסה ביומני ריצות גיבוי שנכשלו ב-26 השעות האחרונות.
export const QUOTA_RE = /RESOURCE_EXHAUSTED|Quota exceeded|429 Too Many Requests|status(?: code)?[:= ]+429\b/i;
export async function checkQuota({ gh, repo, runs, now = Date.now(), windowH = 26 }) {
  try {
    runs = runs || await backupRuns(gh, repo);
    const bad = runs.filter(r => r.conclusion !== 'success' && now - Date.parse(r.updated_at || r.created_at) < windowH * 3600000).slice(0, 3);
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

// ---------- M5: מניפסט ספירות ----------
// unzip מינימלי (artifact של GitHub = zip). קורא את ה-central directory, אז עובד גם עם data descriptor.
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
// סף: אוסף שירד ביותר מ-dropPct% וגם ב-minAbs מסמכים לפחות = נכשל. אוסף שנעלם (היו בו minAbs ומעלה) = נכשל. סך הכל ירד ביותר מ-totalPct% = נכשל.
export const M5_DEFAULTS = { dropPct: 20, minAbs: 5, totalPct: 10 };
export function compareManifests(prev, cur, o = M5_DEFAULTS) {
  const P = prev.paths || prev.cols || {}, C = cur.paths || cur.cols || {}, bad = [];
  for (const k of Object.keys(P)) {
    const p = P[k] || 0, c = C[k] || 0, d = p - c;
    if (d >= o.minAbs && (d / p) * 100 > o.dropPct) bad.push(`${k}: ${p}→${c} (‎-${Math.round((d / p) * 100)}%)`);
  }
  const td = (prev.docs || 0) - (cur.docs || 0);
  if (prev.docs && td > 0 && (td / prev.docs) * 100 > o.totalPct) bad.push(`סך הכל: ${prev.docs}→${cur.docs} (‎-${Math.round((td / prev.docs) * 100)}%)`);
  const n = { prevDocs: prev.docs || 0, curDocs: cur.docs || 0, collections: Object.keys(C).length };
  return bad.length ? R('fail', `ירידה חריגה מול הלילה הקודם: ${bad.join(' · ')}`, { ...n, drops: bad.length })
    : R('pass', `${cur.docs} מסמכים (קודם ${prev.docs}), אין ירידה מעל ${o.dropPct}% באף אוסף`, n);
}
export async function checkManifest({ gh, repo, opts = M5_DEFAULTS }) {
  try {
    const l = await gh('GET', `/repos/${repo}/actions/artifacts?per_page=100`);
    const m = (l.artifacts || []).filter(a => /^yh-manifest-/.test(a.name) && !a.expired).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    if (m.length < 2) return R('na', `יש ${m.length} מניפסטים, צריך 2 להשוואה (מתחיל אחרי שני לילות עם המניפסט)`);
    const get = async a => { const f = unzip(await gh('GET', `/repos/${repo}/actions/artifacts/${a.id}/zip`, null, { raw: 'buf' })); const j = f['manifest.json']; if (!j) throw new Error('אין manifest.json'); return JSON.parse(j.toString('utf8')); };
    const cur = await get(m[0]), prev = await get(m[1]);
    return compareManifests(prev, cur, opts);
  } catch (e) { return R('na', `המניפסט לא נקרא (${e.status || e.message})`); }
}

// ---------- M7: סנכרון אפשרות 1 — קריאה אחת בלבד ----------
const b64u = s => Buffer.from(s).toString('base64url');
export async function gToken(fetch, sa, now = Date.now()) {
  const iat = Math.floor(now / 1000), aud = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const un = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud, iat, exp: iat + 600 }));
  const jwt = un + '.' + createSign('RSA-SHA256').update(un).sign(sa.private_key).toString('base64url');
  const r = await fetch(aud, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString(), signal: TO(20000) });
  if (!r.ok) { const e = new Error('token'); e.status = r.status; throw e; }
  return (await r.json()).access_token;
}
// שעות עבודה: א׳–ה׳ 07:00–19:00 שעון ישראל. מחזיר כמה שעות עבודה עברו בין from ל-to (בקפיצות של 15 דקות, עד 14 יום אחורה).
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
export async function checkSync({ fetch, saJson, docPath = 'projects/sm3', now = Date.now(), maxWorkH = 6 }) {
  if (!saJson) return R('na', 'אין FIREBASE_SA — לא נבדק');
  let sa; try { sa = JSON.parse(saJson); } catch { return R('na', 'FIREBASE_SA לא תקין (JSON)'); }
  try {
    const tok = await gToken(fetch, sa, now);
    // קריאה אחת בלבד: GET למסמך אחד עם mask על שדה שלא קיים, כך שחוזרים רק name/createTime/updateTime — בלי תוכן
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/${docPath}?mask.fieldPaths=mon_none_x`;
    const r = await fetch(url, { method: 'GET', headers: { authorization: `Bearer ${tok}` }, signal: TO(20000) });
    if (r.status === 404) return R('fail', `המסמך ${docPath} לא נמצא`, { reads: 1 });
    if (!r.ok) return R('na', `Firestore החזיר ${r.status}`, { reads: 1 });
    const j = await r.json(), up = Date.parse(j.updateTime);
    if (!up) return R('na', 'אין updateTime בתשובה', { reads: 1 });
    const wh = workHoursBetween(up, now), ageH = hrs(now - up);
    if (wh > maxWorkH) return R('fail', `אין פעילות: העדכון האחרון לפני ${ageH} שעות (${wh} שעות עבודה, מותר ${maxWorkH})`, { ageH, workH: wh, reads: 1 });
    return R('pass', `עדכון אחרון לפני ${ageH} שעות (${wh} שעות עבודה). זה לא מוכיח סנכרון, רק שמישהו כתב`, { ageH, workH: wh, reads: 1 });
  } catch (e) { return R('na', `Firestore לא נקרא (${e.status || 'רשת'})`); }
}

// ---------- M8: הבקרה חיה ----------
export function checkLive(prevLastRun, now, maxGapH) {
  if (!prevLastRun) return R('na', 'אין ריצה קודמת רשומה (ריצה ראשונה)');
  const g = hrs(now - Date.parse(prevLastRun));
  return g > maxGapH ? R('fail', `פער של ${g} שעות מהריצה הקודמת (מותר ${maxGapH})`, { gapH: g }) : R('pass', `${g} שעות מהריצה הקודמת`, { gapH: g });
}

// ---------- מצב ב-issue (גם מאגר הכפילויות, גם מקור ל-M8, גם הקובץ שסשן התיאום קורא) ----------
const MARK = '<!-- mon-state -->';
export function parseState(body) {
  const i = (body || '').indexOf(MARK); if (i < 0) return null;
  const m = body.slice(i).match(/```json\n([\s\S]*?)\n```/);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}
export function renderBody(st) {
  const rows = Object.entries(st.checks).map(([k, c]) => `| ${k} | ${NAMES[k] || k} | ${c.s === 'pass' ? '✅' : c.s === 'fail' ? '❌' : '⚪'} ${HE[c.s]} | ${String(c.reason).replace(/\|/g, '/')} |`).join('\n');
  return `**עדכון אחרון:** ${st.last_run} · [הריצה](${st.run_url})\n\n| # | בדיקה | מצב | סיבה |\n|---|---|---|---|\n${rows}\n\n` +
    `הגוף הזה נכתב מחדש בכל ריצה. כשל חדש או חזרה לתקינות = תגובה (לכל היותר אחת ביום לכל סוג). בלי פרטים אישיים ובלי סודות, מספרים בלבד.\n\n${MARK}\n\`\`\`json\n${JSON.stringify(st, null, 1)}\n\`\`\`\n`;
}
// מחליט על מייל ותגובות. dedupe: כל סוג כשל (מזהה הבדיקה) נשלח לכל היותר פעם אחת ביום (תאריך ישראל).
// מייל ותגובה נספרים בנפרד: מייל שנכשל (SMTP) ינסה שוב בריצה הבאה, אבל התגובה ב-issue לא תחזור כל שעה.
export function decide(prev, checks, now) {
  const today = ilDate(now), mailed = { ...((prev && prev.mailed) || {}) }, commented = { ...((prev && prev.commented) || {}) };
  const fails = Object.keys(checks).filter(k => checks[k].s === 'fail');
  const newKinds = fails.filter(k => mailed[k] !== today);
  const newComment = fails.filter(k => commented[k] !== today);
  const recovered = Object.keys(checks).filter(k => checks[k].s === 'pass' && prev && prev.checks && prev.checks[k] && prev.checks[k].s === 'fail');
  return { today, mailed, commented, fails, newKinds, newComment, recovered };
}

// רק issue שפתח הבוט של Actions: במאגר ציבורי כל אחד יכול לפתוח issue באותו שם ולזייף את המצב (ולהשתיק התראות). הסינון כאן, לא בפרמטר של ה-API.
export const BOT = 'github-actions[bot]';
export async function findIssue(gh, repo) {
  const l = await gh('GET', `/repos/${repo}/issues?state=all&sort=created&direction=desc&per_page=100`);
  const c = (l || []).filter(i => !i.pull_request && i.title === TITLE && i.user && i.user.login === BOT).sort((a, b) => (a.state === 'open' ? 0 : 1) - (b.state === 'open' ? 0 : 1) || b.number - a.number);
  return c[0] || null;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function mailHtml(where, kinds, checks, runUrl) {
  const li = kinds.map(k => `<li><b>${esc(k)} · ${esc(NAMES[k] || k)}:</b> ${esc(checks[k].reason)}</li>`).join('');
  return `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6"><h2 style="color:#8a1c1c;margin:0 0 8px">בקרה רציפה: נמצא כשל (${esc(where)})</h2><ul>${li}</ul>` +
    `<p><a href="${esc(runUrl)}">פרטי הריצה</a>. אותו כשל לא יישלח שוב היום. המצב המלא נמצא ב-issue "${esc(TITLE)}" במאגר.</p></div>`;
}

// הריצה כולה. deps: { gh, repo, where, runUrl, now, runChecks(prevState) → checks, mailer(subject, html) | null, log, summary(md) }
export async function runMonitor({ gh, repo, where, runUrl, now = Date.now(), runChecks, mailer, log = console.log, summary }) {
  let issue = null, prev = null, prevOk = true;
  try { issue = await findIssue(gh, repo); prev = issue ? parseState(issue.body) : null; } catch (e) { prevOk = false; log(`issue המצב לא נקרא (${e.status || 'רשת'}) — שולח מייל על כל כשל (עדיף כפול מאשר כלום)`); }
  const checks = await runChecks(prev);
  const d = decide(prevOk ? prev : null, checks, now);
  for (const [k, c] of Object.entries(checks)) log(`${k} ${HE[c.s]} — ${c.reason}`);
  let mailedNow = [];
  if (d.newKinds.length) {
    if (!mailer) log('אין סודות מייל — הכשל מדווח רק ב-issue ובסיכום הריצה');
    else {
      try {
        await mailer(`בקרה: נכשל ${d.newKinds.join(', ')} (${where})`, mailHtml(where, d.newKinds, checks, runUrl));
        mailedNow = d.newKinds; for (const k of mailedNow) d.mailed[k] = d.today; log(`מייל נשלח: ${mailedNow.join(', ')}`);
      } catch (e) { log('שליחת המייל נכשלה — ינסה שוב בריצה הבאה'); }
    }
  }
  // בלי סודות מייל אין מה לנסות שוב: מסמנים, כדי שלא יירשם "ממתין למייל" לנצח
  if (!mailer) for (const k of d.newKinds) d.mailed[k] = d.today;
  // תגובה: מסמנים לפני כתיבת הגוף (כדי שהסימון יישמר בו). אם רק התגובה עצמה נכשלת, היא תחסר היום, אבל הגוף עדיין מראה את הכשל
  const lines = prevOk ? d.newComment.map(k => `❌ ${k} ${NAMES[k] || ''}: ${checks[k].reason}`).concat(d.recovered.map(k => `✅ ${k} ${NAMES[k] || ''}: חזר לתקינות`)) : [];
  if (prevOk) for (const k of d.newComment) d.commented[k] = d.today;
  const old = ilDate(now - 7 * 86400000);
  for (const m of [d.mailed, d.commented]) for (const k of Object.keys(m)) if (m[k] < old) delete m[k];
  const st = { v: 1, where, repo, last_run: new Date(now).toISOString(), run_url: runUrl, checks, mailed: d.mailed, commented: d.commented, fails: d.fails };
  const body = renderBody(st);
  let comments = 0;
  if (prevOk) {
    try {
      if (!issue) issue = await gh('POST', `/repos/${repo}/issues`, { title: TITLE, body });
      else await gh('PATCH', `/repos/${repo}/issues/${issue.number}`, { body, ...(issue.state !== 'open' ? { state: 'open' } : {}) });
      if (lines.length) { await gh('POST', `/repos/${repo}/issues/${issue.number}/comments`, { body: lines.join('\n') + `\n\n[הריצה](${runUrl})` }); comments++; }
    } catch (e) { log(`עדכון ה-issue נכשל (${e.status || 'רשת'})`); }
  }
  if (summary) summary(`## ${TITLE} (${where})\n\n| # | בדיקה | מצב | סיבה |\n|---|---|---|---|\n` + Object.entries(checks).map(([k, c]) => `| ${k} | ${NAMES[k] || k} | ${HE[c.s]} | ${String(c.reason).replace(/\|/g, '/')} |`).join('\n') + '\n');
  return { checks, mailed: mailedNow, comments, state: st };
}
