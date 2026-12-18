/* =========================================================
   quests.js – ארבעת העולמות, הדרגות, המשימות וההישגים
   ========================================================= */

/* ארבעת העולמות של המסע (המזהים – כמו באתר המקורי: identity, social, community, knowledge) */
KZ.pillars = {
  identity:  { name: 'מכרה הזהות', title: 'מי אני', emoji: '⛏️', color: 'identity', blurb: 'חופרים פנימה: שורשים, שם, ערכים ושאלות גדולות – מי אני ומה חשוב לי.' },
  social:    { name: 'מחנה החברים', title: 'אני והחבר׳ה', emoji: '🏕️', color: 'social', blurb: 'בונים צוות: להיות חבר טוב, לראות את מי שבצד, ולבנות קבוצה שכיף להיות בה.' },
  community: { name: 'כפר הקהילה', title: 'אני והקהילה', emoji: '🏘️', color: 'community', blurb: 'כל כפר נבנה מהאנשים שבו: נתינה, התנדבות ולקחת חלק בבית הכנסת ובשכונה.' },
  knowledge: { name: 'ספריית הידע', title: 'ארון הספרים', emoji: '📚', color: 'knowledge', blurb: 'טעמים, סידור, פרשה ודבר תורה – הכלים להרגיש בבית בבית הכנסת.' },
};

/* הדרגות – לפי מספר הבלוקים. 613 = רימון שלם, כמו מספר המצוות */
KZ.levels = [
  { min: 0,   name: 'דרגת עץ',     icon: '🪵', desc: 'כל הרפתקה מתחילה בכלי עץ פשוט.' },
  { min: 40,  name: 'דרגת אבן',    icon: '🪨', desc: 'כלים חזקים יותר – אפשר לחפור עמוק יותר.' },
  { min: 100, name: 'דרגת ברזל',   icon: '⚙️', desc: 'עכשיו אפשר לבנות דברים רציניים.' },
  { min: 180, name: 'דרגת זהב',    icon: '🥇', desc: 'נוצץ! כבר עשית דרך ארוכה.' },
  { min: 300, name: 'דרגת יהלום',  icon: '💎', desc: 'חזק ונדיר. חצי רימון כבר בנוי!' },
  { min: 450, name: 'אגדת בנייה',  icon: '🏰', desc: 'כמעט כל הרימון בנוי. עוד קצת!' },
  { min: 613, name: 'מלא מצוות כרימון', icon: '👑', desc: '613 בלוקים – כמו מספר המצוות. בנית עולם שלם!' },
];

/* =========================================================
   משימות
   seeds – כמה בלוקים · prompt – שאלת רפלקציה ליומן
   repeat – אפשר לחזור עליו (עד X פעמים) · link – קישור לעזרה באתר
   steps – משימה בכמה שלבים, שבכל אחד מהם כותבים או בוחרים משהו. השדה מופיע מיד אחרי השלב
     (נעמה, 10.12: "אחרי שלב א, צריך שיהיה מקום לכתוב, אחרי שלב ב, גם כן"). במקום desc ו־prompt:
     [{ text, field, fields, link }]
     · text – השלב, כמו שהוא מופיע במשימה. התיאור בכרטיס המשימה = כל השלבים ברצף
     · field – המקום לכתוב אחרי השלב: { key, label, short, required, max, ph }.
       בלי label – השלב עצמו הוא השאלה. short = שורה אחת. ph = טקסט עזר בתוך השדה
     · fields – כמה שדות אחרי אותו שלב · link – קישור מיד אחרי השלב
     מה שכותבים נשמר תוך כדי כתיבה (S.qsteps), וב"השלמתי" עובר ליומן
   ========================================================= */
