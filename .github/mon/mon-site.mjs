// בקרה רציפה — החלק הציבורי (SPEC_MON_1214): M1 האתר עולה · M2 APPV חי = expected_appv · M3 index.html חי = main · M8 הבקרה חיה.
// רץ כל שעה ב-GitHub Actions של המאגר הציבורי. בלי FIREBASE_SA ובלי גישה לנתונים. סודות אופציונליים: GMAIL_USER, GMAIL_APP_PASSWORD (מייל בכשל).
// היומנים והתוצאות ציבוריים: מודפס רק עבר/נכשל ומספרים.
// בדיקה מקומית בלי רשת: node .github/mon/mon-site.mjs --selftest
import { readFileSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { checkSite, checkLive, makeGh, runMonitor } from './mon-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
if (process.argv.includes('--selftest')) { const { run } = await import('./mon-selftest.mjs'); process.exit((await run()) ? 0 : 1); }

const E = process.env, now = Date.now();
const repo = E.GITHUB_REPOSITORY, runUrl = `${E.GITHUB_SERVER_URL || 'https://github.com'}/${repo}/actions/runs/${E.GITHUB_RUN_ID}`;
const rd = p => { try { return readFileSync(p); } catch { return null; } };
const localIndex = rd(join(HERE, '..', '..', 'index.html'));
const expectedAppv = rd(join(HERE, 'expected_appv'))?.toString('utf8') ?? null;
const base = E.SITE_BASE || 'https://harush30001-afk.github.io/sanmartin3/';

let mailer = null;
if (E.GMAIL_USER && E.GMAIL_APP_PASSWORD) {
  try {
    const nm = (await import('nodemailer')).default;
    const t = nm.createTransport({ service: 'gmail', auth: { user: E.GMAIL_USER, pass: E.GMAIL_APP_PASSWORD } });
    mailer = (subject, html) => t.sendMail({ from: `"מערכת YH · בקרה" <${E.GMAIL_USER}>`, to: E.MAIL_TO || E.GMAIL_USER, subject, html });
  } catch { console.log('nodemailer לא מותקן — בלי מייל'); }
}

await runMonitor({
  gh: makeGh(fetch, E.GITHUB_TOKEN, E.GITHUB_API_URL || undefined), repo, where: 'אתר ציבורי', runUrl, now, mailer,
  summary: md => { if (E.GITHUB_STEP_SUMMARY) appendFileSync(E.GITHUB_STEP_SUMMARY, md); },
  runChecks: async prev => ({
    ...(await checkSite({ fetch, base, localIndex, expectedAppv, headTs: +E.HEAD_TS || 0, now })),
    M8: checkLive(prev && prev.last_run, now, 3),
  }),
});
// תמיד 0: כשל בבדיקה מדווח במייל וב-issue. יציאה שאינה 0 רק אם הבקרה עצמה קרסה (אחרת GitHub שולח מייל בכל שעה ועוקף את ה-dedupe).
process.exit(0);
