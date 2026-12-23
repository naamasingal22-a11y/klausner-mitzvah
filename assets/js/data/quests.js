/* =========================================================
   quests.js – ארבעת הצירים, שלבי הרימון, אתגרים ותגים
   ========================================================= */

/* ארבעת צירי המסע */
KZ.pillars = {
  identity:  { name: 'זהות', title: 'מי אני', emoji: '🪞', color: 'identity', blurb: 'שורשים, שם, ערכים ושאלות גדולות – מי אני ומה חשוב לי.' },
  social:    { name: 'חברה', title: 'אני והחבר׳ה', emoji: '🤝', color: 'social', blurb: 'להיות חבר.ה טוב.ה, לראות את מי שבצד, ולבנות קבוצה שכיף להיות בה.' },
  community: { name: 'קהילה', title: 'אני והקהילה', emoji: '🏘️', color: 'community', blurb: 'נתינה, התנדבות ולקחת חלק פעיל בבית הכנסת ובשכונה.' },
  knowledge: { name: 'ידע ומסורת', title: 'ארון הספרים', emoji: '📜', color: 'knowledge', blurb: 'טעמים, סידור, פרשה ודבר תורה – הכלים להרגיש בבית.' },
};

/* שלבי הרימון – לפי מספר הגרעינים. 613 = מלא מצוות כרימון */
KZ.levels = [
  { min: 0,   name: 'זרע',            icon: '🌱', desc: 'כל מסע מתחיל בגרעין קטן.' },
  { min: 40,  name: 'נבט',            icon: '🌿', desc: 'משהו כבר צומח. ממשיכים!' },
  { min: 100, name: 'ניצן',           icon: '🪴', desc: 'הענפים נפתחים – והכיוון ברור.' },
  { min: 180, name: 'פרח רימון',      icon: '🌺', desc: 'פריחה אדומה! עוד מעט יהיה פרי.' },
  { min: 300, name: 'פרי צעיר',       icon: '🍏', desc: 'הפרי כבר כאן – ירוק, אבל מבטיח.' },
  { min: 450, name: 'רימון מבשיל',    icon: '🍎', desc: 'מאדים מבפנים ומבחוץ. כמעט מלא!' },
  { min: 613, name: 'מלאים מצוות כרימון', icon: '👑', desc: '613 גרעינים – כמו מספר המצוות. איזה מסע!' },
];

/* =========================================================
   אתגרים
   seeds – כמה גרעינים · prompt – שאלת רפלקציה ליומן
   repeat – אפשר לחזור עליו (עד X פעמים) · link – קישור לעזרה באתר
   steps – אתגר בכמה שלבים, שבכל אחד מהם כותבים או בוחרים משהו. השדה מופיע מיד אחרי השלב
     (נעמה, 10.12: "אחרי שלב א, צריך שיהיה מקום לכתוב, אחרי שלב ב, גם כן"). במקום desc ו־prompt:
     [{ text, field, fields, link }]
     · text – השלב, כמו שהילדים רואים אותו. התיאור בכרטיס האתגר = כל השלבים ברצף
     · field – המקום לכתוב אחרי השלב: { key, label, short, required, max, ph }.
       בלי label – השלב עצמו הוא השאלה. short = שורה אחת. ph = טקסט עזר בתוך השדה
     · fields – כמה שדות אחרי אותו שלב · link – קישור מיד אחרי השלב
     מה שכותבים נשמר תוך כדי כתיבה (S.qsteps), וב"סיימתי!" עובר ליומן
   ========================================================= */