KZ.quests = [
  /* ---------- מכרה הזהות ---------- */
  { id: 'id-name', pillar: 'identity', seeds: 20, title: 'הסיפור של השם שלי',
    steps: [
      { text: 'שאל את ההורים למה בחרו בשם שלך, מה הוא אומר ומאיפה הוא מגיע.', field: { key: 'story', label: 'מה גיליתי על השם שלי?' } },
      { text: 'ואז תחפור עוד שכבה: מה השם העברי המלא שלך? (תצטרך אותו לעלייה לתורה!)', field: { key: 'hebrew', label: 'השם העברי המלא שלי:', short: true } },
    ] },
  { id: 'id-roots', pillar: 'identity', seeds: 30, title: 'ראיון שורשים',
    steps: [
      { text: 'ראיין את סבא, סבתא או קרוב משפחה מבוגר:' },
      { text: 'מאיפה המשפחה הגיעה?', field: { key: 'from' } },
      { text: 'איך נראתה הבר מצווה שלהם?', field: { key: 'bm' } },
      { text: 'איזה מנהג עבר במשפחה מדור לדור?', field: { key: 'custom' } },
      { field: { key: 'surprise', label: 'הדבר הכי מפתיע ששמעתי בראיון:' } },
    ] },
  { id: 'id-object', pillar: 'identity', seeds: 20, title: 'אוצר משפחתי',
    desc: 'חפש בבית "אוצר" עם היסטוריה משפחתית – פמוטים, טלית, ספר, מתכון, תמונה – וגלה את הסיפור שלו.',
    prompt: 'האוצר שמצאתי והסיפור שלו:' },
  { id: 'id-value', pillar: 'identity', seeds: 15, title: 'הערך שלי',
    desc: 'בחר ערך אחד שחשוב לך במיוחד (חסד, אמת, אומץ, ענווה, סקרנות...) ונסה להיזכר מתי ראית אותו בפעולה – אצלך או אצל מישהו אחר.',
    prompt: 'הערך שבחרתי, ומתי ראיתי אותו בפעולה:' },
  { id: 'id-mitzvah', pillar: 'identity', seeds: 40, title: 'מצווה שבחרתי',
    steps: [
      { text: 'בחר מצווה או הרגל טוב אחד, ובנה אותו יום אחרי יום במשך חודש שלם (ברכה לפני האוכל, עזרה קבועה בבית, צדקה שבועית, "מודה אני" בבוקר...).', field: { key: 'chosen', label: 'איזו מצווה בחרתי?', short: true } },
      { text: 'אחרי ארבעה שבועות – סמן כאן.', field: { key: 'how', label: 'איך היה להתמיד בה?' } },
    ] },
  { id: 'id-capsule', pillar: 'identity', seeds: 15, title: 'מכתב לעצמי',
    desc: 'כתוב מכתב לעצמך שייפתח רק ביום הבר מצווה: מה אתה מרגיש עכשיו? ממה אתה חושש? מה אתה מאחל לעצמך?',
    prompt: '', link: { href: '#/me/capsule', label: 'לקפסולת הזמן' }, auto: true },
  { id: 'id-parasha', pillar: 'identity', seeds: 20, title: 'הפרשה שלי',
    steps: [
      { text: 'גלה מה הפרשה של הבר מצווה שלך, וקרא עליה.', link: { href: '#/library/parasha', label: 'למחשבון הפרשה' } },
      { text: 'במה היא עוסקת?', field: { key: 'about', ph: 'במשפט אחד' } },
      { text: 'יש בה דמות או רגע שמדבר אליך?', field: { key: 'moment' } },
    ] },
  { id: 'id-question', pillar: 'identity', seeds: 20, title: 'שאלה גדולה',
    steps: [
      { text: 'כתוב שאלה אחת על אמונה, על יהדות או על העולם, שמעסיקה אותך באמת.', field: { key: 'question', label: 'השאלה שלי:' } },
      { text: 'שאל אותה מבוגר שאתה סומך עליו, והקשב.', field: { key: 'answer', label: 'מה ענו לי:' } },
    ] },
  { id: 'id-prayer', pillar: 'identity', seeds: 20, title: 'תפילה משלי',
    desc: 'כתוב תפילה או ברכה קצרה במילים שלך – על משהו שאתה מודה עליו, מבקש או מקווה לו.',
    prompt: 'התפילה שכתבתי:' },

  /* ---------- מחנה החברים ---------- */
  { id: 'so-new', pillar: 'social', seeds: 20, title: 'שיחה עם מישהו חדש',
    desc: 'שב בהפסקה, בקידוש או בטיול עם מישהו מהכיתה או מהשכונה שאתה פחות מכיר, וגלה עליו שלושה דברים חדשים. מחנה גדל כשמזמינים עוד מישהו פנימה.',
    prompt: 'עם מי דיברתי, ומה גיליתי?' },
  { id: 'so-angel', pillar: 'social', seeds: 25, title: 'מלאך סודי',
    desc: 'עשה מעשה טוב קטן למישהו מהחברים – בלי שיידע שזה אתה. פתק, עזרה, ממתק, מחמאה בעילום שם.',
    prompt: 'מה עשיתי, ואיך הרגשתי?' },
  { id: 'so-compliment', pillar: 'social', seeds: 10, title: 'מחמאה אמיתית', repeat: 3,
    desc: 'תן מחמאה ספציפית ואמיתית לחבר (לא "יפה לך החולצה" – אלא משהו שהוא עשה, או מי שהוא).',
    prompt: 'איזו מחמאה נתתי?' },
  { id: 'so-tongue', pillar: 'social', seeds: 25, title: 'יום בלי לשון הרע',
    desc: 'נסה יום שלם בלי לדבר על אף אחד שלא נמצא איתך – לא לטוב ולא לרע. זה קשה יותר ממה שנשמע!',
    prompt: 'מה גיליתי על עצמי ועל השיחות סביבי?' },
  { id: 'so-celebrate', pillar: 'social', seeds: 20, title: 'באים לשמוח', repeat: 10,
    desc: 'כשחבר או חברה חוגגים בר או בת מצווה – בוא לשמוח איתם באמת (ריקוד, ברכה, סוכריות רכות 😉).',
    prompt: 'בשמחה של מי הייתי, ומה איחלתי?' },
  { id: 'so-idea', pillar: 'social', seeds: 15, title: 'יש לי רעיון!',
    desc: 'הצע לחברים או למשפחה רעיון לפעילות משותפת – ועזור להפוך אותו למציאות. כל מבנה גדול התחיל ממישהו שהעז להניח את הבלוק הראשון.',
    prompt: 'הרעיון שלי:' },
  { id: 'so-sorry', pillar: 'social', seeds: 20, title: 'סליחה אמיתית',
    desc: 'בקש סליחה ממישהו שפגעת בו – גם אם זה היה מזמן, וגם אם זה קטן. אפשר גם בהודעה.',
    prompt: 'איך הרגשתי לפני ואחרי?' },
  { id: 'so-whatsapp', pillar: 'social', seeds: 25, title: 'שבוע נקי בקבוצות',
    desc: 'שבוע שלם בלי עקיצות בווטסאפ: לא מעבירים צילומי מסך מביכים, לא מוציאים אף אחד מהקבוצה, ועונים למי שכתב ולא ענו לו.',
    prompt: 'מה שמתי לב שקורה בקבוצות?' },

  /* ---------- כפר הקהילה ---------- */
  { id: 'co-interview', pillar: 'community', seeds: 30, title: 'ראיון עם דמות מהקהילה', repeat: 5, album: true,
    // album – בסיום נכנס כרטיס לאלבום "האנשים במסע שלי": fname (חובה), frole ו־flearn
    steps: [
      { text: 'ראיין מבוגר או מבוגרת מבית הכנסת או מהשכונה:', fields: [
        { key: 'fname', label: 'את מי ראיינתי?', short: true, required: true, max: 60 },
        { key: 'frole', label: 'מי זה/זו? (תפקיד, קשר לקהילה)', short: true, max: 80 },
      ] },
      { text: 'מה הביא אותם לקהילה?', field: { key: 'why' } },
      { text: 'מה הם זוכרים מהבר או הבת מצווה שלהם?', field: { key: 'remember' } },
      { text: 'מה היו אומרים לעצמם בגיל 12?', field: { key: 'advice' } },
      { text: 'הכרטיס ייכנס לאלבום "האנשים במסע שלי"!', field: { key: 'flearn', label: 'הדבר הכי מעניין ששמעתי', max: 400 } },
    ] },
  { id: 'co-chairs', pillar: 'community', seeds: 15, title: 'ידיים עוזרות בבית הכנסת', repeat: 5,
    desc: 'עזור לסדר כיסאות, סידורים וחומשים לפני או אחרי התפילה. מישהו תמיד עושה את זה – הפעם זה אתה.',
    prompt: 'במה עזרתי?' },
  { id: 'co-kiddush', pillar: 'community', seeds: 15, title: 'צוות קידוש', repeat: 3,
    desc: 'עזור להכין או לפנות קידוש בבית הכנסת.',
    prompt: '' },
  { id: 'co-tzedaka', pillar: 'community', seeds: 25, title: 'הצדקה שלי',
    desc: 'הפרש חלק מדמי הכיס (או ממתנה שקיבלת) לצדקה. ברר בעצמך למי לתת ולמה.',
    prompt: 'למי בחרתי לתת, ולמה?' },
  { id: 'co-elder', pillar: 'community', seeds: 25, title: 'ביקור אצל שכן מבוגר',
    desc: 'בקר או התקשר לאדם מבוגר בקהילה או בשכונה. שאל לשלומו, הבא משהו טעים – או פשוט הקשב.',
    prompt: 'את מי פגשתי ומה שמעתי?' },
  { id: 'co-holiday', pillar: 'community', seeds: 20, title: 'מכינים חג לכולם', repeat: 3,
    desc: 'קח חלק בהכנה לחג בקהילה או בשכונה: בניית סוכה, משלוחי מנות למי שלבד, עזרה בארגון סדר או מסיבת חנוכה.',
    prompt: 'מה הכנו ולמי?' },
  { id: 'co-torah', pillar: 'community', seeds: 30, title: 'תורה לקהילה',
    desc: 'אמור דבר תורה קצר (שתיים־שלוש דקות) בשולחן שבת, עם החברים או בבית הכנסת.',
    prompt: 'על מה דיברתי, ואיך הגיבו?', link: { href: '#/library/dvar', label: 'לבונה דבר התורה' } },

  /* ---------- ספריית הידע ---------- */
  { id: 'kn-taamim', pillar: 'knowledge', seeds: 15, title: 'פוגשים את הטעמים',
    steps: [
      { text: 'עבור על "משפחות הטעמים" בקורס.', link: { href: '#/library/course', label: 'לקורס "לומדים טעמים"' },
        field: { key: 'fav', label: 'איזה טעם הכי אהבתי, ולמה?' } },
      { text: 'הקשב למי שקורא בתורה בשבת: אתה מזהה איפה סוף פסוק ואיפה אתנחתא?', field: { key: 'heard' } },
    ] },
  { id: 'kn-verse', pillar: 'knowledge', seeds: 25, title: 'קוראים פסוק בטעמים', repeat: 3,
    desc: 'קרא בקול פסוק אחד מהפרשה שלך עם הטעמים – להורה, לחבר או למורה. (אפשר להקליט את עצמך בקורא הפרשה!)',
    prompt: 'איזה פסוק קראתי?', link: { href: '#/library/practice', label: 'לתרגול מהפרשה שלי' } },
  { id: 'kn-siddur', pillar: 'knowledge', seeds: 15, title: 'מפת אוצרות בסידור',
    desc: 'בסידור של בית הכנסת, מצא חמישה "אוצרות": ברכו, שמע ישראל, העמידה, "עלינו לשבח" ו"אדון עולם". סמן כל אחד בפתק – וקיבלת מפה משלך.',
    prompt: '', link: { href: '#/library/siddur', label: 'למפת הסידור' } },
  { id: 'kn-deep', pillar: 'knowledge', seeds: 20, title: 'תפילה אחת לעומק',
    desc: 'בחר קטע תפילה אחד, קרא עליו במפת הסידור, ונסה לומר אותו בשבת לאט, מילה מילה.',
    prompt: 'איזה קטע בחרתי, ומה גיליתי בו?' },
  { id: 'kn-gabbai', pillar: 'knowledge', seeds: 15, title: 'שאלה לגבאי',
    desc: 'שאל את הגבאי או הגבאית שאלה על מה שקורה בבית הכנסת: מה זה מפטיר? למה מגביהים את הספר? איך מחלקים עליות?',
    prompt: 'מה שאלתי ומה למדתי?' },
  { id: 'kn-brachot', pillar: 'knowledge', seeds: 30, title: 'ברכות התורה בעל פה',
    desc: 'למד לומר את הברכות של העלייה לתורה – לפני ואחרי – בעל פה, ואמור אותן להורה.',
    prompt: '', link: { href: '#/library/aliyah', label: 'למדריך העלייה לתורה' } },
  { id: 'kn-dvar', pillar: 'knowledge', seeds: 40, title: 'דבר תורה – טיוטה ראשונה',
    desc: 'בנה טיוטה ראשונה לדבר התורה שלך בעזרת "בונה דבר התורה": פסוק, שאלה, שתי תשובות והחיבור שלך. כמו בכל בנייה – מתחילים משלד, ומשפרים אחר כך.',
    prompt: '', link: { href: '#/library/dvar', label: 'לבונה דבר התורה' } },
];
// משימה בשלבים: התיאור בכרטיס = השלבים ברצף
KZ.quests.forEach((q) => { if (q.steps && !q.desc) q.desc = q.steps.map((s) => s.text).filter(Boolean).join(' '); });

