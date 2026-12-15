// בקרה רציפה — החלק הציבורי (SPEC_MON_1214, סבב 2): M1 האתר עולה · M2 APPV חי = expected_appv · M3 index.html חי = הקובץ ב-main · M8 הבקרה חיה.
// רץ כל שעה ב-GitHub Actions של המאגר הציבורי. **אין כאן שום סוד** (לא FIREBASE_SA ולא מייל, MON-QA-05): רק GITHUB_TOKEN האוטומטי.
// הדיווח: issue "בקרה רציפה — מצב" (JSON קריא למכונה) + סיכום הריצה. הבקרה הפרטית קוראת את ה-issue הזה ושולחת את המייל על כשלים כאן.
// היומנים והתוצאות ציבוריים: מודפס רק עבר/נכשל ומספרים.
// בדיקה מקומית בלי רשת: node .github/mon/mon-site.mjs --selftest
import { readFileSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { checkSite, checkLive, deployInfo, makeGh, runMonitor } from './mon-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
if (process.argv.includes('--selftest')) { const { run } = await import('./mon-selftest.mjs'); process.exit((await run()) ? 0 : 1); }
// שער כבוי (R4): מסלול דמה בלבד — אף סוד לא נקרא, fetch חסום, issue ומייל בזיכרון
if (process.argv.includes('--dry')) { const { dryRun } = await import('./mon-lib.mjs'); const { appendFileSync: ap } = await import('node:fs'); process.exit((await dryRun({ where: 'אתר ציבורי', summary: m => { if (process.env.GITHUB_STEP_SUMMARY) ap(process.env.GITHUB_STEP_SUMMARY, m); } })) ? 0 : 1); }

const E = process.env, now = Date.now();
const repo = E.GITHUB_REPOSITORY, runUrl = `${E.GITHUB_SERVER_URL || 'https://github.com'}/${repo}/actions/runs/${E.GITHUB_RUN_ID}`;
const api = E.GITHUB_API_URL || 'https://api.github.com';
const rd = p => { try { return readFileSync(p); } catch { return null; } };
const localIndex = rd(join(HERE, '..', '..', 'index.html')); // מה-checkout של main. חסר/ריק → M3 נכשל עם אבחון שנכתב ל-issue (test -s בתוך הבקרה)
const expectedAppv = rd(join(HERE, 'expected_appv'))?.toString('utf8') ?? null;
const base = E.SITE_BASE || 'https://harush30001-afk.github.io/sanmartin3/';
const gh = makeGh(fetch, E.GITHUB_TOKEN, api);

const res = await runMonitor({
  gh, repo, where: 'אתר ציבורי', runUrl, now, mailer: null, requireMail: false, naLimit: 3, maxGapH: 3,
  summary: md => { if (E.GITHUB_STEP_SUMMARY) appendFileSync(E.GITHUB_STEP_SUMMARY, md); },
  runChecks: async prev => ({
    ...(await checkSite({ fetch, base, localIndex, expectedAppv, deploy: await deployInfo(gh, repo), now, onlineUrl: api + '/zen' })),
    M8: checkLive(prev && prev.bad ? 'invalid' : prev && prev.last_run, now, 3),
  }),
});
// 1 = גוף ה-issue (הערוץ היחיד כאן, וגם הדופק) לא נכתב → ריצה אדומה. כשל בבדיקה שדווח = 0.
process.exit(res.exitCode);