KZ.quests = [
  /* ---------- זהות ---------- */
  { id: 'id-name', pillar: 'identity', seeds: 20, title: 'הסיפור של השם שלי',
    steps: [
      { text: 'שאלו את ההורים למה בחרו בשם שלכם, מה הוא אומר ומאיפה הוא מגיע.', field: { key: 'story', label: 'מה גיליתי על השם שלי?' } },
      { text: 'יש לכם גם שם עברי מלא? (תצטרכו אותו לעלייה לתורה!)', field: { key: 'hebrew', label: 'השם העברי המלא שלי:', short: true } },
    ] },
  { id: 'id-roots', pillar: 'identity', seeds: 30, title: 'ראיון שורשים',
    steps: [
      { text: 'ראיינו סבא, סבתא או קרובי משפחה מבוגרים:' },
      { text: 'מאיפה המשפחה הגיעה?', field: { key: 'from' } },
      { text: 'איך נראתה הבר.בת מצווה שלהם?', field: { key: 'bm' } },
      { text: 'איזה מנהג עבר אצלנו מדור לדור?', field: { key: 'custom' } },
      { field: { key: 'surprise', label: 'הדבר הכי מפתיע ששמעתי בראיון:' } },
    ] },
  { id: 'id-object', pillar: 'identity', seeds: 20, title: 'חפץ עם סיפור',
    desc: 'מצאו בבית חפץ עם היסטוריה משפחתית – פמוטים, טלית, ספר, מתכון, תמונה – וגלו את הסיפור שלו.',
    prompt: 'החפץ שבחרתי והסיפור שלו:' },
  { id: 'id-value', pillar: 'identity', seeds: 15, title: 'הערך שלי',
    desc: 'בחרו ערך אחד שחשוב לכם במיוחד (חסד, אמת, אומץ, ענווה, סקרנות...) ונסו להיזכר מתי ראיתם אותו בפעולה – אצלכם או אצל מישהו אחר.',
    prompt: 'הערך שבחרתי, ומתי ראיתי אותו בפעולה:' },
  { id: 'id-mitzvah', pillar: 'identity', seeds: 40, title: 'מצווה שבחרתי',
    steps: [
      { text: 'בחרו מצווה או הרגל טוב אחד לאמץ לחודש שלם (ברכה לפני האוכל, עזרה קבועה בבית, צדקה שבועית, "מודה אני" בבוקר...).', field: { key: 'chosen', label: 'איזו מצווה בחרתי?', short: true } },
      { text: 'אחרי ארבעה שבועות – סמנו כאן.', field: { key: 'how', label: 'איך היה להתמיד בה?' } },
    ] },
  { id: 'id-capsule', pillar: 'identity', seeds: 15, title: 'מכתב לעצמי',
    desc: 'כתבו מכתב לעצמכם שייפתח רק ביום הבר.בת מצווה: מה אתם מרגישים עכשיו? ממה אתם חוששים? מה אתם מאחלים לעצמכם?',
    prompt: '', link: { href: '#/me/capsule', label: 'לקפסולת הזמן' }, auto: true },
  { id: 'id-parasha', pillar: 'identity', seeds: 20, title: 'הפרשה שלי',
    steps: [
      { text: 'גלו מה הפרשה של הבר.בת מצווה שלכם, וקראו עליה.', link: { href: '#/library/parasha', label: 'למחשבון הפרשה' } },
      { text: 'במה היא עוסקת?', field: { key: 'about', ph: 'במשפט אחד' } },
      { text: 'יש בה דמות או רגע שמדבר אליכם?', field: { key: 'moment' } },
    ] },
  { id: 'id-question', pillar: 'identity', seeds: 20, title: 'שאלה גדולה',
    steps: [
      { text: 'כתבו שאלה אחת על אמונה, על יהדות או על העולם, שמעסיקה אתכם באמת.', field: { key: 'question', label: 'השאלה שלי:' } },
      { text: 'שאלו אותה מבוגר.ת שאתם סומכים עליו.ה, והקשיבו.', field: { key: 'answer', label: 'מה ענו לי:' } },
    ] },
  { id: 'id-prayer', pillar: 'identity', seeds: 20, title: 'תפילה משלי',
    desc: 'כתבו תפילה או ברכה קצרה במילים שלכם – על משהו שאתם מודים עליו, מבקשים או מקווים לו.',
    prompt: 'התפילה שכתבתי:' },

  /* ---------- חברה ---------- */
  { id: 'so-new', pillar: 'social', seeds: 20, title: 'שיחה עם מישהו חדש',
    desc: 'שבו בקידוש, בטיול או בהפסקה עם מישהו.י מהקבוצה שאתם פחות מכירים. גלו שלושה דברים חדשים עליו.ה.',
    prompt: 'עם מי דיברתי, ומה גיליתי?' },
  { id: 'so-angel', pillar: 'social', seeds: 25, title: 'מלאך סודי',
    desc: 'עשו מעשה טוב קטן למישהו.י מהקבוצה – בלי שיידעו שזה אתם. פתק, עזרה, ממתק, מחמאה בעילום שם.',
    prompt: 'מה עשיתי, ואיך הרגשתי?' },
  { id: 'so-compliment', pillar: 'social', seeds: 10, title: 'מחמאה אמיתית', repeat: 3,
    desc: 'תנו מחמאה ספציפית ואמיתית לחבר.ה (לא "יפה לך החולצה" – אלא משהו שהם עשו או מי שהם).',
    prompt: 'איזו מחמאה נתתי?' },
  { id: 'so-tongue', pillar: 'social', seeds: 25, title: 'יום בלי לשון הרע',
    desc: 'נסו יום שלם בלי לדבר על אף אחד שלא נמצא איתכם – לא לטוב ולא לרע. זה קשה יותר ממה שנשמע!',
    prompt: 'מה גיליתי על עצמי ועל השיחות סביבי?' },
  { id: 'so-celebrate', pillar: 'social', seeds: 20, title: 'באים לשמוח', repeat: 10,
    desc: 'השתתפו בבר.בת מצווה של מישהו.י מהקבוצה – ועזרו לשמח אותם באמת (ריקוד, ברכה, סוכריות רכות 😉).',
    prompt: 'בשמחה של מי הייתי, ומה איחלתי?' },
  { id: 'so-idea', pillar: 'social', seeds: 15, title: 'יש לי רעיון!',
    desc: 'הציעו רעיון לפעילות של הקבוצה – דרך ההורים או בקבוצה. כל רעיון טוב התחיל ממישהו שהעז להציע.',
    prompt: 'הרעיון שלי:' },
  { id: 'so-sorry', pillar: 'social', seeds: 20, title: 'סליחה אמיתית',
    desc: 'בקשו סליחה ממישהו.י שפגעתם בו.ה – גם אם זה היה מזמן, וגם אם זה קטן. אפשר גם בהודעה.',
    prompt: 'איך הרגשתי לפני ואחרי?' },
  { id: 'so-whatsapp', pillar: 'social', seeds: 25, title: 'שבוע נקי בקבוצות',
    desc: 'שבוע שלם בלי עקיצות בווטסאפ: לא מעבירים צילומי מסך מביכים, לא מוציאים אף אחד מהקבוצה, ועונים למי שכתב.ה ולא ענו לו.ה.',
    prompt: 'מה שמתי לב שקורה בקבוצות?' },

  /* ---------- קהילה ---------- */
  { id: 'co-interview', pillar: 'community', seeds: 30, title: 'ראיון עם דמות מהקהילה', repeat: 5, album: true,
    // album – בסיום נכנס כרטיס לאלבום הקהילה: fname (חובה), frole ו־flearn
    steps: [
      { text: 'ראיינו מבוגר.ת מהמניין:', fields: [
        { key: 'fname', label: 'את מי ראיינתי?', short: true, required: true, max: 60 },
        { key: 'frole', label: 'מי זה.זו? (תפקיד, קשר לקהילה)', short: true, max: 80 },
      ] },
      { text: 'מה הביא אותם לקהילה?', field: { key: 'why' } },
      { text: 'מה הם זוכרים מהבר.בת מצווה שלהם?', field: { key: 'remember' } },
      { text: 'מה הם היו אומרים לעצמם בגיל 12?', field: { key: 'advice' } },
      { text: 'הכרטיס ייכנס לאלבום הקהילה!', field: { key: 'flearn', label: 'הדבר הכי מעניין ששמעתי', max: 400 } },
    ] },
  { id: 'co-chairs', pillar: 'community', seeds: 15, title: 'ידיים עוזרות בבית הכנסת', repeat: 5,
    desc: 'עזרו לסדר כיסאות, סידורים וחומשים לפני או אחרי התפילה. מישהו תמיד עושה את זה – הפעם זה אתם.',
    prompt: 'במה עזרתי?' },
  { id: 'co-kiddush', pillar: 'community', seeds: 15, title: 'צוות קידוש', repeat: 3,
    desc: 'עזרו להכין או לפנות קידוש בבית הכנסת.',
    prompt: '' },
  { id: 'co-tzedaka', pillar: 'community', seeds: 25, title: 'הצדקה שלי',
    desc: 'הפרישו חלק מדמי הכיס (או ממתנה שקיבלתם) לצדקה. בררו בעצמכם למי לתת ולמה.',
    prompt: 'למי בחרתי לתת, ולמה?' },
  { id: 'co-elder', pillar: 'community', seeds: 25, title: 'שכן.ה מבוגר.ת',
    desc: 'בקרו או התקשרו לאדם מבוגר בקהילה או בשכונה. שאלו לשלומו.ה, הביאו משהו טעים – או פשוט הקשיבו.',
    prompt: 'את מי פגשתי ומה שמעתי?' },
  { id: 'co-holiday', pillar: 'community', seeds: 20, title: 'מכינים חג לכולם', repeat: 3,
    desc: 'השתתפו בהכנה לחג בקהילה או בשכונה: בניית סוכה, משלוחי מנות למי שלבד, עזרה בארגון סדר או מסיבת חנוכה.',
    prompt: 'מה הכנו ולמי?' },
  { id: 'co-torah', pillar: 'community', seeds: 30, title: 'תורה לקהילה',
    desc: 'אמרו דבר תורה קצר (שתיים־שלוש דקות) בשולחן שבת, בקבוצה או בבית הכנסת.',
    prompt: 'על מה דיברתי, ואיך הגיבו?', link: { href: '#/library/dvar', label: 'לבונה דבר התורה' } },

  /* ---------- ידע ומסורת ---------- */
  { id: 'kn-taamim', pillar: 'knowledge', seeds: 15, title: 'פוגשים את הטעמים',
    steps: [
      { text: 'עברו על השיעורים הראשונים בקורס "לומדים טעמים".', link: { href: '#/library/course', label: 'לקורס "לומדים טעמים"' },
        field: { key: 'fav', label: 'איזה טעם הכי אהבתי, ולמה?' } },
      { text: 'הקשיבו לבעל.ת קורא.ת בשבת: אתם מזהים איפה סוף פסוק ואיפה אתנחתא?', field: { key: 'heard' } },
    ] },
  { id: 'kn-verse', pillar: 'knowledge', seeds: 25, title: 'קוראים פסוק בטעמים', repeat: 3,
    desc: 'קראו בקול פסוק אחד מהפרשה שלכם עם הטעמים – להורה, לחבר.ה או למורה. (אפשר להקליט את עצמכם בקורא הפרשה!)',
    prompt: 'איזה פסוק קראתי?', link: { href: '#/library/practice', label: 'לתרגול מהפרשה שלי' } },
  { id: 'kn-siddur', pillar: 'knowledge', seeds: 15, title: 'מוצאים את הדרך בסידור',
    desc: 'בסידור של בית הכנסת, מצאו: ברכו, שמע ישראל, העמידה, "עלינו לשבח" ו"אדון עולם". סמנו את העמודים בפתק.',
    prompt: '', link: { href: '#/library/siddur', label: 'למפת התפילה' } },
  { id: 'kn-deep', pillar: 'knowledge', seeds: 20, title: 'תפילה אחת לעומק',
    desc: 'בחרו קטע תפילה אחד, קראו עליו במאגר הסידור, ונסו לומר אותו בשבת לאט, מילה מילה.',
    prompt: 'איזה קטע בחרתי, ומה גיליתי בו?' },
  { id: 'kn-gabbai', pillar: 'knowledge', seeds: 15, title: 'שאלו את הגבאי.ת',
    desc: 'שאלו גבאי.ת שאלה על מה שקורה בבית הכנסת: מה זה מפטיר? למה מגביהים את הספר? איך מחלקים עליות?',
    prompt: 'מה שאלתי ומה למדתי?' },
  { id: 'kn-brachot', pillar: 'knowledge', seeds: 30, title: 'ברכות התורה בעל פה',
    desc: 'למדו לומר את הברכות של העלייה לתורה – לפני ואחרי – בעל פה, ואמרו אותן להורה.',
    prompt: '', link: { href: '#/library/aliyah', label: 'למדריך העלייה לתורה' } },
  { id: 'kn-dvar', pillar: 'knowledge', seeds: 40, title: 'דבר תורה – טיוטה ראשונה',
    desc: 'בנו טיוטה ראשונה לדבר התורה שלכם בעזרת "בונה דבר התורה": פסוק, שאלה, שתי תשובות והחיבור שלכם.',
    prompt: '', link: { href: '#/library/dvar', label: 'לבונה דבר התורה' }, auto: true,
    autoNote: 'האתגר יסומן אוטומטית כשתמלאו בבונה דבר התורה את כל השלבים: פסוק, שאלה, שתי תשובות והחיבור שלכם.' },
];
// אתגר בשלבים: התיאור בכרטיס = השלבים ברצף
KZ.quests.forEach((q) => { if (q.steps && !q.desc) q.desc = q.steps.map((s) => s.text).filter(Boolean).join(' '); });