/* =========================================================
   הישגים (תגים) – נפתחים אוטומטית. test(S) מקבל את מצב המשתמש
   ========================================================= */
(function () {
  const qDone = (S, pillar) => KZ.quests.filter((q) => S.quests[q.id] && (!pillar || q.pillar === pillar)).length;
  const ci = (S, id) => (S.checkins[id] || []).length;
  const best = (S, id) => (S.games[id] && S.games[id].best) || 0;
  const seedsOf = (S) => Object.values(S.awards).reduce((s, a) => s + a.pts, 0);
  const LIB = ['taamim', 'siddur', 'aliyah', 'parasha', 'reader', 'gabbai', 'glossary', 'dvar'];

  KZ.badges = [
    { id: 'start', icon: '🧱', name: 'הבלוק הראשון', desc: 'יצאת לדרך – הפרופיל מוכן.', hint: 'מלא את הפרופיל', test: (S) => !!S.profile.name },
    { id: 'roots', icon: '🌳', name: 'חופר שורשים', desc: 'שלוש משימות במכרה הזהות.', hint: 'השלם 3 משימות במכרה הזהות', test: (S) => qDone(S, 'identity') >= 3 },
    { id: 'friends', icon: '🏕️', name: 'ראש המחנה', desc: 'שלוש משימות במחנה החברים.', hint: 'השלם 3 משימות במחנה החברים', test: (S) => qDone(S, 'social') >= 3 },
    { id: 'giving', icon: '🏘️', name: 'בונה הכפר', desc: 'שלוש משימות בכפר הקהילה.', hint: 'השלם 3 משימות בכפר הקהילה', test: (S) => qDone(S, 'community') >= 3 },
    { id: 'books', icon: '📚', name: 'שומר הספרייה', desc: 'שלוש משימות בספריית הידע.', hint: 'השלם 3 משימות בספריית הידע', test: (S) => qDone(S, 'knowledge') >= 3 },
    { id: 'four', icon: '🧭', name: 'ארבעה עולמות', desc: 'לפחות משימה אחת בכל אחד מארבעת העולמות.', hint: 'משימה אחת בכל עולם', test: (S) => ['identity', 'social', 'community', 'knowledge'].every((p) => qDone(S, p) >= 1) },
    { id: 'shul', icon: '🕍', name: 'שבת בבית הכנסת', desc: 'שלוש שבתות בבית הכנסת.', hint: '3 צ׳ק־אינים בתחנה "שבת בבית הכנסת"', test: (S) => ci(S, 'shul') >= 3 },
    { id: 'tefillin', icon: '🌅', name: 'תפילין ראשונות', desc: 'הנחת תפילין בפעם הראשונה.', hint: 'צ׳ק־אין בתחנת התפילין', test: (S) => ci(S, 'tefillin') >= 1 },
    { id: 'rehearsal', icon: '🎤', name: 'מוכן לבמה', desc: 'עברת חזרה גנרלית.', hint: 'צ׳ק־אין בתחנת החזרה הגנרלית', test: (S) => ci(S, 'rehearsal') >= 1 },
    { id: 'traveler', icon: '🗺️', name: 'חוקר המפה', desc: 'חמש תחנות במסע.', hint: '5 צ׳ק־אינים בתחנות שונות', test: (S) => Object.keys(S.checkins).filter((k) => S.checkins[k].length).length >= 5 },
    { id: 'album', icon: '🖼️', name: 'אנשים בדרך', desc: 'חמישה אנשים באלבום.', hint: 'הוסף 5 אנשים לאלבום', test: (S) => S.album.length >= 5 },
    { id: 'ear', icon: '⛏️', name: 'כורה טעמים', desc: '8 בלוקים ומעלה ב"כורים טעמים".', hint: '8/10 ב"כורים טעמים"', test: (S) => best(S, 'taam') >= 8 || best(S, 'taam-adv') >= 8 },
    { id: 'maestro', icon: '💎', name: 'כורה יהלומים', desc: '10 מתוך 10 ב"כורים במעמקים".', hint: '10/10 ב"כורים במעמקים"', test: (S) => best(S, 'taam-adv') >= 10 },
    { id: 'order', icon: '🌉', name: 'בונה גשרים', desc: 'בנית גשר שלם בלי טעות.', hint: 'כל הקטעים בלי טעות ב"בונים גשר"', test: (S) => !!(S.games.order && S.games.order.perfect) },
    { id: 'chain', icon: '🏰', name: 'מגדל מושלם', desc: 'כל קומות המגדל בלי טעות.', hint: 'כל הקומות בלי טעות ב"בונים מגדל"', test: (S) => !!(S.games.chain && S.games.chain.perfect) },
    { id: 'speed', icon: '📦', name: 'ממיין ברק', desc: '15 ומעלה ב"מיון לתיבות" (טעות מוציאה פריט).', hint: '15 ומעלה ב"מיון לתיבות"', test: (S) => best(S, 'speed') >= 15 },
    { id: 'words', icon: '🧰', name: 'ארגז מלא', desc: '9 כלים ומעלה ב"ארגז הכלים".', hint: '9/10 ב"ארגז הכלים"', test: (S) => best(S, 'words') >= 9 },
    { id: 'capsule', icon: '⏳', name: 'קפסולת זמן', desc: 'חתמת מכתב לעצמך.', hint: 'חתום מכתב בקפסולת הזמן', test: (S) => !!S.capsule.sealedAt },
    { id: 'journal', icon: '✍️', name: 'יומן המסע', desc: 'חמש רשומות ביומן.', hint: 'כתוב 5 רשומות ביומן', test: (S) => S.journal.length >= 5 },
    { id: 'parasha', icon: '🔎', name: 'מצאתי את הפרשה', desc: 'גילית מתי הבר מצווה ומה הפרשה.', hint: 'השתמש במחשבון הפרשה', test: (S) => !!(S.bm && S.bm.parashaHe) },
    { id: 'explorer', icon: '🗝️', name: 'מפתחות הארון', desc: 'ביקרת בכל חדרי ארון הספרים.', hint: 'בקר בכל חדרי ארון הספרים', test: (S) => LIB.every((k) => S.visited[k]) },
    { id: 'dvar', icon: '🗣️', name: 'דבר תורה בדרך', desc: 'מילאת את כל שלבי בונה דבר התורה.', hint: 'מלא את כל השדות בבונה דבר התורה', test: (S) => ['verse', 'question', 'idea1', 'idea2', 'me'].every((k) => (S.dvar[k] || '').trim().length > 5) },
    { id: 'my-ear', icon: '🎯', name: 'הטעמים של הפרשה שלי', desc: '8 ומעלה בזיהוי טעמים מתוך הפסוקים שלך.', hint: '8/10 ב"זהו את הטעם" בתרגול מהפרשה', test: (S) => best(S, 'my-taam') >= 8 },
    { id: 'breath', icon: '⏸️', name: 'יודע איפה לנשום', desc: 'מצאת את כל האתנחתות בסיבוב אחד.', hint: 'ניקוד מלא ב"איפה עוצרים?"', test: (S) => !!(S.games['my-stop'] && S.games['my-stop'].perfect) },
    { id: 'siddur-map', icon: '📖', name: 'יודע את הדרך בסידור', desc: 'עברת צעד אחר צעד על כל לשוניות מפת הסידור.', hint: 'סיים את כל הלשוניות במפת הסידור (צעד אחר צעד)', bonus: 20, test: (S) => !!(S.siddurTour && KZ.siddurTabIds && KZ.siddurTabIds().every((id) => S.siddurTour[id] && S.siddurTour[id].done)) },
    { id: 'course', icon: '🎓', name: 'בוגר קורס הטעמים', desc: 'סיימת את כל שיעורי "לומדים טעמים".', hint: 'עבור את כל 9 השיעורים בקורס', bonus: 30, test: (S) => !!(S.course && S.course.done && KZ.courseLessons && KZ.courseLessons.every((l) => S.course.done[l.id])) },
    { id: 'ready', icon: '📜', name: 'מוכן לעלייה', desc: 'קראת קטע שלם מהפרשה כמו בספר תורה.', hint: 'כל הפסוקים בקטע אחד – "כמו בספר תורה"', bonus: 20, test: (S) => !!(S.practice && S.practice.done && Object.keys(S.practice.done).length) },
    { id: 'half', icon: '🌓', name: 'חצי רימון', desc: '307 בלוקים – חצי מהבנייה!', hint: 'אסוף 307 בלוקים', bonus: 0, test: (S) => seedsOf(S) >= 307 },
    { id: 'full', icon: '👑', name: 'מלא מצוות כרימון', desc: '613 בלוקים!', hint: 'אסוף 613 בלוקים', bonus: 0, test: (S) => seedsOf(S) >= 613 },
  ];
})();
