/* =========================================================
   me.js – האזור האישי: פרופיל, תגים, יומן, אלבום הקהילה,
   קפסולת זמן וגיבוי
   ========================================================= */
(function (KZ) {
  'use strict';
  const { esc, icon, S } = KZ;
  const PROMPTS = ['מה הפתיע אותי השבוע?', 'על מה אני מודה היום?', 'משהו שאני גאה בו:', 'מישהו שעשה לי טוב השבוע:', 'שאלה שמעסיקה אותי:', 'מה הייתי רוצה לשאול את עצמי בעוד שנה?', 'רגע בבית הכנסת שנגע בי:'];
  // מדבקות: זווית וצבע קבועים לכל תג
  const STICKER_ROT = [-8, 5, -3, 9, -6, 3, 7, -10];
  const STICKER_BG = ['var(--marker)', '#FFC7D3', '#BDE7FA', '#C5F2E1', '#E3D6FA'];
  const COLORS = ['var(--teal)', 'var(--pom)', 'var(--tch)', 'var(--honey-deep)', 'var(--plum)'];

  function statsHTML() {
    const n = KZ.seeds(), lv = KZ.levelFor(n);
    const ci = Object.values(S.checkins).reduce((s, a) => s + a.length, 0);
    return `<div class="stat-row">
      <div class="stat"><b>${n}</b><span>גרעינים</span></div>
      <div class="stat"><b>${lv.icon}</b><span>${esc(lv.name)}</span></div>
      <div class="stat"><b>${KZ.quests.filter((q) => S.quests[q.id]).length}</b><span>אתגרים</span></div>
      <div class="stat"><b>${ci}</b><span>תחנות במסע</span></div>
    </div>`;
  }

  function capsuleHTML() {
    const C = S.capsule;
    const defaultOpen = (S.bm && S.bm.date) || '';
    if (C.sealedAt) {
      const open = C.openOn && KZ.todayISO() >= C.openOn;
      if (open) return `<div class="capsule kbox"><h3>💌 המכתב שכתבת לעצמך</h3><p class="small muted">נחתם ב־${KZ.recordDate(new Date(C.sealedAt))}</p><p style="white-space:pre-wrap;font-size:1.05rem">${esc(C.text)}</p></div>`;
      const days = C.openOn ? KZ.daysBetween(new Date(), KZ.parseISO(C.openOn)) : null;
      return `<div class="capsule kbox capsule--sealed"><div class="lock">🔒</div><h3>המכתב חתום</h3>
        <p class="muted">${C.openOn ? `ייפתח ב${KZ.fullDate(C.openOn)} – ${days === 1 ? 'מחר!' : `עוד ${KZ.daysHe(days)}.`}` : 'נחתם.'} אין הצצות 😉</p></div>`;
    }
    return `<form class="capsule kbox" id="capsuleForm"><h3>⏳ קפסולת זמן</h3>
      <p class="small muted">כתבו מכתב לעצמכם. אחרי החתימה הוא יינעל – ויפתח רק ביום שתבחרו (כדאי: יום הבר.בת מצווה).</p>
      <label class="field"><span>המכתב</span><textarea class="textarea" name="text" required style="min-height:160px" placeholder="היי אני מהעתיד... עכשיו אני בן.בת 12, ומה שהכי מעסיק אותי זה...">${esc(C.text || '')}</textarea></label>
      <label class="field"><span>מתי לפתוח?</span><input class="input" type="date" name="openOn" required value="${esc(C.openOn || defaultOpen)}" min="${KZ.todayISO()}" style="max-width:220px"></label>
      <button class="btn btn--tch" type="submit">${icon('lock')} חתימה ונעילה</button></form>`;
  }

  // תזכורת גיבוי: באייפון, דפדפן שלא נכנסים אליו כשבוע עלול למחוק את ההתקדמות
  const MONTH = 30 * 24 * 3600 * 1000;
  const backupDue = () => (S.lastBackup ? Date.now() - S.lastBackup >= MONTH : KZ.seeds() >= 30);
  function backupNote() {
    const last = S.lastBackup;
    if (last && Date.now() - last < MONTH) return `<p class="small" style="margin:0 0 10px">✓ הגיבוי האחרון: ${KZ.recordDate(new Date(last))}</p>`;
    if (KZ.seeds() < 30) return '';
    return `<p class="note" role="status" style="margin:0 0 10px">⏰ ${last ? `עבר חודש מהגיבוי האחרון (${KZ.recordDate(new Date(last))}).` : `עוד לא ${KZ.g('שמרת', 'שמרת', 'שמרתם')} גיבוי.`} כדאי לשמור קובץ גיבוי עכשיו.</p>`;
  }
  const FOLDS = ['badges', 'capsule', 'album', 'journal', 'backup', 'phone'];
  // טעינת קובץ גיבוי: מהאזור האישי, וגם מהמסך הראשון של האפליקציה בטלפון
  // הטעינה מחליפה הכול, ולכן שואלים קודם אם כבר יש כאן משהו. onBack – לאן חוזרים אם לא טענו
  KZ.loadBackup = (file, onBack) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      let data = null;
      try { data = JSON.parse(r.result); } catch (e) { data = null; }
      if (!data || typeof data !== 'object' || !data.awards) {
        KZ.modal(`<h2>זה לא קובץ גיבוי של האתר</h2><p>קובץ הגיבוי נמצא בדרך כלל בתיקיית ההורדות, והשם שלו מתחיל ב"המסע-שלי".</p>
          <div class="btn-row"><button class="btn" data-act="close-modal">הבנתי</button></div>`, { onClose: onBack });
        return;
      }
      const load = () => { KZ.importState(data); KZ.closeModal(); KZ.updateChrome(); KZ.toast('הגיבוי נטען ✓'); KZ.refresh(); };
      if (!KZ.hasProgress()) { load(); return; }
      const inFile = Object.values(data.awards).reduce((s, a) => s + ((a && a.pts) || 0), 0);
      let loaded = false;
      KZ.modal(`<h2>לטעון את הגיבוי?</h2><p>הוא יחליף את כל מה שכתוב עכשיו במכשיר הזה, ואי אפשר לבטל.</p>
        <p class="small muted">בקובץ: ${inFile} גרעינים. במכשיר הזה: ${KZ.seeds()} גרעינים.</p>
        <div class="btn-row"><button class="btn" data-yes style="background:var(--pom-deep)">כן, להחליף</button><button class="btn btn--ghost" data-act="close-modal">ביטול</button></div>`, {
        onMount(m) { KZ.$('[data-yes]', m).addEventListener('click', () => { loaded = true; load(); }); },
        onClose: () => { if (!loaded && onBack) onBack(); },
      });
    };
    r.readAsText(file);
  };
  function capsuleFold() {
    let html = capsuleHTML();
    const h = html.match(/<h3>(.*?)<\/h3>/);
    let title = h ? h[1] : '';
    if (h) html = html.replace(h[0], '');
    const lock = '<div class="lock">🔒</div>';
    if (html.includes(lock)) { html = html.replace(lock, ''); title = '🔒 ' + title; }
    return { title, html };
  }

  KZ.views.me = {
    title: 'האזור האישי',
    tab: 'me',
    render(params = []) {
      if (FOLDS.includes(params[0])) KZ.setFoldOpen('me', params[0]);
      const fo = { def: 'journal' };
      const cap = capsuleFold();
      const p = S.profile;
      // יש טיוטה? נשארים עם השאלה שעליה התחילו לענות, גם אם בינתיים התחלף השבוע
      const prompt = (S.drafts.journal && S.drafts.journal.prompt) || PROMPTS[KZ.isoWeek() % PROMPTS.length];
      const badgesGot = KZ.badges.filter((b) => S.badges[b.id]).length;
      return `
        <header class="page-head"><span class="overline">רק שלך · נשמר במכשיר הזה</span><h1>האזור האישי</h1></header>
        <section class="card profile-card">
          <div class="avatar">${p.avatar || '🦉'}</div>
          <div style="flex:1;min-width:180px">
            <h2 style="margin:0">${esc(p.name || 'בלי שם עדיין')}</h2>
            <div class="muted small">${p.gender ? (p.gender === 'f' ? 'בת' : 'בן') : ''}${S.bm ? ` · ה${esc(S.bm.kind)}: ${esc(S.bm.parashaHe || KZ.fullDate(S.bm.date))}` : ''}</div>
          </div>
          <button class="btn btn--ghost btn--sm" data-act="edit-profile">${icon('pen')} עריכה</button>
        </section>
        <section class="section">${statsHTML()}</section>

        <div class="folds">
        ${KZ.fold('me', 'badges', 'התגים שלי', `<div class="badges">${KZ.badges.map((b, i) => `<button class="badge ${S.badges[b.id] ? '' : 'badge--locked'}" data-act="badge-info" data-id="${b.id}"><div class="badge__icon" style="--r:${STICKER_ROT[i % STICKER_ROT.length]}deg;--sb:${STICKER_BG[i % STICKER_BG.length]}">${S.badges[b.id] ? b.icon : '🔒'}</div><b>${esc(b.name)}</b></button>`).join('')}</div>`, { ...fo, status: `${badgesGot}/${KZ.badges.length}` })}

        ${KZ.fold('me', 'capsule', cap.title, cap.html, fo)}

        ${KZ.fold('me', 'album', 'אלבום הקהילה', `<p class="album-add"><button class="btn btn--sm btn--soft" data-act="album-add">+ דמות</button></p>
          <p class="muted small">האנשים שפגשתם במסע: דמויות מהקהילה מהמפגשים, מראיונות ומבית הכנסת.</p>
          ${S.album.length ? `<div class="album">${S.album.map((a, i) => `<div class="album-card"><div class="ph" style="background:${COLORS[i % COLORS.length]}">${esc((a.name || '?').trim().charAt(0))}</div><b>${esc(a.name)}</b><small>${esc(a.role || '')}</small>${a.learned ? `<p>"${esc(a.learned)}"</p>` : ''}<small class="faint" style="margin-top:6px">${esc(a.activity || '')}</small></div>`).join('')}</div>`
            : `<div class="album-empty">🖼️ האלבום עוד ריק. בכל מפגש פוגשים דמות מהקהילה – אחרי המפגש, הוסיפו אותה בצ׳ק־אין.</div>`}`, fo)}

        ${KZ.fold('me', 'journal', 'יומן המסע', `<form class="card card--flat" id="journalForm" style="margin-bottom:14px">
            <label class="field"><span>${esc(prompt)}</span><textarea class="textarea" name="text" required maxlength="2000"></textarea></label>
            <button class="btn btn--sm" type="submit">${icon('pen')} הוספה ליומן</button>
          </form>
          ${S.journal.length ? S.journal.map((j, i) => `<div class="journal-entry"><div class="when">${KZ.recordDate(new Date(j.at))}</div><h4>${esc(j.title)}</h4><p>${esc(j.text)}</p><div class="journal-entry__tools"><button type="button" class="link-btn small" data-act="journal-edit" data-i="${i}">${icon('pen')} עריכה</button><button type="button" class="link-btn small" data-act="journal-delete" data-i="${i}">מחיקה</button></div></div>`).join('') : '<p class="muted">כאן יופיעו כל המחשבות שכתבתם באתגרים ובתחנות.</p>'}`, { ...fo, status: `${S.journal.length} רשומות` })}

        ${KZ.fold('me', 'backup', `${icon('download')} גיבוי ושחזור`, `<div class="card card--flat">
          <p class="small muted">כל ההתקדמות נשמרת רק בדפדפן הזה. כדאי לשמור קובץ גיבוי פעם בחודש – ואפשר לטעון אותו במכשיר אחר.</p>
          ${backupNote()}
          <div class="btn-row">
            <button class="btn btn--sm btn--ghost" data-act="export">${icon('download')} שמירת קובץ גיבוי</button>
            <label class="btn btn--sm btn--ghost" style="cursor:pointer">${icon('upload')} טעינת גיבוי<input type="file" accept="application/json,.json" id="importFile" hidden></label>
            <button class="btn btn--sm btn--ghost" data-act="reset" style="color:var(--pom-deep)">${icon('refresh')} התחלה מחדש</button>
          </div>
        </div>`, { ...fo, status: backupDue() ? '⏰ כדאי לגבות' : '' })}

        ${KZ.installFold('me', fo)}
        </div>`;
    },
    mount(root, params) {
      if (FOLDS.includes(params[0])) {
        // הפרק נפתח פעם אחת; הכתובת חוזרת ל־#/me כדי שרענון (למשל אחרי כתיבה ביומן) לא יפתח אותו שוב
        history.replaceState(null, '', location.pathname + location.search + '#/me');
        setTimeout(() => { const el = KZ.$('#fold-me-' + params[0], root); if (el) el.parentElement.scrollIntoView({ behavior: 'smooth' }); }, 50);
      }
      const cf = KZ.$('#capsuleForm', root);
      if (cf) KZ.bindDraft(cf, 'capsule');
      if (cf) cf.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = cf.text.value.trim(); if (!text) return;
        KZ.modal(`<h2>לחתום את המכתב?</h2><p>אחרי החתימה אי אפשר יהיה לקרוא או לשנות אותו עד ${KZ.fullDate(cf.openOn.value)}.</p>
          <div class="btn-row"><button class="btn btn--tch" data-seal>${icon('lock')} כן, לחתום</button><button class="btn btn--ghost" data-act="close-modal">עוד רגע</button></div>`, {
          onMount(m) {
            KZ.$('[data-seal]', m).addEventListener('click', () => {
              Object.assign(S.capsule, { text, openOn: cf.openOn.value, sealedAt: Date.now() });
              KZ.clearDraft('capsule');
              KZ.save(); KZ.closeModal();
              KZ.completeQuest('id-capsule');
              KZ.refresh();
            });
          },
        });
      });
      const jf = KZ.$('#journalForm', root);
      KZ.bindDraft(jf, 'journal', { prompt: KZ.$('span', jf).textContent });
      jf.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = jf.text.value.trim(); if (!text) return;
        KZ.addJournal(KZ.$('span', jf).textContent, text, 'free');
        KZ.clearDraft('journal');
        KZ.award('journal:' + KZ.todayISO(), 5, 'כתיבה ביומן');
        KZ.checkBadges();
        KZ.refresh();
      });
      const imp = KZ.$('#importFile', root);
      imp.addEventListener('change', () => { KZ.loadBackup(imp.files[0]); imp.value = ''; });
    },
  };

  KZ.actions['badge-info'] = (el) => {
    const b = KZ.badges.find((x) => x.id === el.dataset.id); if (!b) return;
    const got = S.badges[b.id];
    KZ.modal(`<div class="celebrate"><div class="celebrate__icon" style="${got ? '' : 'filter:grayscale(1);opacity:.5'}">${got ? b.icon : '🔒'}</div>
      <h2>${esc(b.name)}</h2><p>${esc(b.desc)}</p>
      <p class="muted small">${got ? `✓ נפתח ב־${KZ.recordDate(new Date(got))}` : `איך משיגים: ${esc(b.hint)}`}</p></div>`);
  };

  KZ.actions['album-add'] = () => {
    KZ.modal(`<h2>דמות חדשה באלבום</h2>
      <form id="albumForm">
        <label class="field"><span>שם</span><input class="input" name="name" required maxlength="60"></label>
        <label class="field"><span>מי זה.זו? (תפקיד, קשר לקהילה)</span><input class="input" name="role" maxlength="80"></label>
        <label class="field"><span>משהו שלמדתי ממנו.ה</span><textarea class="textarea" name="learned" maxlength="400" style="min-height:80px"></textarea></label>
        <label class="field"><span>איפה נפגשנו?</span><input class="input" name="activity" maxlength="80" placeholder="בבית הכנסת, בקידוש, בטיול..."></label>
        <button class="btn btn--block" type="submit">הוספה לאלבום</button>
      </form>`, {
      onMount(m) {
        const f = KZ.$('#albumForm', m);
        KZ.bindDraft(f, 'album');
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const id = KZ.uid();
          S.album.unshift({ id, at: Date.now(), name: f.name.value.trim(), role: f.role.value.trim(), learned: f.learned.value.trim(), activity: f.activity.value.trim() });
          KZ.clearDraft('album');
          KZ.save(); KZ.closeModal();
          const manual = Object.keys(S.awards).filter((k) => k.startsWith('album:manual:')).length;
          if (manual < 12) KZ.award('album:manual:' + id, 10, 'דמות חדשה באלבום');
          else KZ.checkBadges();
          KZ.refresh();
        });
      },
    });
  };

  KZ.actions.export = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `המסע-שלי-${(S.profile.name || 'גיבוי').replace(/\s+/g, '-')}-${KZ.todayISO()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    S.lastBackup = Date.now(); KZ.save(); KZ.refresh();
  };

  // עריכה ומחיקה של רשומה ביומן
  KZ.actions['journal-edit'] = (el) => {
    const j = S.journal[+el.dataset.i]; if (!j) return;
    KZ.modal(`<h2>עריכת רשומה</h2><p class="small muted">${esc(j.title)}</p>
      <form id="jEdit"><textarea class="textarea" name="text" required maxlength="2000">${esc(j.text)}</textarea>
      <div class="btn-row" style="margin-top:10px"><button class="btn" type="submit">${icon('check')} שמירה</button><button class="btn btn--ghost" type="button" data-act="close-modal">ביטול</button></div></form>`, {
      onMount(m) {
        const key = 'edit:' + j.id; // ביטול = מוותרים על השינוי. סגירה אחרת = הטיוטה מחכה
        KZ.bindDraft(KZ.$('#jEdit', m), key);
        KZ.$('.btn--ghost', m).addEventListener('click', () => KZ.clearDraft(key));
        KZ.$('#jEdit', m).addEventListener('submit', (e) => {
          e.preventDefault();
          const text = e.target.text.value.trim(); if (!text) return;
          j.text = text; KZ.clearDraft(key); KZ.save(); KZ.closeModal(); KZ.refresh(); KZ.toast('הרשומה עודכנה ✓');
        });
      },
    });
  };
  KZ.actions['journal-delete'] = (el) => {
    const i = +el.dataset.i; const j = S.journal[i]; if (!j) return;
    KZ.modal(`<h2>למחוק את הרשומה?</h2><p>"${esc(j.text.length > 80 ? j.text.slice(0, 80) + '…' : j.text)}"</p><p class="small muted">אי אפשר לבטל את המחיקה (אלא אם יש לכם קובץ גיבוי).</p>
      <div class="btn-row"><button class="btn" data-yes style="background:var(--pom-deep)">כן, למחוק</button><button class="btn btn--ghost" data-act="close-modal">ביטול</button></div>`, {
      onMount(m) { KZ.$('[data-yes]', m).addEventListener('click', () => { S.journal.splice(i, 1); KZ.clearDraft('edit:' + j.id); KZ.save(); KZ.closeModal(); KZ.refresh(); }); },
    });
  };
  KZ.actions.reset = () => {
    KZ.modal(`<h2>להתחיל מחדש?</h2><p>כל הגרעינים, התגים, היומן והאלבום יימחקו מהמכשיר הזה. אם יש לכם קובץ גיבוי – אפשר יהיה לטעון אותו שוב.</p>
      <div class="btn-row"><button class="btn" data-yes style="background:var(--pom-deep)">כן, למחוק הכול</button><button class="btn btn--ghost" data-act="close-modal">ביטול</button></div>`, {
      onMount(m) { KZ.$('[data-yes]', m).addEventListener('click', () => { KZ.resetAll(); KZ.closeModal(); KZ.updateChrome(); KZ.go('#/'); KZ.openProfile(true); }); },
    });
  };
  KZ.actions['edit-profile'] = () => KZ.openProfile(false);
})(window.KZ);
