/* YH · מסך הבית לפי GPT (screens/13-Home) — דמה בלבד.
   בונה את הסידור של האטלס מעל מסך הבית הקיים. כל כפתור בבלוק מפעיל את הכפתור המקורי (click) — אותן פעולות, אותן הרשאות.
   שום כפתור לא נמחק: מה שלא מופיע באטלס נשאר מתחת בעיצוב החדש. */
(function () {
  'use strict';
  var D = document, W = window;
  var I = {
    plus: '<path d="M12 4v16M4 12h16"/>', file: '<path d="M5 3h9l5 5v13H5zM13 3v6h6M8 12h8m-8 4h8"/>',
    next: '<path d="m14 5-6 7 6 7"/>', folder: '<path d="M3 6h7l2 2h9v12H3z"/>', layer: '<path d="m3 9 9-6 9 6-9 6-9-6Zm0 5 9 6 9-6"/>',
    tick: '<path d="m4 13 5 5L20 6"/>', store: '<path d="M3 21V8l9-5 9 5v13zM7 21V11h10v10m-10-6h10"/>',
    cube: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>', building: '<path d="M4 21V3h10v18M14 9h6v12M2 21h20M8 7h2m-2 4h2m-2 4h2m-2 4h2m7-6h1m-1 4h1"/>', warn: '<path d="m12 3 10 17H2Zm0 7v4m0 3v.1"/>'
  };
  function ic(n, c) { return '<svg class="yi ' + (c || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + I[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function tiles() { return [].slice.call(D.querySelectorAll('#main .hm2 .hmt')); }
  function tile(re) { return tiles().find(function (b) { return re.test(txt(b.querySelector('b'))); }); }
  function val(t, k) { if (!t && typeof W.ldTx == 'function' && W.ldTx(k == 'def' ? "hsGo('tk')" : '', '') == 'טוען…') return 'טוען…'; var s = t && txt(t.querySelector('small')); if (s) return s;
    /* טופי B4c (1129): כשבעדשה אין אריח כזה — מחשבים מאותו מקור של האריח (hmStgPc / tkOpen), לא "אין נתון" מעל נתונים קיימים */
    try { if (k == 'stg' && typeof W.hmStgPc == 'function') { var p = W.hmStgPc(); if (p != null) return 'גמרים ' + p + '%'; } /* נ1: שם לאחוז, כמו באריח */
      if (k == 'def' && typeof W.dfN == 'function') { var n = W.dfN().all; return n ? n + ' פתוחים' : 'אין פתוחים'; } } catch (e) { }
    return 'אין נתון'; }
  var ROW_IC = [[/יומן/, 'file'], [/ספק/, 'store'], [/קבלן|קומה/, 'building'], [/שלב/, 'layer'], [/ליקוי/, 'warn'], [/רשימ/, 'tick']];
  function rowIc(t) { for (var i = 0; i < ROW_IC.length; i++) if (ROW_IC[i][0].test(t)) return ROW_IC[i][1]; return 'folder'; }
  function homeSig() { return [].map.call(D.querySelectorAll('#main .hm2 .hmt, #main .colbar button, #main .hm4n, #main .crsub, #main .rl9, #main .sfln, #main .n34ln'), function (e) { return txt(e) + (e.classList.contains('on') ? '*' : ''); }).join('|') + '#' + val(null, 'stg') + '#' + val(null, 'def') + '#' + (W.myChkN ? W.myChkN() : 0) + '#' + JSON.stringify(W.sfHmN ? W.sfHmN() : 0) + JSON.stringify(W.sfFold ? W.sfFold() : 0) + (W.hmLow && W.hmLow() ? 'L' : '') + '#' + (W.hmSim ? W.hmSim() : '') + '#' + (W.mo9N ? W.mo9N() : 0) + (W.YHM ? 'M' : '') + (W.owNew && W.owNew() ? 'O' + W.OWM : ''); /* 1133 (ס1-11): גם המספרים שמוצגים למעלה — אחרת הם נשארים ישנים */ }

  function build() {
    var main = D.getElementById('main'); if (!main) return;
    var hd = main.querySelector('.crhd2.ast9h');
    if (!hd || !hd.offsetParent) { D.documentElement.classList.remove('yhhome', 'yhfull', 'yhsfx', 'yhow', 'yhowall', 'yhmn', 'yhmore'); return; }
    D.documentElement.classList.toggle('yhlow', !!(W.hmLow && W.hmLow())); /* נ20: תמונה נמוכה בתפקידי השטח */
    var old = D.getElementById('yhh'), sig = homeSig();
    var ow = !!(W.owNew && W.owNew()); D.documentElement.classList.toggle('yhow', ow); D.documentElement.classList.toggle('yhowall', ow && !!W.OWM);
    if (old && old.dataset.sig === sig && main.contains(old) && D.getElementById('yhtt')) return;
    if (old) old.remove(); var ot = D.getElementById('yhtt'); if (ot) ot.remove();
    D.documentElement.classList.add('yhhome');
    var sub = txt(hd.querySelector('.crsub')), parts = sub.split('·').map(function (s) { return s.trim(); });
    var proj = (parts[1] || '').split(',')[0].trim() || 'הפרויקט';
    /* 1084 (יהב 7.12): שם הפרויקט הוא "קטמון הצעירה"; "סאן מרטין 3" זה הרחוב — רק בכותרת הבית (שאר המערכת לא משתנה בלי אישור) */
    if (/סאן מרטין/.test(proj)) proj = 'קטמון הצעירה';
    var small = [parts[0], (parts[1] || '').split(',').slice(1).join(',').trim()].filter(Boolean).join(' · ');
    /* 1108 (יהב 9.12, סקיצה 1077 "דף הבית מאושר"): מתחת לשם — היום והתאריך ("רביעי · 9 בדצמבר") */
    try { var dn = new Date(); small = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][dn.getDay()] + ' · ' + dn.getDate() + ' ב' + ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'][dn.getMonth()]; } catch (e) { }
    var role = txt(hd.querySelector('.rl9')); if (role) small += ' · ' + role; /* שיפור 80: איזה תפקיד אתה */
    var tt = D.createElement('div'); tt.id = 'yhtt';
    tt.innerHTML = '<span class="yhbrand">YH</span><div class="yhst" role="button" tabindex="0" onclick="var c=this.closest(\'.crhd2\').querySelector(\'.crsub\');c&&c.click()"><h1>' + esc(proj) + '</h1><small>' + esc(small) + '</small></div>'; /* 1084 (יהב 7.12 "מאושר"): שם הפרויקט קודם, האותיות הקטנות מתחתיו */
    hd.appendChild(tt);
    var all = tiles(), tStage = tile(/שלבי עבודה/), tDef = tile(/ליקויים/);
    /* 1108: מתחת ל"ליקוי חדש" — היום שלי · יומן עבודה · רשימות. הכפולים (ליקויים פתוחים, שלבי עבודה) יורדים מהרשימה — נכנסים דרך הריבועים למעלה */
    var quick = all.filter(function (b) { return /^(יומן עבודה|רשימות)$/.test(txt(b.querySelector('b'))); }).slice(0, 2);
    /* "קבלן סיים קומה" נשאר ברשימה: סעיף 2 (מסך שלבי עבודה חדש שבו הוא יושב) לא אושר — אסור שייעלם */
    var rows = all.filter(function (b) { return quick.indexOf(b) < 0 && b !== tStage && b !== tDef; });
    var qk3 = quick.concat(rows.slice(0, 2 - quick.length)); /* 1139: תפקיד בלי יומן או רשימות בבית: שני הכלים הראשונים שלו */
    /* מנהל פרויקט ומהנדס ביצוע: שלד · גמרים (987). אחר: יומן ורשימות לפי ההרשאה */
    var qk9 = main.querySelector('[onclick*="wr9Open(\'sk\')"]') ? [['שלד', 'sk'], ['גמרים', 'fn']] : [['יומן עבודה', 'log'], ['רשימות', 'ls']].filter(function (x) { try { return W.hsOK(x[1]); } catch (e) { return false; } });
    var my = typeof W.myDayOpen == 'function', se = typeof W.seOpen == 'function', chk = 0; try { chk = W.myChkN ? W.myChkN() : 0; } catch (e) { }
    var tabs = [].map.call(main.querySelectorAll('.colbar button'), function (b, i) { return '<button type="button" data-yc="' + i + '"' + (b.classList.contains('on') ? ' class="on" aria-current="true"' : '') + '>' + esc(txt(b)) + '</button>'; }).join('');
    var tk = !!tDef || !!(W.hmTk && W.hmTk()), sim = tk && W.hmSim ? W.hmSim() : '';
    /* 1133 (S1): שורת הבטיחות (sfHomeLn) למעלה, רק כשיש ליקוי פתוח */
    var sf = main.querySelector('.sfln'), sN = W.sfHmN ? W.sfHmN() : null; /* נ18: ממונה ועוזר בטיחות */
    /* יהב 1.1: הבטיחות לא נוגעת בתמונת הבניינים. בבית של בעלי תפקידים היא תיקייה (yhsfd); בשאר הבתים שורה מתחת לתמונה */
    var sF = W.sfFold ? W.sfFold() : null;
    var sfH = (sf ? '<button type="button" class="yhrow yhsf' + (sf.classList.contains('r') ? ' yhinc' : '') + '" data-ysf="1"><span class="yhbadge"><b>!</b></span><span class="yhcopy"><strong>' + esc(txt(sf.querySelector('b'))) + '</strong><small>' + esc(txt(sf.querySelector('span'))) + '</small></span>' + ic('next', 'yharr') + '</button>' : '');
    var nH = /* נ3, נ4: קומה שמחכה לחתימה, הזמנה שהגיעה */ [].map.call(main.querySelectorAll('.n34ln'), function (e, i) { return '<button type="button" class="yhrow yhsf" data-yn="' + i + '"><span class="yhbadge">' + ic(/הזמנ/.test(txt(e.querySelector('b'))) ? 'store' : 'layer') + '</span><span class="yhcopy"><strong>' + esc(txt(e.querySelector('b'))) + '</strong><small>' + esc(txt(e.querySelector('span'))) + '</small></span>' + ic('next', 'yharr') + '</button>'; }).join('');
    var h = sfH + nH + (sN ? '<section class="yhbox yhkpi yhsfk"><div role="button" tabindex="0" data-ysf="1"><small>ליקויי בטיחות פתוחים</small><b>' + (sN.w ? 'טוען…' : sN.n || 'אין פתוחים') + '</b><em>לליקויי הבטיחות ›</em></div><div role="button" tabindex="0" data-ysf="1"><small>סכנת חיים</small><b' + (sN.h ? ' class="yhhz"' : '') + '>' + (sN.w ? 'טוען…' : sN.h || 'אין') + '</b></div></section>' : '<section class="yhbox yhkpi"><div' + (tStage ? ' role="button" tabindex="0" data-yt="' + all.indexOf(tStage) + '"' : '') + '><small>' + esc(tStage ? txt(tStage.querySelector('b')) : 'שלבי עבודה') + '</small><b>' + esc(val(tStage, 'stg')) + '</b>' + (tStage ? '<em>לשלבי העבודה ›</em>' : '') + '</div>' +
      /* 1137 (יהב 31.12): "הדמיות" במקום עמודת הליקויים, והליקויים בכפתור אחד למטה. מי שאין לו הדמיה: העמודה כמו שהייתה */ (sim ? '<div class="yhsim"' + (sim == 'ok' ? ' role="button" tabindex="0" data-ysm="1"' : '') + '><small>הדמיות</small>' + (sim == 'ok' ? '<b>' + ic('cube') + '<span>בניין ודירות</span></b><em>לפתוח הדמיה ›</em>' : '<b class="yhno">אין הדמיה — לא עלו קבצים מתאימים</b>') + '</div></section>' :
      '<div' + (tDef ? ' role="button" tabindex="0" data-yt="' + all.indexOf(tDef) + '"' : '') + '><small>' + esc(tDef ? txt(tDef.querySelector('b')) : 'ליקויים פתוחים') + '</small><b>' + esc(val(tDef, 'def')) + (chk ? ' <span class="yhchk">' + chk + ' לבדיקה</span>' : '') + '</b>' + (tDef ? '<em>לתיקיות הקבלנים ›</em>' : '') + '</div></section>'));
    var seH = se ? '<button type="button" class="yhrow yhinc" data-ye="1"><span class="yhbadge"><b>!</b></span><span class="yhcopy"><strong>אירוע באתר</strong><small>כמעט תאונה · נפגע עובד · סכנה · נזק</small></span>' + ic('next', 'yharr') + '</button>' : '';
    if (sN) h += seH; /* נ17: אצל הבטיחות פעם אחת, למעלה */
    h += '<h2 class="yhsec">פעולות מהירות</h2>';
    if (main.querySelector('.hm4n')) h += '<button type="button" class="yhbtn yhbig yhsel" data-yp="1">' + ic('plus') + '<span>' + esc(txt(main.querySelector('.hm4n')) || 'ליקוי חדש') + '</span></button>';
    h += '<div class="yhcols">' + (my ? '<button type="button" class="yhbtn yhbig" data-ym="1">היום שלי</button>' : '') + quick.map(function (b) { return '<button type="button" class="yhbtn yhbig" data-yt="' + all.indexOf(b) + '">' + esc(txt(b.querySelector('b'))) + '</button>'; }).join('') + '</div>';
    if (sim && !sN) h += '<button type="button" class="yhbtn yhbig yhtk" data-ytk="1">' + ic('folder') + '<strong>תיקיות ליקויים</strong><span>' + esc(val(tDef, 'def')) + '</span>' + (chk ? '<b>' + chk + ' לבדיקה</b>' : '') + '</button>'; /* 1137: אותו מסך ואותם מספרים של העמודה שהייתה למעלה */
    if (tabs) h += '<div class="yhtabs" role="tablist">' + tabs + '</div>';
    if (!ow && !sN && my && sim && W.mo9N && W.whUI) rows = rows.filter(function (b) { return txt(b.querySelector('b')) !== 'סיום מלאכה'; }); /* יושב בתוך "שלבי עבודה" */
    h += '<div class="yhlist">' + rows.map(function (b) { var t = txt(b.querySelector('b')), s = txt(b.querySelector('small')), x = [].map.call(b.querySelectorAll(':scope>span'), txt).filter(Boolean).join(' · '); return '<button type="button" class="yhrow" data-yt="' + all.indexOf(b) + '"><span class="yhbadge">' + ic(rowIc(t)) + '</span><span class="yhcopy"><strong>' + esc(t) + '</strong>' + (s ? '<small>' + esc(s) + '</small>' : '') + (x ? '<em class="yhtag">' + esc(x) + '</em>' : '') + '</span>' + ic('next', 'yharr') + '</button>'; }).join('') + (sN ? '' : seH) + '</div>';
    /* 1.1.2027 (יהב, סקיצה 23 מאושרת): בית במסך אחד. התמונה שלמה, מתחתיה אחוז והדמיות בשורה אחת, ליקוי חדש, תיקיות ליקויים, שלושה כפתורים. המספר על "היום שלי" = מה שמחכה לי, וכל השאר ב"עוד כלים" */
    var mn = !ow && !sN && my && sim && !!W.mo9N && typeof W.whUI == 'function'; D.documentElement.classList.toggle('yhmn', mn); D.documentElement.classList.toggle('yhfull', mn || ow); D.documentElement.classList.toggle('yhsfx', mn && !!(sF || nH)); D.documentElement.classList.toggle('yhmore', mn && !!W.YHM);
    if (mn) { var nN = W.mo9N(), ti = all.indexOf(tStage), pv = (String(val(null, 'stg')).match(/\d+%/) || ['אין נתון'])[0];
      h = nH /* קומה לחתימה והזמנה שהגיעה: היו בבית, ונעלמו בבית החדש */ + '<section class="yhbox yhkpi yhk1"><div' + (tStage ? ' role="button" tabindex="0" data-yt="' + ti + '"' : '') + '><span>שלבי עבודה</span><b>' + esc(pv) + '</b></div>' + (sim == 'ok' ? '<div class="yhsim" role="button" tabindex="0" data-ysm="1"><span>' + ic('cube') + 'הדמיות</span><b>‹</b></div>' : '<div class="yhsim"><span class="yhno">אין הדמיה — לא עלו קבצים מתאימים</span></div>') + '</section>' +
        /* יהב 1.1: "ליקוי חדש צריך להיות הכי נגיש עם התיקייה שלו... אחרי זה היום שלי, יומן, רשימות, ומתחת ליקוי בטיחות עם התיקייה שלו". בכל שורה: מימין פותחים, משמאל התיקייה */
        '<div class="yhq4">' + (main.querySelector('.hm4n') ? '<button type="button" class="yhbtn yhbig yhsel" data-yp="1">' + ic('plus') + '<span>' + esc(txt(main.querySelector('.hm4n')) || 'ליקוי חדש') + '</span></button>' : '') + '<button type="button" class="yhbtn yhbig yhfo yhtk" data-ytk="1"><span><strong>תיקיות ליקויים</strong><small>' + esc(val(tDef, 'def')) + (chk ? ' · <b>' + chk + ' לבדיקה</b>' : '') + '</small></span></button></div>' +
        '<div class="yhcols"><button type="button" class="yhbtn yhbig" data-ymn="1">היום שלי' + (nN ? '<i class="yhnb" aria-label="' + nN + ' מחכים לך">' + nN + '</i>' : '') + '</button>' + qk3.map(function (b) { return '<button type="button" class="yhbtn yhbig" data-yt="' + all.indexOf(b) + '">' + esc(txt(b.querySelector('b'))) + '</button>'; }).concat(qk9.slice(0, 2 - qk3.length).map(function (x) { return '<button type="button" class="yhbtn yhbig" data-yq="' + x[1] + '">' + x[0] + '</button>'; })).join('') + '</div>' +
        /* יהב 1.1: "תיקיית בטיחות, ושם קודם כל ליקוי בטיחות, כל הליקויים, ומתחת אירוע באתר... ואז חוזרים לסדר הרגיל". בבית תיקייה אחת, והשאר בתוכה */
        (sF ? '<div class="yhq4 yhq2"><button type="button" class="yhbtn yhbig yhfo yhsfd' + (sF.r ? ' yhhot' : '') + '" data-ysf="1">' + (sF.r ? '<i class="yhex" aria-hidden="true">!</i>' : '') + '<span><strong>תיקיית בטיחות</strong><small>' + esc(sF.t) + '</small></span></button></div>' : '') +
        /* דוט 8288213428: דיווח אירוע נדיר אבל דחוף, ולא מוסתר. באותה שורה של "עוד כלים", בלי להוסיף גובה */
        (se && !sF /* מי שרואה בטיחות: בתוך התיקייה */ ? '<div class="yhev"><button type="button" class="yhbtn yhbig" data-ye="1"><i aria-hidden="true">!</i><strong>אירוע באתר</strong><small>תאונה · סכנה</small></button>' : '<div class="yhev">') + '<button type="button" class="yhmb" data-ymr="1" aria-expanded="' + !!W.YHM + '">עוד כלים ' + (W.YHM ? '▴' : '▾') + '</button>' + '</div>' +
        (W.YHM ? (tabs ? '<div class="yhtabs" role="tablist">' + tabs + '</div>' : '') + h.slice(h.indexOf('<div class="yhlist">')).replace(seH, '') : ''); }
    if (ow) h = W.owBox() + (W.OWM && tabs ? '<div class="yhtabs" role="tablist">' + tabs + '</div>' : ''); /* 1137: בית הבעלים */
    var box = D.createElement('div'); box.id = 'yhh'; box.dataset.sig = sig; box.innerHTML = h;
    var colw = main.querySelector('.colwrap'); if (colw) colw.parentNode.insertBefore(box, colw); else hd.parentNode.insertBefore(box, hd.nextSibling);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button,[data-yt],[data-ysf],[data-ysm]'); if (!b) return;
      if (b.dataset.ym) { W.myDayOpen(); return; }
      if (b.dataset.ymn) { W.whUI(); return; }
      if (b.dataset.yq) { /^(sk|fn)$/.test(b.dataset.yq) ? W.wr9Open(b.dataset.yq) : W.hsGo(b.dataset.yq); return; }
      if (b.dataset.ymr) { W.YHM = W.YHM ? 0 : 1; build(); return; }
      if (b.dataset.ysn) { W.sfdNew(-1); return; }
      if (b.dataset.ysf) { W.hsGo('sfd'); return; }
      if (b.dataset.yn != null) { var n = D.querySelectorAll('#main .n34ln')[+b.dataset.yn]; if (n) n.click(); return; }
      if (b.dataset.ysm) { W.tab('sim'); return; }
      if (b.dataset.ytk) { var td = tile(/ליקויים/); if (td) td.click(); else W.hsGo('tk'); return; }
      if (b.dataset.ye) { W.seOpen(); return; }
      if (b.dataset.yp) { var o = D.querySelector('#main .hm4n'); if (o) o.click(); return; }
      if (b.dataset.yt != null) { var t = tiles()[+b.dataset.yt]; if (t) t.click(); return; }
      if (b.dataset.yc != null) { var c = D.querySelectorAll('#main .colbar button')[+b.dataset.yc]; if (c) c.click(); }
    });
  }

  /* רשימות: תמונה מהקטלוג לכל רשימה (יהב 6.12) — רק מראה, הכפתור והפעולה לא משתנים */
  /* קטלוג YH (יהב 6.12, חבילת GPT "Catalog-Complete"): WebP אחד לכל נושא, לפי מיפוי.csv. הספציפי קודם. */
  var CAT = [[/ממ.?ד.*שלד/, 'sk_mamad'], [/משקופ.*לוב|לוב.*משקופ/, 'sk_lobfr'], [/משקופ/, 'sk_frames'], [/פיר/, 'sk_shaft'], [/שרוול|פתחים/, 'sk_slv'], [/ממ.?ד/, 'mamad'],
    [/מדרגות.*א.*שלד/, 'stairSA'], [/מדרגות.*ב.*שלד/, 'stairSB'], [/מדרגות.*ב[׳']/, 'stairB'], [/מדרגות/, 'stairA'], [/מחסנ.*גמר/, 'sto_fin'], [/מחסנ/, 'sto_main'], [/חניון/, 'sto_lob'],
    [/ארונות פח/, 'lob_cab'], [/דלתות אש/, 'lob_fire'], [/לובי ראשי/, 'lob_main'], [/תאורה/, 'lob_light'], [/גבס.*לוב|לוב.*גבס/, 'lob_gyp'], [/(ריצוף|חיפוי).*לוב|לוב.*(ריצוף|חיפוי)/, 'lob_floor'],
    [/מטבח/, 'kitchen'], [/ארונות אמבטיה/, 'bathcab'], [/דלתות פנים/, 'doors'], [/דלתות כניסה|דלת כניסה/, 'entry'], [/ברז|נקודות מים/, 'faucets'], [/אסלות|כיור|סניטרי/, 'sanitary'],
    [/אלומיניום|חלונות/, 'alum'], [/מיזוג|מזגנ|גריל/, 'acx'], [/מעק/, 'rail'], [/ונט/, 'vents'], [/ניאגר|לחצנ/, 'flush'], [/חשמל|תקשורת/, 'elec'], [/גבס/, 'gyp'],
    [/קרמיק|ריצוף|חיפוי/, 'tile'], [/שטחים משותפים|ציבורי/, 'public']];
  /* תיקיות קבלנים לפי המקצוע בפועל (מיפוי.csv). מקצוע שלא במיפוי — נשאר הקיים (גמר) */
  var DZI = [[/חשמל|תקשורת/, 'elec'], [/אינסטל|צנרת|מים/, 'plumbing'], [/מיזוג|מזגנ/, 'acx'], [/אוורור|ונט/, 'vents'], [/אלומיניום|חלונ/, 'alum'], [/גבס/, 'gyp'], [/מטבח/, 'kitchen'],
    [/ארונות אמבטיה/, 'bathcab'], [/דלתות כניסה|דלת כניסה/, 'entry'], [/דלתות אש/, 'lob_fire'], [/דלתות פנים|נגר/, 'doors'], [/מעק/, 'rail'], [/ריצוף|חיפוי|קרמיק/, 'tile'],
    [/שלד/, 'structure'], [/מערכות/, 'mechanical'], [/שטחים משותפים/, 'public'], [/גמר|צבע|טיח/, '../cat2/f_fin']];
  /* תיקיות קבלנים: תמונה קטנה במקום הסמל הצבעוני — רק מראה */
  function dzimg() {
    [].forEach.call(D.querySelectorAll('.dztile .dzbdg:not([data-yi])'), function (b) {
      var t = b.closest('.dztile'), n = txt(t && t.querySelector('.dztn b')); b.setAttribute('data-yi', '1');
      for (var i = 0; i < DZI.length; i++) if (DZI[i][0].test(n)) { b.style.setProperty('--yi', 'url(cat3/' + DZI[i][1] + (DZI[i][1].indexOf('../') ? '.webp?v=1)' : '.jpg?v=1)')); b.classList.add('yhdzi'); break; }
    });
  }
  function lists() {
    [].forEach.call(D.querySelectorAll('#main .lstile'), function (t) {
      var n = txt(t.querySelector('b')); if (t.dataset.yimgn === n) return; t.dataset.yimgn = n;
      var f = null; for (var i = 0; i < CAT.length; i++) if (CAT[i][0].test(n)) { f = CAT[i][1]; break; }
      if (f) { t.style.setProperty('--yimg', 'url(cat3/' + f + '.webp?v=1)'); t.classList.add('yhimg'); } else { t.style.removeProperty('--yimg'); t.classList.remove('yhimg'); }
    });
  }

  /* לומי (19.12): קוביית העוזר הישנה (yhbot / yb2) הוסרה — הדמות היחידה היא לומי (lumi/lumi.js) */
  var T = 0;
  /* מזג אוויר מתומצת (יהב 6.12): היום + מחר, קטן, למעלה. הטקסט המקורי נשאר (מוסתר) והלחיצה פותחת את אותו מסך */
  function wxc() {
    var w = D.querySelector('#main .crhd2 .wxline'); if (!w) return; var n = w.querySelector('.wxn'); if (!n) return;
    var m = (n.textContent || '').match(/מחר\s*([^·]+)/), t = m ? 'מחר ' + m[1].trim() : '';
    var c = w.querySelector('.yhwxc'); if (!c) { c = D.createElement('span'); c.className = 'yhwxc'; w.appendChild(c); }
    if (c.textContent !== t) c.textContent = t;
  }
  /* 1074b (יהב 6.12 "מאושר"): העוזר צמוד משמאל ל"סאן מרטין" (מדידה של השם) + מצב מזג אוויר לעוזר — גשם/סערה מחר או עכשיו = גשם עליו; שמש ביום = הילה חמה. מראה בלבד */
  function astPos() {
    var HT = D.documentElement; if (!HT.classList.contains('yhfin')) return;
    var hd = D.querySelector('#main .crhd2.ast9h'), h1 = hd && hd.querySelector('#yhtt h1'); if (!h1 || !hd.offsetParent) return;
    var hb = hd.getBoundingClientRect(), t = h1.getBoundingClientRect(); if (!t.width) return;
    var ar = Math.round(hb.right - t.left + 10) + 'px', at = Math.round(t.top + t.height / 2 - 30 - hb.top) + 'px';
    if (hd.style.getPropertyValue('--yh-ar') !== ar) hd.style.setProperty('--yh-ar', ar);
    if (hd.style.getPropertyValue('--yh-at') !== at) hd.style.setProperty('--yh-at', at);
    if (!hd.querySelector('.yhastfx')) { var fx = D.createElement('div'); fx.className = 'yhastfx'; fx.setAttribute('aria-hidden', 'true'); hd.appendChild(fx); }
    var w = hd.querySelector('.wxline'), wt = w ? (w.textContent || '') : '';
    /* 1076 (יהב "יורד עליו גשם, תעיף את זה"): אין יותר גשם על העוזר. גשם אמיתי (עכשיו) יורד על כל הסצנה (.yhrain), לא על העוזר; התחזית של מחר לא מפעילה כלום */
    var rain = /yhwx-(rain|storm|drizzle)/.test(HT.className);
    var sun = !rain && HT.classList.contains('yhtod-day') && /yhwx-clear/.test(HT.className);
    if (HT.classList.contains('yhast-rain')) HT.classList.remove('yhast-rain');
    if (HT.classList.contains('yhast-sun') !== sun) HT.classList.toggle('yhast-sun', sun);
  }
  W.addEventListener('resize', function () { try { astPos(); } catch (e) { } });
  try { D.fonts && D.fonts.ready.then(function () { try { astPos(); } catch (e) { } }); } catch (e) { }
  /* 1137: אחרי כל ציור של הבית הבלוק הזה נעלם לכ-60 עד 100 אלפיות (יותר בטלפון עמוס): הבהוב של הבית הישן, ונגיעה באותו רגע אבדה. עכשיו הוא נבנה מיד, באותו ציור */
  function soon() { if (D.documentElement.classList.contains('yhhome') && !D.getElementById('yhh')) { try { build(); } catch (e) { } try { wxc(); astPos(); /* העוזר ליד השם כבר עכשיו, לא 60 אלפיות אחר כך */ } catch (e) { } }
    if (T) return; T = setTimeout(function () { T = 0; try { build(); } catch (e) { } try { lists(); } catch (e) { } try { dzimg(); } catch (e) { } try { wxc(); } catch (e) { } try { astPos(); } catch (e) { } }, 60); }
  function start() { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true, characterData: true }); soon(); }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
