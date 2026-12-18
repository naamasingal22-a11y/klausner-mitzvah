/* =========================================================
   install.js – האתר כאפליקציה בטלפון: הוראות הוספה למסך הבית, ופתיחה בלי אינטרנט (sw.js)
   שמות הכפתורים לקוחים מדפי העזרה בעברית של Apple ושל Google (נבדק 16.12.2026)
   ========================================================= */
(function (KZ) {
  'use strict';
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  KZ.isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  // כרום באנדרואיד מודיע שאפשר להתקין בלחיצה אחת. עד שזה קורה הכפתור מוסתר. במחשב לא מציגים אותו: שם הוא היה מתקין על המחשב
  let offer = null;
  const showOffer = () => KZ.$$('[data-install-now]').forEach((b) => { b.hidden = !offer; });
  if (isAndroid) addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; showOffer(); });
  if (isAndroid) addEventListener('appinstalled', () => { offer = null; showOffer(); KZ.toast('האתר נוסף למסך הבית ✓'); });

  // הסדר כאן הוא הסדר במציאות: שומרים גיבוי, מוסיפים, ורק אז טוענים אותו
  const IPHONE = () => `
    <div class="note" style="margin:8px 0 12px"><b>כבר התחלתם ב־Safari? קודם שומרים קובץ גיבוי</b> ב<a href="#/me/backup">גיבוי ושחזור</a>. באייפון האפליקציה שומרת את ההתקדמות בנפרד, ולכן בפעם הראשונה היא נפתחת ריקה.</div>
    <ol class="practice">
      <li>פותחים את האתר ב־Safari.</li>
      <li>לוחצים על ⋯ ליד שורת הכתובת, ואז על "שיתוף". באייפון ישן יותר כפתור השיתוף (ריבוע עם חץ למעלה) נמצא בתחתית המסך.</li>
      <li>גוללים למטה ברשימה ובוחרים "הוספה למסך הבית".</li>
      <li>אם מופיע "פתיחה ביישום רשת", משאירים אותו דלוק. לוחצים על "הוסף".</li>
      <li>שמרתם גיבוי? פותחים את האפליקציה, ובמסך הראשון לוחצים על "טעינת קובץ גיבוי".</li>
    </ol>
    <p class="small muted" style="margin-top:10px">יש לזה גם יתרון: Safari עלול למחוק את ההתקדמות אם לא נכנסים לאתר בערך שבוע. באפליקציה זה לא קורה.</p>`;
  const ANDROID = () => `
    <p data-install-now${offer ? '' : ' hidden'}><button type="button" class="btn btn--sm" data-act="install-now">${KZ.icon('download')} הוספה למסך הבית</button></p>
    <ol class="practice">
      <li>פותחים את האתר ב־Chrome.</li>
      <li>לוחצים על ⋮ ליד שורת הכתובת.</li>
      <li>בוחרים "התקנה ויצירת קיצור דרך" ואז "התקנה". אם זה לא מופיע, בוחרים "הוספה למסך הבית".</li>
    </ol>
    <p class="small muted" style="margin-top:10px">ההתקדמות שלכם עוברת לבד.</p>`;

  // אותו הסבר באזור האישי ובאזור ההורים. במכשיר עצמו פתוחות ההוראות שלו, והשאר במרחק לחיצה
  KZ.installHTML = () => {
    const iphone = `<h3>באייפון</h3>${IPHONE()}`, android = `<h3>באנדרואיד</h3>${ANDROID()}`;
    const steps = isIOS ? iphone + KZ.more(ANDROID(), 'הוראות לאנדרואיד') : isAndroid ? android + KZ.more(IPHONE(), 'הוראות לאייפון') : iphone + android;
    return `<div class="card card--flat">
      ${KZ.isApp() ? '<p><b>✓ האתר פתוח עכשיו כאפליקציה.</b></p>' : ''}
      <p>אפשר להוסיף את האתר למסך הבית של הטלפון. אז הוא נפתח במסך מלא, כמו אפליקציה, וכמעט הכול עובד גם בלי אינטרנט. רק לפרשה או לתאריך שעוד לא פתחתם במכשיר צריך חיבור.</p>
      ${steps}</div>`;
  };
  KZ.installFold = (group, o) => KZ.fold(group, 'phone', '📱 האתר כאפליקציה בטלפון', KZ.installHTML(), { ...o, status: KZ.isApp() ? '✓ מותקן' : '' });

  KZ.actions['install-now'] = async () => {
    if (!offer) return;
    const e = offer; offer = null; showOffer();
    e.prompt();
    try { await e.userChoice; } catch (x) { /* סגרו את החלון */ }
  };

  addEventListener('load', () => {
    if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { /* האתר עובד גם בלי זה */ });
    // באפליקציה: מבקשים מהמכשיר לא למחוק את ההתקדמות כשנגמר המקום
    if (KZ.isApp() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  });
})(window.KZ);
