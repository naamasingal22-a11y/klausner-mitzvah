/* =========================================================
   parents.js – אזור ההורים: עקרונות, פעילויות, אחראים ומשימות
   הכול נשאב מ-data/program.js
   ========================================================= */
(function (KZ) {
  'use strict';
  const { esc, icon } = KZ;
  const STATUS = { ok: 'ok', done: 'ok', need: 'need', progress: 'progress', open: 'need', ongoing: 'progress' };
  const tag = (key, text) => `<span class="tag tag--${STATUS[key] || 'joint'}">${esc(text)}</span>`;

  const noteOf = (a) => (a.parentNote ? esc(a.parentNote) : KZ.stationNoteHTML(a));

  // "לרוב הפעילויות כבר יש הורים אחראים, ולשתיים עוד מחפשים." – המספר לפי הסטטוסים בתכנית
  function ownersLine() {
    const n = KZ.program.activities.filter((a) => a.status === 'need').length;
    if (!n) return 'לפעילויות כבר יש הורים אחראים.';
    return `לרוב הפעילויות כבר יש הורים אחראים, ${['', 'ולאחת', 'ולשתיים', 'ולשלוש', 'ולארבע'][n] || `ול־${n}`} עוד מחפשים.`;
  }

  function activityTable(track, title) {
    const rows = KZ.program.activities.filter((a) => a.track === track);
    if (!rows.length) return '';
    return KZ.fold('parents', track, title, `<div class="table-wrap table-wrap--cards"><table>
        <thead><tr><th>פעילות</th><th>מועד / הערות</th><th>סטטוס</th></tr></thead>
        <tbody>${rows.map((a) => `<tr>
          <td><strong>${a.emoji} ${esc(a.parentTitle || a.title)}</strong></td>
          <td data-label="מתי"><span>${KZ.stationWhenHTML(a)}${noteOf(a) ? `<span class="when__note">${noteOf(a)}</span>` : ''}</span></td>
          <td data-label="סטטוס">${tag(a.status, a.statusText)}</td></tr>`).join('')}</tbody>
      </table></div>`, FO);
  }

  // מה שעושים עכשיו (התיבה למעלה, ומי מחפשים) – גלוי. כל השאר: פרקים סגורים, שורה לכל נושא
  const FO = { def: '' };

  KZ.views.parents = {
    title: 'אזור ההורים',
    render() {
      const P = KZ.program;
      const needs = [...P.activities.filter((a) => a.status === 'need').map((a) => a.parentTitle || a.title), ...P.orgTasks.filter((t) => t.status === 'need').map((t) => t.task)];
      return `
        <header class="page-head"><span class="overline">עודכן: ${esc(KZ.recordDate(P.updated))}</span>
          <h1>אזור ההורים</h1>
          <p>תמונת מצב של שנת הבר.בת מצווה ב${esc(P.community)}: מה סוכם, מי אחראי.ת על מה, ואיפה עוד צריך ידיים. ${esc(P.schedulingNote)} ${ownersLine()}</p></header>

        <section class="section card parents-now">
          <h2 style="margin-top:0">מה ההורים עושים עכשיו?</h2>
          <ol class="parents-now__list">
            <li><b>בודקים יחד את התאריך והפרשה.</b> האתר מחשב אותם מתאריך הלידה שהילדים הזינו, ושולח אותם לבדוק איתכם. בודקים את תאריך הלידה העברי, והאם הלידה הייתה אחרי השקיעה. אם משהו לא מתאים – מתקנים ב"הפרשה שלי", ומתאמים מול הגבאים.</li>
            <li><b>רואים את ההתקדמות במכשיר של הילדים.</b> האתר לא שומר כלום בשרת, ולכן אין כאן רשימה. מבקשים מהילדים להראות את "האזור האישי".</li>
            <li><b>גיבוי פעם בחודש.</b> באייפון, אם לא נכנסים לאתר בערך שבוע, הדפדפן עלול למחוק את ההתקדמות. כפתור "שמירת קובץ גיבוי" נמצא באזור האישי.</li>
            <li><b>שאלות על תאריך, מפגש או אחריות?</b> כותבים בקבוצת ההורים.</li>
          </ol>
        </section>

        ${needs.length ? `<section class="need-owner"><h3 style="margin-top:0">🙋 מחפשים הורה אחראי.ת</h3>
          <ul class="practice">${needs.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          <p class="small" style="margin:8px 0 0">רוצים לקחת? כתבו בקבוצת ההורים.</p></section>` : ''}

        <div class="folds">
        ${KZ.fold('parents', 'principles', 'עקרונות שסוכמו', `<div class="grid-2">${P.principles.map((p) => `<div class="card card--flat principle"><span class="ico">${icon(p.icon)}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></div>`).join('')}</div>`, FO)}

        ${activityTable('joint', 'פעילויות משותפות לבנים ולבנות')}
        ${activityTable('girls', 'פעילויות לבנות בלבד')}
        ${KZ.fold('parents', 'boys', 'פעילויות לבנים', `<p class="card card--flat">מפגשים ייעודיים לבנים יתקיימו בשנה הבאה (כיתה ז׳). התוכן טרם נבנה.</p>`, FO)}

        ${KZ.fold('parents', 'tasks', 'משימות ארגוניות', `<div class="table-wrap table-wrap--cards"><table>
            <thead><tr><th>משימה</th><th>הערות</th><th>סטטוס</th></tr></thead>
            <tbody>${P.orgTasks.map((t) => `<tr><td><strong>${esc(t.task)}</strong></td><td data-label="הערות">${esc([t.owner === 'כל משפחה' ? 'כל משפחה' : '', t.note].filter(Boolean).join(' · '))}</td><td data-label="סטטוס">${tag(t.status, t.statusText)}</td></tr>`).join('')}</tbody>
          </table></div>`, FO)}

        ${KZ.installFold('parents', FO)}

        ${KZ.fold('parents', 'kids', `${icon('info')} מה הילדים רואים באתר?`, `<div class="card">
            <ul class="practice small">
              <li><b>מפת המסע</b> – כל פעילות היא תחנה. אחרי מפגש הילדים עושים "צ׳ק־אין", כותבים משפט רפלקציה ומוסיפים את הדמות מהקהילה לאלבום.</li>
              <li><b>אתגרים</b> בארבעה צירים: זהות · חברה · קהילה · ידע ומסורת.</li>
              <li><b>רימון של 613 גרעינים</b> – כל פעולה ממלאת אותו, עם שלבים ותגים.</li>
              <li><b>ארון הספרים</b> – טעמים, סידור, עלייה לתורה, מחשבון פרשה וקורא עם טעמים.</li>
              <li>הכול נשמר <b>רק במכשיר של הילד.ה</b>; אין שרת ואין איסוף מידע.</li>
            </ul>
            <button class="btn btn--sm btn--ghost no-print" onclick="window.print()">הדפסת העמוד</button>
          </div>`, FO)}
        </div>`;
    },
  };
})(window.KZ);
