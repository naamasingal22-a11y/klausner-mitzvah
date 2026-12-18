/* =========================================================
   sw.js – האתר נפתח גם בלי אינטרנט (כולל האפליקציה במסך הבית)

   הכלל: קודם הרשת, ורק אם אין חיבור – העותק השמור.
   לכן כל מה שמפרסמים מופיע מיד, ואין מספר גרסה שצריך לעדכן.
   רשימת הקבצים נקראת מתוך index.html וקובצי ה־CSS, ולכן גם קובץ חדש נשמר לבד.
   ההתקדמות של הילדים לא כאן: היא ב־localStorage, והקובץ הזה לא נוגע בה.
   ========================================================= */
'use strict';
const NAME = 'kz-mitzvah';
const SKIP = ['my-world/'];            // לעולם האישי יש sw.js משלו

const SHELL = NAME + ':shell';         // קובצי האתר
const DATA = NAME + ':data';           // טקסטים מספריא ותאריכים מ־Hebcal שכבר נפתחו
const FONTS = NAME + ':fonts';
const ROOT = new URL('./', self.location).href;
const DATA_HOSTS = ['www.sefaria.org', 'www.hebcal.com'];
const DATA_MAX = 80;

/* ---------- התקנה: שומרים את כל קובצי האתר ---------- */
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(saveShell()); });

async function saveShell() {
  const shell = await caches.open(SHELL);
  const take = async (url) => {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(url + ' ' + r.status);
    await shell.put(url, r.clone());
    return r.text();
  };
  const html = await take(ROOT);
  const links = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  const own = [...new Set(links.map((l) => new URL(l, ROOT).href))].filter((u) => u.startsWith(ROOT) && u !== ROOT);
  await Promise.all(own.map(async (u) => {
    const text = await take(u);
    if (!/\.css$/.test(u)) return;
    const imgs = [...text.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]).filter((p) => /^[\w./-]+\.(svg|png|jpe?g|webp|woff2?)$/.test(p));
    await Promise.allSettled([...new Set(imgs)].map((p) => take(new URL(p, u).href)));
  }));
  // הגופנים: רק עברית ולטינית. אם זה לא מצליח – האתר עדיין נפתח, בגופן של המכשיר
  await Promise.allSettled(links.filter((l) => l.startsWith('https://fonts.googleapis.com/css')).map(saveFonts));
}

async function saveFonts(url) {
  const fonts = await caches.open(FONTS);
  const r = await fetch(url);
  if (!r.ok) return;
  await fonts.put(url, r.clone());
  const blocks = (await r.text()).split('/* ').filter((b) => /^(hebrew|latin) \*\//.test(b));
  const files = new Set(blocks.flatMap((b) => [...b.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1])));
  await Promise.allSettled([...files].map(async (f) => { const x = await fetch(f); if (x.ok) await fonts.put(f, x); }));
}

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // מוחקים רק עותקים ישנים של האתר הזה (באותה כתובת יש עוד אתרים)
  const old = (await caches.keys()).filter((k) => k.startsWith(NAME + ':') && ![SHELL, DATA, FONTS].includes(k));
  await Promise.all(old.map((k) => caches.delete(k)));
  await self.clients.claim();
})()));

/* ---------- טעינה ---------- */
let offlineUntil = 0;                  // אין חיבור, או חיבור תקוע: כל קובצי העמוד מגיעים מאותו עותק שמור

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const path = url.origin + url.pathname;
  if (path.startsWith(ROOT)) {
    const rest = path.slice(ROOT.length);
    if (SKIP.some((s) => rest.startsWith(s))) return;
    if (req.mode === 'navigate') { if (rest === '' || rest === 'index.html') e.respondWith(page(e)); return; }
    e.respondWith(fresh(e, SHELL, 8000));
  } else if (DATA_HOSTS.includes(url.hostname)) {
    e.respondWith(fresh(e, DATA, 10000));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(saved(e, FONTS));
  }
});

const within = (promise, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('slow')), ms); promise.then((r) => { clearTimeout(t); ok(r); }, (x) => { clearTimeout(t); no(x); }); });
const find = async (name, url) => (await caches.open(name)).match(url, { ignoreVary: true });
const keep = (e, name, url, r) => e.waitUntil((async () => {
  try {
    const c = await caches.open(name);
    await c.put(url, r);
    if (name === DATA) { const keys = await c.keys(); await Promise.all(keys.slice(0, Math.max(0, keys.length - DATA_MAX)).map((k) => c.delete(k))); }
  } catch (x) { /* אין מקום – ממשיכים בלי לשמור */ }
})());

// העמוד עצמו
async function page(e) {
  const net = fetch(ROOT, { cache: 'no-cache' });
  net.catch(() => {});
  try {
    const r = await within(net, 4000);
    if (!r.ok) throw new Error('status ' + r.status);
    offlineUntil = 0;
    keep(e, SHELL, ROOT, r.clone());
    return r;
  } catch (x) {
    const c = await find(SHELL, ROOT);
    if (c) { offlineUntil = Date.now() + 15000; return c; }
    return net;
  }
}

// קודם הרשת, ואם אין – העותק השמור
async function fresh(e, name, ms) {
  const url = e.request.url;
  if (name === SHELL && Date.now() < offlineUntil) { const c = await find(name, url); if (c) return c; }
  const net = name === SHELL ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request);
  net.catch(() => {});
  try {
    const r = await within(net, ms);
    if (r.ok) { keep(e, name, url, r.clone()); return r; }
    return (await find(name, url)) || r;
  } catch (x) {
    return (await find(name, url)) || net;
  }
}

// גופנים: הכתובת שלהם קבועה, ולכן מספיק לשמור פעם אחת
async function saved(e, name) {
  const url = e.request.url;
  const c = await find(name, url);
  if (c) return c;
  const r = await fetch(url);
  if (r.ok) keep(e, name, url, r.clone());
  return r;
}
