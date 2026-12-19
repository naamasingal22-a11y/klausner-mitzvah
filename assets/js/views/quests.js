/* =========================================================
   quests.js – אתגרים לפי ארבעת הצירים + אתגר השבוע
   ========================================================= */
(function (KZ) {
  'use strict';
  const { esc, icon, S } = KZ;
  const COLORS = { identity: 'var(--honey)', social: 'var(--teal)', community: 'var(--pom)', knowledge: 'var(--tch)' };

  KZ.weeklyQuest = function () {
    const wk = KZ.isoWeek();
    if (!S.weekly || S.weekly.week !== wk || !KZ.quests.some((q) => q.id === S.weekly.id)) {
      const pool = KZ.quests.filter((q) => !S.quests[q.id] && !q.auto);
      const src = pool.length ? pool : KZ.quests.filter((q) => !q.auto);
      S.weekly = { week: wk, id: src[(wk * 7) % src.length].id };
      KZ.save();
    }
    return KZ.quests.find((q) => q.id === S.weekly.id);
  };

  const countOf = (q) => (S.quests[q.id] ? S.quests[q.id].count || 1 : 0);
  // מה שכותבים אחרי כל שלב – נשמר תוך כדי כתיבה, עד "סיימתי!" (S.qsteps[אתגר][שדה])
  const fieldsOf = (s) => s.fields || (s.field ? [s.field] : []);
  const hasDraft = (q) => Object.values(S.qsteps[q.id] || {}).some((v) => String(v).trim());

  // שורת המצב בכרטיס. מתעדכנת גם כשסוגרים את החלון אחרי שהתחילו לכתוב
  function statusOf(q, weekly) {
    const n = countOf(q), max = q.repeat || 1;
    return [weekly ? '⭐ אתגר השבוע' : '', max > 1 ? `${n}/${max} פעמים` : n ? 'בוצע ✓' : '', n < max && hasDraft(q) ? 'התחלת ✍️' : ''].filter(Boolean).join(' · ');
  }
  function questCard(q, weeklyId) {
    const done = countOf(q) > 0;
    return `<button class="card quest ${done ? 'quest--done' : ''} ${q.id === weeklyId ? 'quest--weekly' : ''}" data-act="open-quest" data-id="${q.id}">
      <span class="quest__bar" style="background:${COLORS[q.pillar]}"></span>
      <div class="quest__top">${KZ.pillarTag(q.pillar)}<span class="tag tag--seed">‎+${q.seeds}</span></div>
      <h3>${esc(q.title)}</h3>
      <p>${esc(q.desc)}</p>
      <div class="small faint" data-status>${statusOf(q, q.id === weeklyId)}</div>
    </button>`;
  }

  /* ---------- אתגר בשלבים: מקום לכתוב מיד אחרי כל שלב ---------- */
  function fieldHTML(f, i, val) {
    const id = `qf-${f.key}`;
    const attrs = `id="${id}" data-step-key="${esc(f.key)}" maxlength="${f.max || (f.short ? 120 : 1500)}"${f.required ? ' required' : ''}${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.label ? '' : ` aria-labelledby="qs-${i}"`}`;
    return `<div class="field qstep__field">
      ${f.label ? `<label class="qstep__label" for="${id}">${esc(f.label)}</label>` : ''}
      ${f.short ? `<input class="input" ${attrs} value="${esc(val)}">` : `<textarea class="textarea qstep__ta" ${attrs}>${esc(val)}</textarea>`}
      <small class="qstep__saved" aria-live="polite"></small></div>`;
  }
  // אחרי שהאתגר הושלם: מה שנכתב בכל שלב, במקום השדה
  const answerHTML = (s, f, val) => (val ? `<div class="qstep__answer">${f.label ? `<b>${esc(f.label)}</b>` : ''}<p>${esc(val)}</p></div>`
    : !s.text && f.label ? `<p class="qstep__text">${esc(f.label)}</p>` : '');

  function stepsHTML(q, vals, editable) {
    return `<ol class="qsteps" role="list">${q.steps.map((s, i) => `<li class="qstep">
      ${s.text ? `<p class="qstep__text" id="qs-${i}">${esc(s.text)}</p>` : ''}
      ${s.link ? KZ.aids([`<a href="${s.link.href}">${icon('book')} ${esc(s.link.label)}</a>`]) : ''}
      ${fieldsOf(s).map((f) => (editable ? fieldHTML(f, i, vals[f.key] || '') : answerHTML(s, f, vals[f.key]))).join('')}
    </li>`).join('')}</ol>`;
  }
  // ליומן: כל שאלה ומה שנכתב אחריה
  const stepsText = (q, vals) => q.steps.flatMap((s) => fieldsOf(s).map((f) => [f.label || s.text, vals[f.key]]))
    .filter(([, v]) => v).map(([l, v]) => `${l}\n${v}`).join('\n\n');
  // הכרטיס לאלבום – מתוך מה שנכתב בשלבים
  const albumCard = (v) => `<h4>🖼️ כרטיס לאלבום הקהילה</h4>${v.fname
    ? `<p style="margin:0"><b>${esc(v.fname)}</b>${v.frole ? ` · ${esc(v.frole)}` : ''}</p>${v.flearn ? `<p style="margin:4px 0 0">"${esc(v.flearn)}"</p>` : ''}`
    : '<p class="small" style="margin:0">ייכנס לאלבום אחרי שתכתבו את מי ראיינתם (בשלב 1).</p>'}`;

  // "הכול": כל ציר הוא פרק (שורה אחת: שם הציר ו"בוצעו.הכול"). פתוח הציר של אתגר השבוע, או מה שנפתח בפעם האחרונה.
  // אותם כרטיסים באותו סדר – רק מקופלים
  function pillarFolds(weekly) {
    const def = weekly ? weekly.pillar : Object.keys(KZ.pillars)[0];
    return `<div class="folds">${Object.entries(KZ.pillars).map(([id, p]) => {
      const qs = KZ.quests.filter((q) => q.pillar === id);
      const done = qs.filter((q) => S.quests[q.id]).length;
      return KZ.fold('quests', id, `${p.emoji} ${esc(p.name)}`, `<div class="grid-3">${qs.map((q) => questCard(q, weekly && weekly.id)).join('')}</div>`,
        { def, ctx: weekly ? weekly.id : '', status: `${done}/${qs.length}` });
    }).join('')}</div>`;
  }

  KZ.views.quests = {
    title: 'אתגרים',
    has: ([pillar]) => !pillar || Object.keys(KZ.pillars).includes(pillar),
    render([pillar]) {
      const weekly = KZ.weeklyQuest();
      const P = KZ.pillars[pillar];
      const list = KZ.quests.filter((q) => !P || q.pillar === pillar);
      const doneCount = KZ.quests.filter((q) => S.quests[q.id]).length;
      return `
        <header class="page-head">
          <span class="overline">${doneCount} מתוך ${KZ.quests.length} אתגרים</span>
          <h1>אתגרים</h1>
          <p>אתגרים קטנים לחיים האמיתיים – בבית, בקבוצה, בבית הכנסת ובשכונה. כל אתגר מוסיף גרעינים, ומה שכותבים נשמר ביומן שלכם (רק אצלכם).</p>
        </header>
        <div class="chips" role="toolbar" aria-label="סינון לפי ציר" style="margin-bottom:16px">
          <a class="chip ${!P ? 'active' : ''}" href="#/quests">הכול</a>
          ${Object.entries(KZ.pillars).map(([id, p]) => `<a class="chip ${pillar === id ? 'active' : ''}" href="#/quests/${id}">${p.emoji} ${p.name}</a>`).join('')}
        </div>
        ${P ? `<div class="pillar-head p-${pillar}"><span class="big">${P.emoji}</span><div><h2>${P.title}</h2><p style="margin:0">${esc(P.blurb)}</p></div></div>` : ''}
        ${P ? `<div class="grid-3">${list.map((q) => questCard(q, weekly && weekly.id)).join('')}</div>` : pillarFolds(weekly)}`;
    },
  };

  function openQuest(id) {
    const q = KZ.quests.find((x) => x.id === id); if (!q) return;
    const n = countOf(q), max = q.repeat || 1;
    const canDo = n < max && !q.auto;
    const isWeekly = KZ.weeklyQuest() && KZ.weeklyQuest().id === q.id;
    const prev = S.quests[q.id];
    const draft = S.qsteps[q.id] || {};
    // אחרי השלמה (בלי עוד פעמים): מה שנכתב בכל שלב מופיע אחרי השלב. השלמות מלפני השלבים – בפתק, כמו קודם
    const shownInSteps = q.steps && !canDo && prev && prev.steps;
    const html = `
      <div class="chips" style="gap:6px">${KZ.pillarTag(q.pillar)}<span class="tag tag--seed">‎+${q.seeds} גרעינים</span>${isWeekly ? '<span class="tag tag--need">⭐ אתגר השבוע: ‎+10 בונוס</span>' : ''}</div>
      <h2 style="margin-top:10px">${esc(q.title)}</h2>
      ${q.steps ? '' : `<p>${esc(q.desc)}</p>
      ${q.link ? KZ.aids([`<a href="${q.link.href}">${icon('book')} ${esc(q.link.label)}</a>`]) : ''}`}
      ${prev ? `<div class="note" style="margin-bottom:12px">✓ ${max > 1 ? `ביצעת ${n} מתוך ${max} פעמים` : 'ביצעת את האתגר'} · ${KZ.recordDate(new Date(prev.at))}${prev.note && !shownInSteps ? `<br><span style="white-space:pre-line">"${esc(prev.note)}"</span>` : ''}</div>` : ''}
      ${q.auto ? `<p class="note">${esc(q.autoNote || 'האתגר הזה יסומן אוטומטית כשתחתמו את המכתב בקפסולת הזמן.')}</p>` : ''}
      ${q.steps && !canDo ? stepsHTML(q, (prev && prev.steps) || {}, false) : ''}
      ${canDo ? `<form id="questForm">
        ${q.steps ? `<p class="small muted qsteps__hint">✍️ מה שכותבים אחרי כל שלב נשמר מיד, רק במכשיר הזה. אפשר לסגור ולחזור אחר כך.</p>
          ${stepsHTML(q, draft, true)}
          ${q.album ? `<div class="figure-box" id="qAlbum">${albumCard(draft)}</div>` : ''}`
        : q.prompt ? `<div class="field"><label class="qstep__label" for="qf-note">${esc(q.prompt)}</label><textarea class="textarea" id="qf-note" name="note" data-step-key="note" maxlength="1500" placeholder="כמה מילים מספיקות – זה נשמר ביומן שלך">${esc(draft.note || '')}</textarea><small class="qstep__saved" aria-live="polite"></small></div>` : ''}
        <button class="btn btn--block" type="submit">${icon('check')} ${KZ.g('סיימתי', 'סיימתי', 'סיימנו')}! · ‎+${q.seeds}${isWeekly && !S.awards['weekly:' + KZ.isoWeek()] ? ' ‎+10' : ''}</button>
      </form>` : ''}`;
    KZ.modal(html, {
      onClose() { KZ.$$(`.quest[data-id="${q.id}"] [data-status]`).forEach((e) => { e.textContent = statusOf(q, isWeekly); }); },
      focus: 'heading', // שהמקלדת בטלפון לא תעלה לפני שקוראים את השלבים
      onMount(m) {
        const f = KZ.$('#questForm', m); if (!f) return;
        // נשמר תוך כדי כתיבה
        f.addEventListener('input', (e) => {
          const el = e.target.closest('[data-step-key]'); if (!el) return;
          (S.qsteps[q.id] = S.qsteps[q.id] || {})[el.dataset.stepKey] = el.value;
          KZ.save();
          const st = el.parentElement.querySelector('.qstep__saved'); if (st && !st.textContent) st.textContent = 'נשמר ✓';
          const card = KZ.$('#qAlbum', m); if (card) card.innerHTML = albumCard(Object.fromEntries(Object.entries(S.qsteps[q.id]).map(([k, v]) => [k, String(v).trim()])));
        });
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const vals = {};
          KZ.$$('[data-step-key]', f).forEach((el) => { const v = el.value.trim(); if (v) vals[el.dataset.stepKey] = v; });
          let note = vals.note || '';
          let journal = note && q.prompt ? q.prompt + '\n' + note : note;
          if (q.steps) note = journal = stepsText(q, vals);
          if (q.album && vals.fname) {
            S.album.unshift({ id: KZ.uid(), at: Date.now(), name: vals.fname, role: vals.frole || '', learned: vals.flearn || '', activity: q.title });
            note = `ראיינתי את ${vals.fname}${vals.flearn ? ': ' + vals.flearn : ''}`;
          }
          const count = n + 1;
          S.quests[q.id] = q.steps ? { at: Date.now(), note, count, steps: vals } : { at: Date.now(), note, count };
          delete S.qsteps[q.id];
          if (journal) KZ.addJournal(q.title, journal, 'quest');
          KZ.save();
          KZ.closeModal();
          KZ.award(`quest:${q.id}:${count}`, q.seeds, q.title);
          if (isWeekly) KZ.award('weekly:' + KZ.isoWeek(), 10, 'בונוס אתגר השבוע');
          KZ.refresh();
        });
      },
    });
  }
  KZ.openQuest = openQuest;
  KZ.actions['open-quest'] = (el) => openQuest(el.dataset.id);

  // השלמה אוטומטית של אתגר (למשל קפסולת הזמן)
  KZ.completeQuest = function (id, note) {
    const q = KZ.quests.find((x) => x.id === id); if (!q || S.quests[id]) return;
    S.quests[id] = { at: Date.now(), note: note || '', count: 1 };
    KZ.save();
    KZ.award(`quest:${id}:1`, q.seeds, q.title);
  };
})(window.KZ);