/* =========================================================
   תגים – נפתחים אוטומטית. test(S) מקבל את מצב המשתמש
   ========================================================= */
(function () {
  const qDone = (S, pillar) => KZ.quests.filter((q) => S.quests[q.id] && (!pillar || q.pillar === pillar)).length;
  const ci = (S, id) => (S.checkins[id] || []).length;
  const best = (S, id) => (S.games[id] && S.games[id].best) || 0;
  const seedsOf = (S) => Object.values(S.awards).reduce((s, a) => s + a.pts, 0);
  const LIB = ['taamim', 'siddur', 'aliyah', 'parasha', 'reader', 'gabbai', 'glossary', 'dvar'];

  KZ.badges = [
    { id: 'start', icon: '👣', name: 'צעד ראשון', desc: 'יצאת לדרך – הפרופיל מוכן.', hint: 'מלאו את הפרופיל', test: (S) => !!S.profile.name },
    { id: 'roots', icon: '🌳', name: 'שורשים', desc: 'שלושה אתגרי זהות.', hint: 'השלימו 3 אתגרים בציר "זהות"', test: (S) => qDone(S, 'identity') >= 3 },
    { id: 'friends', icon: '🤝', name: 'חברותא', desc: 'שלושה אתגרי חברה.', hint: 'השלימו 3 אתגרים בציר "חברה"', test: (S) => qDone(S, 'social') >= 3 },
    { id: 'giving', icon: '🙌', name: 'ידיים טובות', desc: 'שלושה אתגרי קהילה ונתינה.', hint: 'השלימו 3 אתגרים בציר "קהילה"', test: (S) => qDone(S, 'community') >= 3 },
    { id: 'books', icon: '📚', name: 'תולעת ספרים', desc: 'שלושה אתגרי ידע ומסורת.', hint: 'השלימו 3 אתגרים בציר "ידע ומסורת"', test: (S) => qDone(S, 'knowledge') >= 3 },
    { id: 'four', icon: '🧭', name: 'ארבע כנפות', desc: 'לפחות אתגר אחד בכל אחד מארבעת הצירים.', hint: 'אתגר אחד בכל ציר', test: (S) => ['identity', 'social', 'community', 'knowledge'].every((p) => qDone(S, p) >= 1) },
    { id: 'opening', icon: '🕯️', name: 'על הסידור והתפילה', desc: 'השתתפת במפגש "על הסידור והתפילה".', hint: 'צ׳ק־אין בתחנה "על הסידור והתפילה"', test: (S) => ci(S, 'prayer-opening') >= 1 },
    { id: 'shoko', icon: '☕', name: 'שוקו של שבת', desc: 'שלוש פעמים ב"שחרית עם שוקו".', hint: '3 צ׳ק־אינים בשחרית עם שוקו', test: (S) => ci(S, 'shoko') >= 3 },
    { id: 'gabbai', icon: '📋', name: 'יד ימין לגבאי', desc: 'השתתפת בסטאז׳ הגבאות.', hint: 'צ׳ק־אין בסטאז׳ גבאות', test: (S) => ci(S, 'gabbaut') >= 1 },
    { id: 'traveler', icon: '🗺️', name: 'על המפה', desc: 'חמש תחנות במסע.', hint: '5 צ׳ק־אינים בתחנות שונות', test: (S) => Object.keys(S.checkins).filter((k) => S.checkins[k].length).length >= 5 },
    { id: 'album', icon: '🖼️', name: 'אלבום הקהילה', desc: 'חמש דמויות באלבום.', hint: 'הוסיפו 5 דמויות לאלבום הקהילה', test: (S) => S.album.length >= 5 },
    { id: 'ear', icon: '🎵', name: 'אוזן לטעמים', desc: '8 ומעלה במשחק "טעם־מטרה".', hint: 'קבלו 8/10 בטעם־מטרה', test: (S) => best(S, 'taam') >= 8 || best(S, 'taam-adv') >= 8 },
    { id: 'maestro', icon: '🎼', name: 'מאסטרו של טעמים', desc: '10 מתוך 10 ברמה המתקדמת.', hint: '10/10 בטעם־מטרה מתקדם', test: (S) => best(S, 'taam-adv') >= 10 },
    { id: 'order', icon: '🧩', name: 'יודעים סדר', desc: 'סידרת תפילה שלמה בלי טעות.', hint: 'ניקוד מלא בסדר בתפילה', test: (S) => !!(S.games.order && S.games.order.perfect) },
    { id: 'chain', icon: '⛓️', name: 'שרשרת זהב', desc: 'כל משפחות הטעמים בסדר הנכון.', hint: 'ניקוד מלא בשרשרת טעמים', test: (S) => !!(S.games.chain && S.games.chain.perfect) },
    { id: 'speed', icon: '⚡', name: 'ברק', desc: '15 נקודות במפסיק־או־משרת (טעות מורידה נקודה).', hint: '15 נקודות ומעלה במפסיק או משרת', test: (S) => best(S, 'speed') >= 15 },
    { id: 'words', icon: '🔤', name: 'מילון מהלך', desc: '9 ומעלה בחידון המושגים.', hint: '9/10 בחידון המושגים', test: (S) => best(S, 'words') >= 9 },
    { id: 'capsule', icon: '⏳', name: 'קפסולת זמן', desc: 'חתמת מכתב לעצמך.', hint: 'חתמו מכתב בקפסולת הזמן', test: (S) => !!S.capsule.sealedAt },
    { id: 'journal', icon: '✍️', name: 'כותבים את המסע', desc: 'חמש רשומות ביומן.', hint: 'כתבו 5 רשומות ביומן', test: (S) => S.journal.length >= 5 },
    { id: 'parasha', icon: '🔎', name: 'מצאתי את הפרשה', desc: 'מצאת את הפרשה – עכשיו בודקים עם ההורים.', hint: 'השתמשו במחשבון הפרשה', test: (S) => !!(S.bm && S.bm.parashaHe) },
    { id: 'explorer', icon: '🗝️', name: 'מפתחות הארון', desc: 'ביקרת בכל חדרי ארון הספרים.', hint: 'בקרו בכל המאגרים', test: (S) => LIB.every((k) => S.visited[k]) },
    { id: 'dvar', icon: '🗣️', name: 'דבר תורה בדרך', desc: 'מילאת את כל שלבי בונה דבר התורה.', hint: 'מלאו את כל השדות בבונה דבר התורה', test: (S) => ['verse', 'question', 'idea1', 'idea2', 'me'].every((k) => (S.dvar[k] || '').trim().length > 5) },
    { id: 'my-ear', icon: '🎯', name: 'הטעמים של הפרשה שלי', desc: '8 ומעלה בזיהוי טעמים מתוך הפסוקים שלך.', hint: '8/10 ב"זהו את הטעם" בתרגול מהפרשה', test: (S) => best(S, 'my-taam') >= 8 },
    { id: 'breath', icon: '⏸️', name: 'יודעים איפה לנשום', desc: 'מצאת את כל האתנחתות בסיבוב אחד.', hint: 'ניקוד מלא ב"איפה עוצרים?"', test: (S) => !!(S.games['my-stop'] && S.games['my-stop'].perfect) },
    { id: 'siddur-map', icon: '📖', name: 'יודעים את הדרך בסידור', desc: 'עברת צעד אחר צעד על כל לשוניות מפת הסידור.', hint: 'סיימו את כל הלשוניות במפת הסידור (צעד אחר צעד)', bonus: 20, test: (S) => !!(S.siddurTour && KZ.siddurTabIds && KZ.siddurTabIds().every((id) => S.siddurTour[id] && S.siddurTour[id].done)) },
    { id: 'course', icon: '🎓', name: 'בוגרי קורס הטעמים', desc: 'סיימת את כל שיעורי "לומדים טעמים".', hint: 'עברו את כל 9 השיעורים בקורס', bonus: 30, test: (S) => !!(S.course && S.course.done && KZ.courseLessons && KZ.courseLessons.every((l) => S.course.done[l.id])) },
    { id: 'ready', icon: '📜', name: 'מוכנים לעלייה', desc: 'קראת קטע שלם מהפרשה כמו בספר תורה.', hint: 'כל הפסוקים בקטע אחד – "כמו בספר תורה"', bonus: 20, test: (S) => !!(S.practice && S.practice.done && Object.keys(S.practice.done).length) },
    { id: 'half', icon: '🌓', name: 'חצי רימון', desc: '307 גרעינים – חצי דרך!', hint: 'אספו 307 גרעינים', bonus: 0, test: (S) => seedsOf(S) >= 307 },
    { id: 'full', icon: '👑', name: 'מלאים מצוות כרימון', desc: '613 גרעינים!', hint: 'אספו 613 גרעינים', bonus: 0, test: (S) => seedsOf(S) >= 613 },
  ];
})();
