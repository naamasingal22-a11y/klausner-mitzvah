/* =========================================================
   app.js – הפעלה: ניווט, הרשמה ראשונה ועריכת פרופיל
   ========================================================= */
(function (KZ) {
  'use strict';
  const { esc, icon, S } = KZ;
  const AVATARS = ['🦉', '🦁', '🦊', '🐢', '🐬', '🦋', '🐝', '🦄', '🐼', '🐙', '🐳', '🦒', '🌻', '🌟', '🔥', '🌈', '🍉', '🎧', '🎨', '🎸', '⚽', '🏀', '📚', '🚀'];

  // חלון הרשמה / עריכת פרופיל (3 שלבים בהרשמה, שלב אחד בעריכה)
  // from – באיזה שלב להתחיל את ההרשמה (מהכרטיס בדף הבית מדלגים על מסך הפתיחה)
  KZ.openProfile = function (onboarding, from = 0) {
    // מה שמילאו בהיכרות נשמר תוך כדי, ומחכה אם סגרו את החלון באמצע. בעריכה – רק כפתור השמירה משנה
    const draft = { ...S.profile, ...(onboarding ? S.drafts.profile : null) };
    const keep = (m) => { if (!onboarding) return; collect(m); S.drafts.profile = { ...draft }; KZ.save(); };
    let step = onboarding ? from : 1;

    const stepWelcome = () => `
      <div class="center">
        <div class="onb-logo"><span class="logo" aria-label="קהילת קלוזנר"><small>קהילת</small><b>קלוזנר</b><i>KEHILLAT KLAUSNER</i></span></div>
        <h2 style="padding:0">ברוכים הבאים <span class="mark">למסע!</span></h2>
        <p>זו השנה שלכם – שנת הבר.בת מצווה. האתר ילווה אתכם לאורך כל הדרך:</p>
      </div>
      <div class="stack small">
        <div class="body-item"><span class="e">🗺️</span><div><b>מפת המסע</b> – כל המפגשים של השנה, עם צ׳ק־אין אחרי כל אחד.</div></div>
        <div class="body-item"><span class="e">🎯</span><div><b>אתגרים</b> – זהות · חברה · קהילה · ידע ומסורת.</div></div>
        <div class="body-item"><span class="e">🌱</span><div><b>רימון של 613 גרעינים</b> – כל דבר שעושים ממלא אותו.</div></div>
        <div class="body-item"><span class="e">📜</span><div><b>ארון הספרים</b> – טעמים, סידור, הפרשה שלכם ומשחקים.</div></div>
      </div>
      <button class="btn btn--block" data-next style="margin-top:16px">יאללה, מתחילים ←</button>
      ${onboarding ? '<p class="center small" style="margin:12px 0 0">הורים? <a href="#/parents">לאזור ההורים ←</a></p>' : ''}
      ${onboarding && KZ.isApp() ? '<p class="center small" style="margin:12px 0 0">כבר התחלתם באתר? <label class="link-btn file-link">טעינת קובץ גיבוי<input type="file" accept="application/json,.json" data-restore class="sr-only"></label></p>' : ''}`;

    const stepWho = () => `
      <h2>${onboarding ? 'נעים להכיר!' : 'עריכת פרופיל'}</h2>
      <label class="field"><span>איך קוראים לך?</span><input class="input" name="name" value="${esc(draft.name)}" maxlength="40" autocomplete="given-name" placeholder="שם פרטי"><small>🔒 השם נשאר רק במכשיר הזה. אפשר גם כינוי.</small></label>
      <div class="field"><span>אני</span><div class="gender-pick">
        <button type="button" data-g="f" aria-pressed="${draft.gender === 'f'}">בת 👧</button>
        <button type="button" data-g="m" aria-pressed="${draft.gender === 'm'}">בן 👦</button>
      </div><small>כדי שנפנה אליך נכון, ונציג את המפגשים הרלוונטיים.</small></div>
      ${onboarding ? '' : birthFields()}
      <div class="field"><span>הדמות שלי</span><div class="avatar-pick">${AVATARS.map((a) => `<button type="button" data-av="${a}" aria-pressed="${draft.avatar === a}">${a}</button>`).join('')}</div></div>
      <button class="btn btn--block" data-next>${onboarding ? 'הבא ←' : `${icon('check')} שמירה`}</button>`;

    const birthFields = () => `
      <label class="field"><span>תאריך לידה <span class="faint">(לא חובה)</span></span><input class="input" type="date" name="birth" value="${esc(draft.birth)}" min="2005-01-01" max="${KZ.todayISO()}"><small>בעזרתו נחשב את התאריך העברי, את השבת ואת הפרשה שלך.</small></label>
      <label class="check" style="margin-bottom:14px"><input type="checkbox" name="sunset" ${draft.afterSunset ? 'checked' : ''}> נולדתי אחרי השקיעה</label>`;

    const stepBirth = () => `
      <h2>עוד דבר אחד</h2>
      <p class="muted">מתי נולדת? כך נוכל להראות לך על מפת המסע את היום הגדול שלך – ולמצוא את הפרשה.</p>
      ${birthFields()}
      <p class="note small">🔒 כל מה שכותבים באתר נשמר רק במכשיר הזה. לא נשלח לשום מקום.</p>
      <button class="btn btn--block" data-next>${icon('check')} סיימתי!</button>
      <button class="link-btn" data-skip style="margin-top:10px;display:block;margin-inline:auto">דילוג</button>`;

    function draw() {
      const body = [stepWelcome, stepWho, stepBirth][step]();
      const dots = onboarding ? `<div class="onb-steps">${[0, 1, 2].map((i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>` : '';
      KZ.modal(dots + body, { onMount: bind, focus: step === 0 ? 'heading' : '', onClose: onboarding ? () => { askName = false; } : undefined });
    }
    function collect(m) {
      const n = KZ.$('[name=name]', m); if (n) draft.name = n.value.trim();
      const b = KZ.$('[name=birth]', m); if (b) draft.birth = b.value;
      const s = KZ.$('[name=sunset]', m); if (s) draft.afterSunset = s.checked;
    }
    function finish() {
      const birthChanged = draft.birth !== S.profile.birth || draft.afterSunset !== S.profile.afterSunset || draft.gender !== S.profile.gender;
      Object.assign(S.profile, draft);
      S.onboarded = true;
      delete S.drafts.profile;
      if (birthChanged && !draft.birth) S.bm = null;
      KZ.save();
      KZ.closeModal();
      KZ.updateChrome();
      if (onboarding) KZ.award('profile', 15, 'יצאת לדרך!');
      else KZ.checkBadges();
      if (birthChanged && draft.birth && draft.gender) KZ.computeMitzvah().then(() => KZ.refresh());
      KZ.refresh();
    }
    function bind(m) {
      m.addEventListener('input', () => keep(m));
      KZ.$$('[data-g]', m).forEach((b) => b.addEventListener('click', () => { draft.gender = b.dataset.g; keep(m); KZ.$$('[data-g]', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
      KZ.$$('[data-av]', m).forEach((b) => b.addEventListener('click', () => { draft.avatar = b.dataset.av; keep(m); KZ.$$('[data-av]', m).forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
      const restore = KZ.$('[data-restore]', m);
      if (restore) restore.addEventListener('change', () => KZ.loadBackup(restore.files[0], () => KZ.openProfile(true)));
      const next = KZ.$('[data-next]', m);
      next.addEventListener('click', () => {
        collect(m);
        if (step === 1 && !draft.name) { const n = KZ.$('[name=name]', m); n.focus(); n.style.borderColor = 'var(--pom)'; return; }
        if (!onboarding || step === 2) return finish();
        step++; draw();
      });
      const skip = KZ.$('[data-skip]', m);
      if (skip) skip.addEventListener('click', () => { draft.birth = ''; finish(); });
      KZ.$$('input', m).forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && inp.type !== 'checkbox') { e.preventDefault(); next.click(); } }));
    }
    draw();
  };

  // חלון ההיכרות נפתח למי שעוד לא נרשם.ה: בכניסה לאתר, ובכל מעבר מאזור ההורים לאתר של הילדים –
  // הורה פותח.ת את הקישור, ואז הטלפון עובר לילד.ה. סגרו ב־✕? לא שואלים שוב בכל עמוד,
  // אבל "הצעד הבא שלך" בדף הבית ממשיך להציע (views/home.js).
  // באזור ההורים ובהוראות ההוספה לטלפון לא שואלים: שם נמצאים ההורים
  let askName = true, askTimer = 0;
  const forParents = (hash) => /^#\/(parents|me\/phone)(\/|$)/.test(hash);
  // hash – הכתובת שביקשו, מלפני הניתוב (#/me/phone מתקצרת ל־#/me ברגע שהעמוד נפתח)
  function welcome(hash) {
    clearTimeout(askTimer);
    if (S.onboarded) return;
    if (forParents(hash)) { askName = true; return; }
    if (askName) askTimer = setTimeout(() => KZ.openProfile(true), 350);
  }
  KZ.actions['start-profile'] = () => KZ.openProfile(true, 1);

  // העברת התקדמות מהכתובת הישנה (Netlify): דף המעבר שם שולח אותה אחרי ה-#
  // מוחקים אותה מיד משורת הכתובת, כדי שלא תישאר בהיסטוריה
  // כל כניסה מהכתובת הישנה מביאה איתה את ההתקדמות שנשארה שם. מטפלים בה פעם אחת בכל מכשיר, וזוכרים את זה:
  // אחרת השאלה חוזרת בכל כניסה, ולחיצה לא נכונה מחליפה התקדמות חדשה בישנה
  const MOVED_KEY = 'kz-mitzvah-v1-moved';
  const wasMoved = () => { try { return !!localStorage.getItem(MOVED_KEY); } catch (e) { return false; } };
  const setMoved = () => { try { localStorage.setItem(MOVED_KEY, KZ.todayISO()); } catch (e) { /* פרטי/חסום */ } };
  // האם כל מה שהיה באתר הישן כבר נמצא כאן
  function allHere(old) {
    const ids = (list) => new Set((list || []).map((x) => x.id));
    const inList = (a, b) => { const have = ids(b); return (a || []).every((x) => have.has(x.id)); };
    return Object.keys(old.awards).every((k) => k in S.awards) && inList(old.journal, S.journal) && inList(old.album, S.album)
      && !((old.capsule || {}).text && !(S.capsule || {}).text);
  }
  function migrateFromOldSite() {
    const h = location.hash;
    if (h.indexOf('#/migrate/') !== 0) return false;
    let data = null;
    try { data = JSON.parse(decodeURIComponent(h.slice('#/migrate/'.length))); } catch (e) { data = null; }
    history.replaceState(null, '', location.pathname + location.search + '#/');
    if (!data || typeof data !== 'object' || !data.awards) return false;
    const oldSeeds = Object.values(data.awards).reduce((s, a) => s + ((a && a.pts) || 0), 0);
    const apply = () => { KZ.importState(data); KZ.updateChrome(); KZ.route(); KZ.toast(`ההתקדמות שלך הועברה מהאתר הישן ✓ (${oldSeeds} גרעינים)`); };
    if (wasMoved()) return false;
    if (!S.onboarded && KZ.seeds() === 0) { apply(); setMoved(); return true; }
    if (allHere(data)) { setMoved(); return false; }
    // יש התקדמות גם כאן – שואלים מה לשמור (אחרי שהעמוד הראשון נטען, כי הניתוב סוגר חלונות)
    setTimeout(() => KZ.modal(`<h2>נמצאה התקדמות מהאתר הישן</h2>
      <p>באתר הישן: <b>${oldSeeds}</b> גרעינים. כאן: <b>${KZ.seeds()}</b> גרעינים. איזו התקדמות לשמור?</p>
      <div class="btn-row"><button class="btn" data-keep="old">מהאתר הישן (${oldSeeds})</button><button class="btn btn--ghost" data-keep="new">מה שיש כאן (${KZ.seeds()})</button></div>`, {
      onMount(m) {
        KZ.$('[data-keep="old"]', m).addEventListener('click', () => { KZ.closeModal(); apply(); });
        KZ.$('[data-keep="new"]', m).addEventListener('click', () => KZ.closeModal());
      },
      onClose: setMoved, // גם סגירה ב־✕ היא תשובה: נשארים עם מה שיש כאן
    }), 400);
    return true;
  }

  // כתובת שלא קיימת בתוך האתר. (כתובת שגויה מחוץ ל־# מגיעה ל־404.html)
  KZ.views.missing = {
    title: 'העמוד לא נמצא',
    render: () => `<header class="page-head"><h1>העמוד הזה לא נמצא</h1><p>אולי הקישור נחתך בדרך.</p></header>
      <a class="btn" href="#/">לדף הבית ←</a>`,
  };

  function boot() {
    // "דילוג לתוכן" עובר לתוכן של העמוד הפתוח. בלי זה ה־# שלו נקרא ככתובת של עמוד
    KZ.$('.skip-link').addEventListener('click', (e) => { e.preventDefault(); KZ.$('#main').focus(); });
    KZ.$$('[data-date]').forEach((el) => { el.textContent = KZ.recordDate(el.dataset.date); });
    KZ.renderNav();
    KZ.updateChrome();
    const migrated = migrateFromOldSite();
    window.addEventListener('hashchange', () => { const hash = location.hash; KZ.route(); welcome(hash); });
    const hash = location.hash;
    KZ.route();
    if (migrated) return;
    if (S.onboarded || forParents(hash)) KZ.checkBadges();
    welcome(hash);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.KZ);
