/* The GutFeeling — website version of the Android app.
   Same data files (data/*.json) and the same scoring rules as the app's Java code.
   Everything is saved in this browser only (localStorage). */
{
'use strict';

// ------------------------------------------------------------ helpers
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY = 864e5;
const mem = {};
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} },
  keys(prefix) { const out = Object.keys(mem).filter(k => k.startsWith(prefix)); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(prefix) && !out.includes(k)) out.push(k); } } catch (e) {} return out; }
};
const ON_CLAUDE = !!window.claude;
const APK_URL = 'https://github.com/thegutfeeling-team/thegutfeeling-app/releases/latest';
const RESEARCH_URL = 'https://script.google.com/macros/s/AKfycbz0kqyHDsrcC3KfOHnAvDVWhIDnYcYx7W8W4Jc6LGGPv87_79078KRqw7TVX4JvobQJ/exec';

// ------------------------------------------------------------ icons
const IC = {
  home:'M3 11l9-8 9 8M5 10v10h14V10', leaf:'M5 19C5 10 11 5 20 5c0 9-5 14-14 14M5 19l7-7',
  brain:'M9.5 4A3 3 0 0 0 6.5 7 3 3 0 0 0 4.5 12a3 3 0 0 0 2 5 3 3 0 0 0 3 3V4zM14.5 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z',
  chart:'M4 20V11M10 20V5M16 20v-6M21 20H3', sliders:'M4 6h9M17 6h3M15 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4',
  camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7', search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-5-5',
  tag:'M3 12V4h8l10 10-8 8zM7.5 7.5h.01', barcode:'M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14',
  flask:'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3', clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  book:'M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14', pulse:'M3 12h4l3-7 4 14 3-7h4', edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  file:'M6 3h9l5 5v13H6zM14 3v6h6', refresh:'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7', user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', check:'M5 12l5 5L20 7', alert:'M12 3l10 18H2zM12 10v5M12 18h.01', x:'M6 6l12 12M18 6L6 18',
  chev:'M9 6l6 6-6 6', left:'M15 6l-6 6 6 6', ext:'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v6M12 7.5h.01',
  plate:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', gut:'M7 4c-3 1-3 5 0 6s9 0 9 4-5 4-7 3M15 4c3 0 5 2 4 5',
  keyboard:'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8', globe:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  arrow:'M5 12h14M13 6l6 6-6 6', download:'M12 4v11M7 10l5 5 5-5M5 20h14', dot:'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2', out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10'
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.dot}"/></svg>`;
const MARK = `<svg viewBox="192 170 640 640" width="28" height="28" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 -40)" stroke="#fff" stroke-width="50"><path d="M512 270 C470 240 410 250 400 295 C360 300 345 350 372 378 C350 410 375 455 420 452 C440 478 490 478 512 455 C534 478 584 478 604 452 C649 455 674 410 652 378 C679 350 664 300 624 295 C614 250 554 240 512 270 Z"/><path d="M512 280 V450 M455 302 C478 322 472 346 444 356 M420 398 C446 392 470 406 470 432 M569 302 C546 322 552 346 580 356 M604 398 C578 392 554 406 554 432"/></g><path d="M512 432 V560" stroke="var(--acc)" stroke-width="50"/><path d="M512 560 H604 A35 35 0 0 1 604 630 H420 A35 35 0 0 0 420 700 H604 A35 35 0 0 1 604 770 H500" stroke="#fff" stroke-width="50"/></svg>`;

// ------------------------------------------------------------ languages (same files and rules as L.java)
const LANGS = [['en', 'English'], ['es', 'Español'], ['zh', '中文'], ['hi', 'हिन्दी'], ['fr', 'Français']];
const I18N = { lang: 'en', strings: {}, pats: [] };
function t(s) {
  if (s == null) return '';
  s = String(s);
  if (I18N.lang === 'en' || !s) return s;
  const hit = I18N.strings[s];
  if (hit) return hit;
  const tr = s.trim();
  if (tr !== s && I18N.strings[tr]) return s.replace(tr, I18N.strings[tr]);
  for (const p of I18N.pats) {
    const m = s.match(p.re);
    if (m) { let o = p.t; for (let g = 1; g < m.length; g++) o = o.replace('{' + (g - 1) + '}', I18N.strings[m[g]] || m[g]); return o; }
  }
  if (s.includes('\n')) return s.split('\n').map(l => l.trim() ? t(l) : l).join('\n');
  return s;
}
function f(tpl, ...v) {
  const fill = x => v.reduce((o, val, i) => o.split('{' + i + '}').join(String(val)), x);
  if (I18N.lang === 'en') return fill(tpl);
  if (I18N.strings[tpl]) return fill(I18N.strings[tpl]);
  return t(fill(tpl));
}
const T = s => esc(t(s));
async function loadLang(code) {
  I18N.lang = code; I18N.strings = {}; I18N.pats = [];
  document.documentElement.lang = code;
  if (code === 'en') return;
  try {
    const j = await getJson(['i18n/' + code + '.json', code + '.json']);
    I18N.strings = j.strings || {};
    I18N.pats = (j.patterns || []).map(p => ({ t: p.t, re: new RegExp('^' + p.en.split(/\{\d+\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$', 's') }));
  } catch (e) { I18N.lang = 'en'; }
}
const LOC = { en: 'en-US', es: 'es', zh: 'zh-CN', hi: 'hi-IN', fr: 'fr' };
const fmtDate = (ms, o = { year: 'numeric', month: 'long', day: 'numeric' }) => new Date(ms).toLocaleDateString(LOC[I18N.lang] || 'en-US', o);

// ------------------------------------------------------------ data
// Data files can sit in their folders (data/, i18n/) or loose next to index.html: both work.
async function getJson(paths) {
  let last;
  for (const p of paths) { try { const r = await fetch(p); if (r.ok) return await r.json(); last = new Error(p + ': ' + r.status); } catch (e) { last = e; } }
  throw last;
}
const D = {};
async function loadData() {
  const names = ['survey', 'foods', 'gutbrain', 'swaps', 'additives', 'sources', 'terms', 'cohort_scores'];
  const got = await Promise.all(names.map(n => getJson(['data/' + n + '.json', n + '.json'])));
  names.forEach((n, i) => D[n] = got[i]);
}

// ------------------------------------------------------------ accounts (same rules as Accounts.java; PBKDF2, 20,000 rounds)
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const unhex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
async function hashPw(pw, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 20000, hash: 'SHA-1' }, key, 256));
}
function ageFrom(y, m0, d) {
  const n = new Date(); let a = n.getFullYear() - y;
  if (n.getMonth() < m0 || (n.getMonth() === m0 && n.getDate() < d)) a--;
  return a;
}
const parseDate = s => { const p = String(s || '').split('-').map(Number); return p.length === 3 && p.every(x => !isNaN(x)) ? p : null; };
const Acc = {
  list: () => LS.get('gf.accounts', []),
  current() { const id = LS.get('gf.current', null); return Acc.list().find(a => a.id === id) || null; },
  find: n => Acc.list().find(a => a.name.trim().toLowerCase() === n.trim().toLowerCase()),
  async create(name, pw, birthday) {
    name = name.trim();
    const b = parseDate(birthday);
    if (!b) return 'Please enter your birthday.';
    const age = ageFrom(b[0], b[1] - 1, b[2]);
    if (age < 0 || age > 120) return 'Please check your birthday.';
    if (age < 13) return 'Sorry, you need to be at least 13 to use The GutFeeling.';
    if (name.length < 2) return 'Please enter a name (at least 2 characters).';
    if (pw.length < 6) return 'Your password needs at least 6 characters.';
    if (Acc.find(name)) return f('An account named "{0}" already exists on this phone.', name);
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const acc = { id: crypto.randomUUID ? crypto.randomUUID() : hex(crypto.getRandomValues(new Uint8Array(16))), name, salt: hex(salt), hash: await hashPw(pw, salt), created: Date.now(), birthday };
      LS.set('gf.accounts', Acc.list().concat(acc)); LS.set('gf.current', acc.id);
      return null;
    } catch (e) { return "Couldn't create the account: " + e.message; }
  },
  async signIn(name, pw) {
    const a = Acc.find(name);
    if (!a) return 'No account with that name on this phone.';
    try {
      if ((await hashPw(pw, unhex(a.salt))) !== a.hash) return "That password isn't right.";
      LS.set('gf.current', a.id); return null;
    } catch (e) { return "Couldn't sign in: " + e.message; }
  },
  age() { const c = Acc.current(); const b = c && parseDate(c.birthday); return b ? ageFrom(b[0], b[1] - 1, b[2]) : null; },
  signOut() { LS.del('gf.current'); },
  deleteCurrent() {
    const c = Acc.current(); if (!c) return;
    LS.keys('gf.p.' + c.id + '.').forEach(k => LS.del(k));
    LS.set('gf.accounts', Acc.list().filter(a => a.id !== c.id)); LS.del('gf.current');
  }
};
// per-account storage (GutStore)
const pk = k => 'gf.p.' + (Acc.current() || { id: 'guest' }).id + '.' + k;
const S = {
  get: (k, d) => LS.get(pk(k), d), set: (k, v) => LS.set(pk(k), v), del: k => LS.del(pk(k)),
  hasResult: () => S.get('answers', null) != null,
  answers: () => S.get('answers', {}),
  history: () => S.get('history', []),
  foods: () => S.get('foods', []),
  addFood(e) { S.set('foods', S.foods().concat(e)); },
  recentFoods(days, now = Date.now()) { const cut = now - days * DAY; return S.foods().filter(o => o.time >= cut).reverse(); },
  saveSurvey(result, answers, isUpdate) {
    S.set('history', S.history().concat({ time: Date.now(), total: result.total, type: isUpdate ? 'update' : 'survey' }));
    S.set('answers', answers);
  }
};

// ------------------------------------------------------------ survey scoring (Survey.java)
const steps = () => D.survey.steps;
const allQs = () => steps().flatMap(s => s.questions);
function score(ans) {
  const sv = D.survey, r = { total: 0, max: 0, items: [] }, fixed = new Set(sv.fixedItems || []), conds = new Set();
  const add = it => { it.name = sv.gdstNames[it.id] || it.id; it.goodName = (sv.gdstGoodNames || {})[it.id] || it.name; it.fixed = fixed.has(it.id); r.items.push(it); r.total += it.points; r.max += it.max; };
  for (const q of allQs()) {
    const a = ans[q.id], o = q.options;
    if (q.gdst) {
      const it = { id: q.gdst, tip: q.tip || '', points: 0, max: 0 };
      if (q.type === 'single') { o.forEach(x => it.max = Math.max(it.max, x.points || 0)); if (Number.isInteger(a) && o[a]) it.points = o[a].points || 0; }
      else if (q.type === 'number') { for (const rg of q.pointRanges) { it.max = Math.max(it.max, rg.points); if (typeof a === 'number' && a >= rg.min) it.points = rg.points; } }
      add(it);
    }
    if (q.type === 'multi' && o) {
      const ch = new Set(Array.isArray(a) ? a : []);
      o.forEach((x, i) => {
        if (x.gdstFlag) { const fl = x.gdstFlag; add({ id: fl.item, tip: fl.tip || '', points: ch.has(i) ? fl.checked : fl.unchecked, max: Math.max(fl.checked, fl.unchecked) }); }
        if (ch.has(i) && x.condition) conds.add(x.condition);
      });
    }
  }
  const bc = sv.conditionPointsByCount;
  add({ id: sv.conditionCountItem || 's3q5', tip: sv.conditionTip, max: bc[0], points: bc[Math.min(conds.size, bc.length - 1)] });
  return r;
}
const result = () => S.hasResult() ? score(S.answers()) : null;
const category = s => D.survey.categories.find(c => s >= c.min && s <= c.max) || D.survey.categories.at(-1);
function describe(q, a) {
  if (a == null) return '';
  const o = q.options;
  switch (q.type) {
    case 'single': return Number.isInteger(a) && o[a] ? t(o[a].label) : '';
    case 'multi': return Array.isArray(a) ? o.filter((x, i) => a.includes(i)).map(x => t(x.label)).join(', ') : '';
    case 'number': return typeof a === 'number' ? (a % 1 ? a : Math.round(a)) + (q.unit ? ' ' + t(q.unit) : '') : '';
    case 'height': return typeof a === 'number' ? Math.round(a) + ' cm' : '';
    default: return String(a);
  }
}
function cohort(total) {
  const sc = D.cohort_scores.scores; let below = 0, eq = 0;
  sc.forEach(s => s < total ? below++ : s === total && eq++);
  return f('Your score is higher than about {0}% of the {1} young adults (ages 18 to 30) who took the GDST in the research study.', Math.round((below + eq / 2) * 100 / sc.length), sc.length);
}

// ------------------------------------------------------------ Under-18 mode (Underage.java)
function underage(ans) {
  const b = Acc.age(); const a = (ans || S.answers()).age; const sa = typeof a === 'number' ? a : null;
  if (b != null && b < 18) return true;
  if (sa != null && sa < 18) return true;
  return b == null && sa == null;
}

// ------------------------------------------------------------ food analyzer (FoodAnalyzer.java)
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9&' ]/g, ' ').replace(/\s+/g, ' ').trim();
function newReport(name) { return { name, score: 0, tags: new Set(), matchedFoods: [], plants: [], good: [], bad: [], personal: [], labelFacts: [], digm: new Set(), compounds: new Set(), recognized: false, additives: [], nova: 0, brand: '', dataSource: '', barcode: '' }; }
const verdict = r => !r.recognized ? 'Not sure about this one' : r.score >= 2 ? 'Great for your gut' : r.score >= 0 ? 'Okay for your gut' : 'Go easy on this one';
const level = r => r.score >= 2 ? 1 : r.score >= 0 ? 0 : -1;
let ALIASES = null;
function analyzeName(input) {
  const r = newReport(String(input).trim()), foods = D.foods.foods;
  if (!ALIASES) { ALIASES = []; foods.forEach((fd, i) => { ALIASES.push([norm(fd.name), i]); (fd.aliases || []).forEach(a => ALIASES.push([norm(a), i])); }); ALIASES.sort((a, b) => b[0].length - a[0].length); }
  let text = ' ' + norm(input) + ' '; const found = new Set();
  for (const [al, i] of ALIASES) {
    const needle = ' ' + al + ' ', at = text.indexOf(needle);
    if (at >= 0) { found.add(i); text = text.slice(0, at) + ' ' + '#'.repeat(al.length) + ' ' + text.slice(at + needle.length); }
  }
  for (const i of found) {
    const fd = foods[i]; r.matchedFoods.push(fd.name); let plant = false;
    for (const tg of fd.tags) { r.tags.add(tg); if (['fruit_veg', 'legume_nut', 'whole_grain'].includes(tg)) plant = true; }
    if (plant) r.plants.push(fd.name);
    (fd.digm || []).forEach(x => r.digm.add(x)); (fd.compounds || []).forEach(x => r.compounds.add(x));
  }
  r.recognized = found.size > 0; finish(r); return r;
}
function finish(r) {
  const ft = D.foods.digmFromTags || {}, ti = D.foods.tags;
  for (const tg of r.tags) if (ft[tg]) r.digm.add(ft[tg]);
  for (const tg of r.tags) { const i = ti[tg]; if (!i) continue; r.score += i.points; (i.good ? r.good : r.bad).push(i.reason); }
}
function addTag(r, tg) {
  if (r.tags.has(tg)) return; r.tags.add(tg);
  const i = D.foods.tags[tg]; if (!i) return;
  r.score += i.points; (i.good ? r.good : r.bad).push(i.reason);
  const ft = D.foods.digmFromTags || {}; if (ft[tg]) r.digm.add(ft[tg]);
}
const fmtN = d => d % 1 ? String(d) : String(Math.round(d));
const findG = (tx, lab) => { const m = tx.match(new RegExp(lab + '[^0-9\\n]{0,12}(\\d+(?:\\.\\d+)?)\\s*g')); return m ? parseFloat(m[1]) : null; };
const findGBefore = (tx, lab) => { const m = tx.match(new RegExp('(\\d+(?:\\.\\d+)?)\\s*g\\s*(?:of\\s+)?' + lab)); return m ? parseFloat(m[1]) : null; };
const findAfter = (tx, lab, u) => { const m = tx.match(new RegExp(lab + '[^0-9\\n]{0,12}(\\d+(?:\\.\\d+)?)\\s*' + u)); return m ? parseFloat(m[1]) : null; };
function fixOcr(s) {
  return s.replace(/(?<=\d)[oO](?=\s*m?g)/g, '0').replace(/(?<=\s)[oO](?=\s*m?g\b)/g, '0').replace(/(?<=\d)[lI](?=\s*m?g)/g, '1').replace(/,/g, ' ').replace(/[ \t]+/g, ' ');
}
function findAdditives(ingredients, codes) {
  const text = ' ' + String(ingredients || '').toLowerCase() + ' ';
  const codeText = ' ' + (codes || []).map(c => { c = String(c).toLowerCase(); const i = c.indexOf(':'); return i >= 0 ? c.slice(i + 1) : c; }).join(' ') + ' ';
  const all = text + codeText;
  return D.additives.additives.filter(a => (a.match || []).some(m => { m = m.toLowerCase(); return /^e\d{3}[a-z]?$/.test(m) ? new RegExp('(^|[^a-z0-9])' + m + '([^0-9]|$)').test(all) : all.includes(m); }));
}
const concern = r => r.additives.filter(a => a.level === 'concern').length;
function analyzeLabel(ocr, productName) {
  const r = newReport(productName && productName.trim() ? productName.trim() : 'Scanned label');
  const text = fixOcr(String(ocr).toLowerCase()), R = D.foods.labelRules;
  const fiber = findG(text, '(?:dietary\\s+)?fib(?:er|re)');
  let added = findG(text, 'added\\s+sugars?'); if (added == null) added = findGBefore(text, 'added\\s+sugars?');
  const total = findG(text, 'total\\s+sugars?'), sat = findG(text, 'saturated\\s+fat'), sodium = findAfter(text, 'sodium', 'mg');
  let facts = 0;
  if (fiber != null) { facts++; r.labelFacts.push(f('Fiber: {0} g', fmtN(fiber))); if (fiber >= R.fiberHigh) r.tags.add('fiber'); }
  if (added != null) { facts++; r.labelFacts.push(f('Added sugars: {0} g', fmtN(added))); if (added >= R.addedSugarHigh) r.tags.add('added_sugar'); else if (added >= R.addedSugarSome) r.bad.push(f('Has some added sugar ({0} g).', fmtN(added))); }
  else if (total != null) { facts++; r.labelFacts.push(f('Total sugars: {0} g (added sugars not found)', fmtN(total))); }
  if (sat != null) { facts++; r.labelFacts.push(f('Saturated fat: {0} g', fmtN(sat))); if (sat >= R.satFatHigh) r.tags.add('sat_fat'); }
  if (sodium != null) { facts++; r.labelFacts.push(f('Sodium: {0} mg', fmtN(sodium))); if (sodium >= R.sodiumHigh) r.tags.add('high_sodium'); }
  const at = text.indexOf('ingredients'), ing = at >= 0 ? text.slice(at) : text;
  for (const [tg, words] of Object.entries(D.foods.ingredientRules)) if (words.some(w => ing.includes(w))) r.tags.add(tg);
  const adds = D.foods.processedMarkers.filter(m => ing.includes(m));
  if (adds.length >= 2) { r.tags.add('processed'); r.labelFacts.push(f('Additives found: {0}', adds.join(', '))); }
  if (productName && productName.trim()) {
    const b = analyzeName(productName);
    b.tags.forEach(x => r.tags.add(x)); r.plants.push(...b.plants); r.matchedFoods.push(...b.matchedFoods); b.digm.forEach(x => r.digm.add(x)); b.compounds.forEach(x => r.compounds.add(x));
  }
  if (fiber != null && fiber >= R.fiberGood && fiber < R.fiberHigh) { r.good.push(f('A good source of fiber ({0} g).', fmtN(fiber))); r.score += 1; }
  r.additives.push(...findAdditives(ing, null)); if (r.additives.length) r.recognized = true;
  r.recognized = r.recognized || facts > 0 || r.tags.size > 0;
  finish(r);
  r.score -= Math.min(2, concern(r));
  return r;
}
function analyzeProduct(p, code) {
  let name = String(p.product_name || '').trim() || String(p.generic_name || '').trim() || 'Scanned product';
  let ing = p.ingredients_text_en || ''; if (!ing.trim()) ing = p.ingredients_text || '';
  const n = p.nutriments || {}, per = 'fiber_serving' in n || 'sugars_serving' in n || 'saturated-fat_serving' in n, sx = per ? '_serving' : '_100g';
  const g = k => typeof n[k + sx] === 'number' ? n[k + sx] : (n[k + sx] != null && !isNaN(parseFloat(n[k + sx])) ? parseFloat(n[k + sx]) : NaN);
  const fiber = g('fiber'), added = g('added-sugars'), sugars = g('sugars'), sat = g('saturated-fat'), sodium = g('sodium');
  let label = '';
  if (!isNaN(fiber)) label += 'dietary fiber ' + fmtN(fiber) + 'g\n';
  if (!isNaN(added)) label += 'added sugars ' + fmtN(added) + 'g\n';
  if (!isNaN(sugars)) label += 'total sugars ' + fmtN(sugars) + 'g\n';
  if (!isNaN(sat)) label += 'saturated fat ' + fmtN(sat) + 'g\n';
  if (!isNaN(sodium)) label += 'sodium ' + Math.round(sodium * 1000) + 'mg\n';
  label += 'ingredients: ' + ing.toLowerCase();
  const r = analyzeLabel(label, name);
  r.name = name; r.brand = p.brands || ''; r.barcode = code || ''; r.dataSource = 'Open Food Facts';
  if (!per && (!isNaN(fiber) || !isNaN(sugars))) r.labelFacts.push('Numbers are per 100 g (no serving size listed)');
  const before = concern(r);
  for (const a of findAdditives(ing, p.additives_tags)) if (!r.additives.includes(a)) r.additives.push(a);
  r.score -= Math.max(0, Math.min(2, concern(r)) - Math.min(2, before));
  r.nova = p.nova_group | 0;
  if (r.nova === 4) { r.labelFacts.push('Ultra-processed food (NOVA group 4)'); addTag(r, 'processed'); }
  else if (r.nova === 1) r.labelFacts.push('Unprocessed or minimally processed (NOVA group 1)');
  else if (r.nova > 0) r.labelFacts.push(f('Processing level: NOVA group {0} of 4', r.nova));
  r.recognized = true; return r;
}
function personalize(r, res) {
  if (!res) return; const done = new Set();
  for (const tg of r.tags) {
    const i = D.foods.tags[tg]; if (!i || i.item == null || done.has(i.item)) continue;
    for (const it of res.items) {
      if (it.id !== i.item || it.points >= it.max) continue;
      r.personal.push(i.good ? f('Your survey flagged "{0}" as an area to improve. This food helps with that.', t(it.name)) : f('Your survey already flagged "{0}" as an area to work on, so this one is worth limiting.', t(it.name)));
      done.add(i.item);
    }
  }
}
const logEntry = (r, source) => ({ time: Date.now(), name: r.name, source, score: r.score, verdict: verdict(r), level: level(r), tags: [...r.tags], plants: r.plants, digm: [...r.digm], compounds: [...r.compounds] });
function swapsFor(r) {
  const out = [], used = new Set(), by = D.swaps.byFood || {}, bt = D.swaps.byTag || {};
  if (!r || !r.recognized) return out;
  const make = (from, s) => ({ from, to: s.to, why: s.why, check: s.check, checked: s.check ? analyzeName(s.check) : null });
  for (const fd of r.matchedFoods) { const s = by[fd]; if (!s || used.has(s.to)) continue; out.push(make(fd, s)); used.add(s.to); if (out.length >= 3) return out; }
  if (!out.length && level(r) < 1) for (const tg of ['sweetener', 'added_sugar', 'fried', 'processed', 'refined_grain']) { if (r.tags.has(tg) && bt[tg]) { out.push(make(r.name, bt[tg])); break; } }
  return out;
}

// ------------------------------------------------------------ gut-brain (GutBrain.java)
const GB = () => D.gutbrain;
const compound = id => GB().compounds[id];
const evLabel = l => GB().evidenceLabels[l] || l;
const evClass = l => l === 'strong' ? 'p-good' : l === 'moderate' ? 'p-acc' : 'p-ok';
function compoundsFor(tags, explicit) {
  const all = new Set(explicit), ft = GB().compoundsFromTags;
  for (const tg of tags) if (ft[tg]) all.add(ft[tg]);
  const ids = [...all].filter(compound);
  return ids.filter(id => compound(id).good).concat(ids.filter(id => !compound(id).good));
}
function gbVerdict(ids) {
  let g = 0, b = 0; ids.forEach(id => compound(id).good ? g++ : b++);
  return !g && !b ? 'Neutral' : !b ? 'Gut-brain friendly' : g > b ? 'Mostly gut-brain friendly' : g === b ? 'Mixed' : 'Watch out';
}
const gbLevel = v => v.startsWith('Gut-brain') || v.startsWith('Mostly') ? 1 : v === 'Watch out' ? -1 : 0;
function habitsStatus(res) {
  const risks = [], fine = [];
  for (const [id, h] of Object.entries(GB().habits)) {
    const it = res && res.items.find(x => x.id === h.item); if (!it) continue;
    const s = { id, info: h, risk: it.points < it.max }; (s.risk ? risks : fine).push(s);
  }
  return risks.concat(fine);
}
function substances(ans) {
  const a = ans.substances, q = allQs().find(x => x.id === 'substances');
  if (!Array.isArray(a) || !q) return [];
  return a.map(i => q.options[i]).filter(o => o && o.substance && GB().substances[o.substance]).map(o => GB().substances[o.substance]);
}

// ------------------------------------------------------------ shared view pieces
const lvClass = l => l > 0 ? 'p-good' : l < 0 ? 'p-bad' : 'p-ok';
const pill = (txt, cls) => `<span class="pill ${cls}">${T(txt)}</span>`;
const bul = (icon, cls, txt, raw) => `<div class="bul"><span class="${cls}">${ic(icon)}</span><span>${raw ? txt : T(txt)}</span></div>`;
const bar = (v, max, color) => `<div class="bar"><i style="width:${max ? Math.max(0, Math.min(100, v * 100 / max)) : 0}%;${color ? 'background:' + color : ''}"></i></div>`;
const head = (icon, txt) => `<h3 class="h">${icon ? ic(icon) : ''}${T(txt)}</h3>`;
const title = (h, p) => `<div class="ttl"><h1>${T(h)}</h1>${p ? `<p>${T(p)}</p>` : ''}</div>`;
const over = s => `<div class="over">${T(s)}</div>`;
const mi = (icon, ttl, sub, go) => `<a class="mi" href="${go}"><span class="ic">${ic(icon)}</span><span><b>${T(ttl)}</b>${sub ? `<span class="mut">${T(sub)}</span>` : ''}</span><span class="go">${ic('chev')}</span></a>`;
const extLink = (url, txt) => /^https:\/\//.test(url) ? `<a class="lnk" href="${esc(url)}" target="_blank" rel="noopener">${T(txt)}${ic('ext')}</a>` : '';
function srcList(ids) {
  if (!ids || !ids.length) return '';
  return `<div class="lbl">${T('Sources')}</div>` + ids.map(id => GB().sources[id]).filter(Boolean).map(s => `<div>${extLink(s.url, s.title)}<div class="xs mut">${esc(s.citation)}</div></div>`).join('');
}
function ring(v, max, color, size = 116, dark) {
  const r = size / 2 - 9, c = 2 * Math.PI * r, p = max ? v / max : 0;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${dark ? '#2a2a2a' : 'var(--soft)'}" stroke-width="10"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * p} ${c}"/></svg><b>${v}</b></div>`;
}
function compoundCard(id, open) {
  const c = compound(id); if (!c) return '';
  return `<div class="card cmp" data-act="toggle"><div class="bul" style="margin:0"><span class="dot" style="background:${c.good ? 'var(--good)' : 'var(--bad)'}"></span><span><b style="font-size:17px">${T(c.name)}</b><br><span class="xs ${c.good ? 'p-good' : 'p-bad'}" style="font-weight:600">${T(c.good ? 'Supports the gut-brain axis' : 'Can work against the gut-brain axis')}</span></span></div>
  <p class="mut sm" style="margin:6px 0 0">${T(c.short)}</p>
  <div class="more" ${open ? '' : 'hidden'}><span class="badge ${evClass(c.evidence)}">${T(evLabel(c.evidence))}</span>
  <div class="lbl">${T('FOUND IN')}</div><p class="sm">${T(c.foods)}</p><div class="lbl">${T('IN YOUR GUT')}</div><p class="sm">${T(c.gut)}</p><div class="lbl">${T('FOR YOUR BRAIN')}</div><p class="sm">${T(c.brain)}</p>${srcList(c.sources)}</div>
  <span class="lnk tg">${T(open ? 'Show less' : 'Show the research')}${ic('chev')}</span></div>`;
}
function modal(titleTxt, bodyHtml, buttons) {
  closeModal();
  const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
  m.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${T(titleTxt)}"><h2>${T(titleTxt)}</h2><div>${bodyHtml}</div><div class="row" style="margin-top:16px">${(buttons || [['Close']]).map((b, i) => `<button class="btn ${b[2] || (i ? 'sec' : '')}" data-mb="${i}">${T(b[0])}</button>`).join('')}</div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (b) { const fn = (buttons || [['Close']])[+b.dataset.mb][1]; if (!fn || fn() !== false) closeModal(); } else if (e.target === m) closeModal(); });
  return m;
}
function closeModal() { const m = $('#modal'); if (m) { m.dispatchEvent(new Event('closed')); m.remove(); } }
let toastT;
function toast(s) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t(s); el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2400); }

// ------------------------------------------------------------ Claude features (photo reading, file saving) — only inside claude.ai
let sampleP = null, downloadsP = null;
if (ON_CLAUDE) { try { sampleP = window.claude.use('sample'); downloadsP = window.claude.use('downloads'); } catch (e) {} }
async function getSample() { if (!sampleP) return null; try { const s = await Promise.race([sampleP, new Promise(r => setTimeout(() => r(null), 15000))]); if (!s) return null; const lim = s.limits ? await s.limits() : { images: true }; return lim.images ? s : null; } catch (e) { return null; } }
async function shrink(file) {
  try {
    const img = await createImageBitmap(file); const k = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .85));
  } catch (e) { return file; }
}

// ------------------------------------------------------------ router
const TABS = [['home', 'home', 'Home'], ['leaf', 'food', 'Food'], ['brain', 'brain', 'Gut-Brain'], ['chart', 'mygut', 'My Gut'], ['sliders', 'account', 'Settings']];
const TAB_OF = { home: 'home', food: 'food', brain: 'brain', pathway: 'brain', mygut: 'mygut', account: 'account', mydata: 'account' };
const PUBLIC = ['language', 'login', 'terms', 'privacy'];
let animStop = null, current = '';
const V = {};
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
function routeIntoApp() {
  if (!Acc.current()) return go('login');
  if (S.get('terms', 0) < (D.terms.version || 1)) return go('welcome');
  if (!S.hasResult()) return go('survey');
  go('home');
}
async function render() {
  if (animStop) { animStop(); animStop = null; }
  closeModal();
  let [name, arg] = (location.hash.slice(1) || '').split('-');
  if (!LS.get('gf.lang', null)) name = 'language';
  else if (!Acc.current() && !PUBLIC.includes(name)) name = 'login';
  else if (!V[name]) { if (!name) return routeIntoApp(); name = 'home'; }
  if (Acc.current() && !['language', 'login', 'terms', 'privacy'].includes(name)) {
    if (S.get('terms', 0) < (D.terms.version || 1)) name = 'welcome';
    else if (!S.hasResult() && !['survey', 'account', 'welcome'].includes(name)) name = 'survey';
  }
  current = name;
  const logged = !!Acc.current() && !['language', 'login', 'welcome'].includes(name);
  const tab = TAB_OF[name];
  $('#topbar').innerHTML = (logged && !tab ? `<button class="back" data-act="back" aria-label="${T('Back')}">${ic('left')}</button>` : '') +
    `<a class="brand" href="#home"><span class="mark">${MARK}</span>The GutFeeling</a>` +
    (logged ? `<nav class="nav" aria-label="Main">${TABS.map(([i, h, l]) => `<a href="#${h}" class="${tab === h ? 'on' : ''}">${ic(i)}${T(l)}</a>`).join('')}</nav>` : '');
  $('#tabs').innerHTML = logged ? TABS.map(([i, h, l]) => `<a href="#${h}" class="${tab === h ? 'on' : ''}"><span class="ti">${ic(i)}</span>${T(l)}</a>`).join('') : '';
  $('#tabs').hidden = !logged; document.body.classList.toggle('has-tabs', logged);
  const main = $('#main'); main.className = '';
  try { await V[name](main, arg); } catch (e) { main.innerHTML = `<div class="card"><p>${T('Something went wrong on this page.')}</p><pre>${esc(e.message)}</pre></div>`; console.error(e); }
  window.scrollTo(0, 0);
}
addEventListener('hashchange', render);
const ACT = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); }
});
ACT.back = () => history.length > 1 ? history.back() : go('home');
ACT.toggle = el => { const m = el.querySelector('.more'), tg = el.querySelector('.tg'); m.hidden = !m.hidden; tg.innerHTML = T(m.hidden ? 'Show the research' : 'Show less') + ic('chev'); };
ACT.go = el => go(el.dataset.to);

// ------------------------------------------------------------ language picker (first launch)
V.language = main => {
  main.innerHTML = `<div class="hero" style="padding:28px"><span class="mark big" style="width:56px;height:56px;border-radius:16px">${MARK.replace(/width="28" height="28"/, 'width="44" height="44"')}</span><h2 style="margin-top:16px;font-size:34px">The GutFeeling</h2><p class="mut" style="margin-top:8px">Choose your language · Elige tu idioma · 选择语言 · अपनी भाषा चुनें · Choisissez votre langue</p></div>
  <div class="card menu">${LANGS.map(([c, n]) => `<button class="mi" data-act="pickLang" data-c="${c}"><span class="ic">${ic('globe')}</span><span><b>${n}</b></span><span class="go">${ic('chev')}</span></button>`).join('')}</div>
  <p class="foot">You can change this later in Settings.</p>
  <a class="btn sec full" href="${APK_URL}" target="_blank" rel="noopener">${ic('download')}Get the Android app</a>`;
};
ACT.pickLang = async el => { LS.set('gf.lang', el.dataset.c); await loadLang(el.dataset.c); Acc.current() ? routeIntoApp() : go('login'); };

// ------------------------------------------------------------ sign in / create account (LoginActivity)
V.login = main => {
  if (Acc.current()) return routeIntoApp();
  let creating = Acc.list().length === 0;
  const names = Acc.list().map(a => a.name);
  const draw = () => {
    main.innerHTML = `<div class="hero" style="padding:26px"><span class="mark big" style="width:52px;height:52px;border-radius:15px">${MARK.replace(/width="28" height="28"/, 'width="40" height="40"')}</span>
    <h2 style="margin-top:14px;font-size:clamp(30px,7vw,40px)">${T(creating ? 'Create your account' : 'Welcome back')}</h2><p class="mut" style="margin:8px 0 0">${creating ? T('Your survey, scores and food log will be saved under your name.') : T('Sign in to see your gut health data.') + ' ' + T('Your gut missed you.')}</p></div>
    <form class="card" id="lf" novalidate>
      <label class="lb" for="ln">${T('Name')}</label><input class="fld" id="ln" autocomplete="username" autocapitalize="words">
      ${creating ? `<label class="lb" for="lb">${T('Birthday')}</label><input class="fld" id="lb" type="date" max="${new Date().toLocaleDateString('en-CA')}">` : ''}
      <label class="lb" for="lp">${T('Password')}</label><input class="fld" id="lp" type="password" autocomplete="${creating ? 'new-password' : 'current-password'}">
      ${creating ? `<label class="lb" for="lc">${T('Confirm password')}</label><input class="fld" id="lc" type="password" autocomplete="new-password">` : ''}
      <p class="err" id="le" hidden></p>
      <button class="btn full acc" type="submit">${T(creating ? 'Create account' : 'Sign in')}</button>
    </form>
    <button class="lnk" data-act="flip">${T(creating ? 'I already have an account' : 'Create a new account')}${ic('chev')}</button>
    ${names.length ? over('Accounts on this phone') + `<div class="card menu">${names.map(n => `<button class="mi" data-act="pickAcc" data-n="${esc(n)}"><span class="ic">${ic('user')}</span><span><b>${esc(n)}</b></span><span class="go">${ic('chev')}</span></button>`).join('')}</div>` : ''}
    <a class="btn sec full" href="${APK_URL}" target="_blank" rel="noopener">${ic('download')}${T('Get the Android app')}</a>
    <p class="foot">${T('Your account and data are saved only on this phone. Your birthday is used only to turn on Under-18 mode, which keeps your data private.')} ${T('On the website, "this phone" means this web browser.')}</p>`;
    $('#lf').onsubmit = async e => {
      e.preventDefault();
      const n = $('#ln').value, p = $('#lp').value; let err;
      if (creating) { const b = $('#lb').value; err = !b ? 'Please select your birthday.' : p !== $('#lc').value ? "The passwords don't match." : await Acc.create(n, p, b); }
      else err = await Acc.signIn(n, p);
      if (err) { const el = $('#le'); el.textContent = t(err); el.hidden = false; return; }
      routeIntoApp();
    };
  };
  ACT.flip = () => { creating = !creating; draw(); };
  ACT.pickAcc = el => { creating = false; draw(); $('#ln').value = el.dataset.n; $('#lp').focus(); };
  draw();
};

// ------------------------------------------------------------ terms (TermsActivity)
function termsDoc(key) {
  const d = D.terms[key];
  return `<div class="card"><p class="mut sm">${T(d.intro)}</p>${d.sections.map(s => `<h3 style="font-size:17px;margin:16px 0 6px">${T(s.title)}</h3><p class="sm">${T(s.body)}</p>`).join('')}</div>`;
}
V.welcome = main => {
  const all = D.terms;
  main.innerHTML = title('Before you start', f('Please read our Terms of Use and Privacy Policy. Last updated {0}.', all.updated)) +
    (I18N.lang !== 'en' ? `<p class="mut xs">${T('These terms are shown in English, which is the official version.')}</p>` : '') +
    (underage() ? `<div class="hero"><h2>${T('Under-18 mode is on')}</h2><p class="mut" style="margin-top:8px">${T("Because you're under 18, please read these with a parent or guardian. In Under-18 mode, your data always stays on this phone and is never shared.")}</p></div>` : '') +
    ['terms', 'privacy'].map(k => over(all[k].title) + termsDoc(k)).join('') +
    `<button class="btn full acc" data-act="agree">${T('I agree')}</button><button class="btn full sec" data-act="decline">${T('Decline')}</button>
    <p class="foot">${T('You need to agree to use The GutFeeling. If you decline, a new account is removed from this phone.')}</p>`;
};
ACT.agree = () => { S.set('terms', D.terms.version || 1); routeIntoApp(); };
ACT.decline = () => { S.hasResult() ? Acc.signOut() : Acc.deleteCurrent(); go('login'); };
const docView = key => main => {
  const all = D.terms, d = all[key], other = key === 'terms' ? 'privacy' : 'terms';
  main.innerHTML = title(d.title, f('Last updated {0}', all.updated)) +
    (I18N.lang !== 'en' ? `<p class="mut xs">${T('These terms are shown in English, which is the official version.')}</p>` : '') +
    `<div class="hero"><h2>${T('In short')}</h2><p class="mut" style="margin-top:8px">${T(d.intro)}</p></div><div class="card">${d.sections.map(s => `<h3 style="font-size:17px;margin:14px 0 6px">${T(s.title)}</h3><p>${T(s.body)}</p>`).join('')}</div>
    <div class="card">${head('info', 'Questions')}<p>${all.contact ? esc(f('Email the GutFeeling team at {0}.', all.contact)) : T('Contact the GutFeeling team through your Conrad Challenge team page.')}</p></div>
    <a class="lnk" href="#${other}">${T(key === 'terms' ? 'Read the Privacy Policy' : 'Read the Terms of Use')}${ic('chev')}</a>`;
};
V.terms = docView('terms'); V.privacy = docView('privacy');

// ------------------------------------------------------------ survey (MainActivity + SurveyInputs)
const COUNTRY_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
let COUNTRIES = null;
const countries = () => COUNTRIES || (COUNTRIES = (() => { try { const dn = new Intl.DisplayNames(['en'], { type: 'region' }); return COUNTRY_CODES.map(c => dn.of(c)).filter((n, i) => n && n !== COUNTRY_CODES[i]).sort((a, b) => a.localeCompare(b)); } catch (e) { return ['United States', 'Canada', 'Mexico', 'United Kingdom', 'India', 'China', 'France', 'Spain', 'Other']; } })());
const US_STATES = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming', 'Puerto Rico', 'Other U.S. territory'];
V.survey = (main, mode) => {
  const update = mode === 'update';
  const ans = update ? JSON.parse(JSON.stringify(S.answers())) : {};
  const bAge = Acc.age(); if (ans.age == null && bAge != null) ans.age = bAge;
  const vis = steps().map((s, i) => i).filter(i => !update || steps()[i].questions.some(q => q.updatable));
  let step = 0, hUnit = 'ft';
  const shown = q => !(q.id === 'substances' && underage(ans)) && (!update || q.updatable);
  const qHtml = q => {
    const a = ans[q.id], o = q.options || [], id = 'q_' + q.id;
    let inp = '';
    if (q.type === 'single') {
      inp = q.ui === 'select' || o.length > 7
        ? `<select class="fld" id="${id}" data-q="${q.id}" data-k="sel"><option value="">${T('Select one')}</option>${o.map((x, i) => `<option value="${i}" ${a === i ? 'selected' : ''}>${T(x.label)}</option>`).join('')}</select>`
        : `<div class="chips" role="radiogroup">${o.map((x, i) => `<button type="button" class="chip ${a === i ? 'on' : ''}" role="radio" aria-checked="${a === i}" data-act="qs" data-q="${q.id}" data-i="${i}">${T(x.label)}</button>`).join('')}</div>`;
    } else if (q.type === 'multi') {
      const set = Array.isArray(a) ? a : [];
      inp = `<div class="chips">${o.map((x, i) => `<button type="button" class="chip ${set.includes(i) ? 'on' : ''}" aria-pressed="${set.includes(i)}" data-act="qm" data-q="${q.id}" data-i="${i}">${T(x.label)}</button>`).join('')}</div>`;
    } else if (q.type === 'number') {
      inp = q.ui === 'numberChips'
        ? `<div class="chips">${q.values.map((v, i) => `<button type="button" class="chip ${a === v ? 'on' : ''}" data-act="qn" data-q="${q.id}" data-v="${v}">${esc(q.labels[i])}</button>`).join('')}</div>`
        : `<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><input class="fld" style="max-width:160px" id="${id}" type="number" inputmode="decimal" min="0" step="${q.id === 'age' ? 1 : 0.5}" value="${typeof a === 'number' ? a : ''}" data-q="${q.id}" data-k="num"><span>${T(q.unit || '')}</span></div>`;
    } else if (q.type === 'height') {
      const cm = typeof a === 'number' ? a : null, ftv = cm != null ? Math.floor(cm / 30.48) : '', inv = cm != null ? Math.round((cm - ftv * 30.48) / 2.54) : '';
      inp = `<div class="chips"><button type="button" class="chip ${hUnit === 'ft' ? 'on' : ''}" data-act="hu" data-u="ft">ft / in</button><button type="button" class="chip ${hUnit === 'cm' ? 'on' : ''}" data-act="hu" data-u="cm">cm</button></div>` +
        (hUnit === 'ft' ? `<div style="display:flex;gap:10px;align-items:center"><input class="fld" style="max-width:90px" id="h_ft" type="number" inputmode="numeric" min="3" max="8" value="${ftv}" data-q="${q.id}" data-k="h"> ft <input class="fld" style="max-width:90px" id="h_in" type="number" inputmode="numeric" min="0" max="11" value="${inv}" data-q="${q.id}" data-k="h"> in</div>`
          : `<div style="display:flex;gap:10px;align-items:center"><input class="fld" style="max-width:120px" id="h_cm" type="number" inputmode="numeric" min="90" max="250" value="${cm != null ? Math.round(cm) : ''}" data-q="${q.id}" data-k="h"> cm</div>`);
    } else if (q.ui === 'country') {
      inp = `<select class="fld" id="${id}" data-q="${q.id}" data-k="country" style="margin-top:10px"><option value="">${T('Select your country')}</option>${countries().map(c => `<option ${a === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`;
    } else if (q.ui === 'region') {
      inp = ans.country === 'United States'
        ? `<select class="fld" id="${id}" data-q="${q.id}" data-k="txt" style="margin-top:10px"><option value="">${T('Select one')}</option>${US_STATES.map(c => `<option ${a === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`
        : `<input class="fld" id="${id}" style="margin-top:10px" value="${esc(a || '')}" data-q="${q.id}" data-k="txt">`;
    } else inp = `<input class="fld" id="${id}" style="margin-top:10px" value="${esc(a || '')}" data-q="${q.id}" data-k="txt">`;
    return `<div class="card" id="c_${q.id}"><label class="h" style="font-size:17px;display:block" for="${id}">${T(q.text)}${q.required ? ' *' : ''}</label>${q.hint ? `<p class="mut xs">${T(q.hint)}</p>` : ''}${inp}</div>`;
  };
  const cheer = (i, n) => { const c = n > 2 && i === Math.floor(n / 2) ? 'Halfway there. Your gut is rooting for you.' : n > 1 && i === n - 1 ? 'Last stretch. Your bacteria are on the edge of their seats.' : ''; return c ? `<p class="p-acc" style="font-weight:600;margin-top:6px">${T(c)}</p>` : ''; };
  const draw = () => {
    const st = steps()[vis[step]], last = step === vis.length - 1;
    main.innerHTML = `<p class="mut sm" style="margin:0">${esc(f('Step {0} of {1}', step + 1, vis.length))}</p>${bar(step + 1, vis.length)}
      <div class="ttl" style="margin-top:12px"><h1>${T(st.title)}</h1>${update ? `<p>${T('Only the answers that can change are shown. Your other answers stay the same.')}</p>` : ''}${cheer(step, vis.length)}</div>
      ${st.questions.filter(shown).map(qHtml).join('')}
      <div class="row" style="margin-top:6px"><button class="btn sec" data-act="sBack">${T(step === 0 ? 'Cancel' : 'Back')}</button><button class="btn acc" data-act="sNext">${T(last ? (update ? 'Save changes' : 'See my results') : 'Next')}</button></div>`;
    main.querySelectorAll('[data-k]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => onInput(el)));
    window.scrollTo(0, 0);
  };
  const onInput = el => {
    const q = el.dataset.q, k = el.dataset.k, v = el.value.trim();
    if (k === 'sel') v === '' ? delete ans[q] : ans[q] = +v;
    else if (k === 'num') { const n = parseFloat(v); isNaN(n) ? delete ans[q] : ans[q] = n; }
    else if (k === 'h') {
      if (hUnit === 'cm') { const n = parseFloat($('#h_cm').value); isNaN(n) ? delete ans[q] : ans[q] = n; }
      else { const a = parseFloat($('#h_ft').value), b = parseFloat($('#h_in').value); isNaN(a) ? delete ans[q] : ans[q] = a * 30.48 + (isNaN(b) ? 0 : b * 2.54); }
    } else if (k === 'country') { v ? ans[q] = v : delete ans[q]; delete ans.region; const c = $('#c_region'); if (c) { const rq = allQs().find(x => x.id === 'region'); c.outerHTML = qHtml(rq); const r = $('#q_region'); r && r.addEventListener(r.tagName === 'SELECT' ? 'change' : 'input', () => onInput(r)); } }
    else v ? ans[q] = v : delete ans[q];
    if (q === 'age') { /* Under-18 hides the substance question: redraw only that */ }
  };
  ACT.qs = el => { const q = el.dataset.q, i = +el.dataset.i; ans[q] = i; el.parentNode.querySelectorAll('.chip').forEach((c, j) => { c.classList.toggle('on', j === i); c.setAttribute('aria-checked', j === i); }); };
  ACT.qn = el => { ans[el.dataset.q] = +el.dataset.v; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); };
  ACT.qm = el => {
    const q = allQs().find(x => x.id === el.dataset.q), i = +el.dataset.i, set = new Set(ans[q.id] || []);
    if (set.has(i)) set.delete(i); else { set.add(i); q.options.forEach((o, j) => { if (j !== i && (q.options[i].exclusive || o.exclusive)) set.delete(j); }); }
    set.size ? ans[q.id] = [...set].sort((a, b) => a - b) : delete ans[q.id];
    el.parentNode.querySelectorAll('.chip').forEach((c, j) => { c.classList.toggle('on', set.has(j)); c.setAttribute('aria-pressed', set.has(j)); });
  };
  ACT.hu = el => { hUnit = el.dataset.u; const q = allQs().find(x => x.type === 'height'); const c = $('#c_' + q.id); c.outerHTML = qHtml(q); $('#c_' + q.id).querySelectorAll('[data-k]').forEach(x => x.addEventListener('input', () => onInput(x))); };
  ACT.sBack = () => { if (step > 0) { step--; draw(); } else if (S.hasResult()) go('home'); else modal('Leave the survey?', `<p>${T('You need a gut health score to use the rest of the app.')}</p>`, [['Keep going'], ['Sign out', () => { Acc.signOut(); go('login'); }, 'sec']]); };
  ACT.sNext = () => {
    const miss = steps()[vis[step]].questions.find(q => shown(q) && q.required && (ans[q.id] == null || (Array.isArray(ans[q.id]) && !ans[q.id].length)));
    if (miss) { toast(f('Please answer: {0}', t(miss.text))); const c = $('#c_' + miss.id); c && c.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (step < vis.length - 1) { step++; draw(); return; }
    if (underage(ans)) delete ans.substances;
    S.saveSurvey(score(ans), ans, update);
    go('results');
  };
  draw();
};

// ------------------------------------------------------------ results (ResultActivity)
V.results = main => {
  const r = result(); if (!r) return go('survey');
  const cat = category(r.total), hist = S.history();
  let change = '';
  if (hist.length >= 2) { const d = r.total - hist.at(-2).total; change = `<p style="font-weight:600;margin:8px 0 0;color:${d > 0 ? 'var(--acc)' : d < 0 ? '#ff7b72' : '#a6a6a6'}">${esc(d > 0 ? f('Up {0} points since last time', d) : d < 0 ? f('Down {0} points since last time', -d) : t('Same score as last time.'))}</p>`; }
  const items = r.items.filter(i => i.max > 0), helping = items.filter(i => i.points === i.max && !i.fixed), improve = items.filter(i => i.points < i.max && !i.fixed).sort((a, b) => (b.max - b.points) - (a.max - a.points)), fixedLost = items.filter(i => i.points < i.max && i.fixed);
  const risks = habitsStatus(r).filter(h => h.risk).slice(0, 2);
  main.innerHTML = title('My gut health score') +
    `<div class="hero"><div class="score">${ring(r.total, r.max, cat.color === '#2F7D4F' || cat.color === '#5E8C2F' ? 'var(--acc)' : cat.color, 128, true)}<div><div class="mut sm">${esc(f('out of {0}', r.max))}</div><div class="big">${T(cat.label)}</div>${change}</div></div><p class="mut sm" style="margin:14px 0 0">${esc(cohort(r.total))}</p></div>` +
    (helping.length ? `<div class="card">${head('check', "What's helping your gut")}${helping.map(i => bul('check', 'p-good', i.goodName)).join('')}</div>` : '') +
    (improve.length ? `<div class="card">${head('chart', 'Where you can improve')}${improve.slice(0, 5).map(i => `<div style="margin:12px 0 14px"><b>${T(i.name)}</b>${bar(i.points, i.max, 'var(--ok)')}<p class="sm">${T(i.tip)}</p></div>`).join('')}</div>` : '') +
    (fixedLost.length ? `<div class="card">${head('info', "Things you can't change")}<p class="mut sm">${T("These lowered your score, but they're part of your history. Focus on the habits above instead.")}</p>${fixedLost.map(i => bul('dot', 'p-mut', i.name)).join('')}</div>` : '') +
    `<div class="card">${head('brain', 'Your gut-brain connection')}${risks.length ? risks.map(h => `<b>${T(h.info.name)}</b><p class="sm">${T(h.info.risk)}</p>`).join('') : `<p class="sm">${T('Your habits look good for your gut-brain axis. See what your meals add in the Gut-Brain tab.')}</p>`}<a class="btn sec full" href="#brain">${T('Open Gut-Brain')}</a></div>` +
    `<p class="foot">${T('This score comes from the Gut Dysbiosis Screening Tool (GDST). It is for learning about your habits and is not a medical diagnosis. Talk to a doctor about any symptoms that worry you.')}</p>
    <a class="btn full acc" href="#food">${T('Check a food')}</a><a class="btn full sec" href="#home">${T('Go to home')}</a>`;
};

// ------------------------------------------------------------ home (HomeActivity)
V.home = main => {
  const r = result(), h = new Date().getHours(), teen = underage();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  let sc = `<div class="card"><p>${T('Take the survey to get your gut health score.')}</p><a class="btn acc" href="#survey">${T('Take the survey')}</a></div>`;
  if (r) { const c = category(r.total); sc = `<a class="hero score" href="#results" style="text-decoration:none;display:flex">${ring(r.total, r.max, 'var(--acc)', 104, true)}<div><div class="mut sm">${T('Gut health score')}</div><div class="big">${T(c.label)}</div><span class="lnk" style="color:#fff">${T('View results')}${ic('chev')}</span></div></a>`; }
  main.innerHTML = title(greet, fmtDate(Date.now(), { weekday: 'long', month: 'long', day: 'numeric' })) +
    (teen ? `<button class="pill p-acc" data-act="u18" style="border:0;cursor:pointer;margin:-8px 0 14px">${ic('lock')}${T('Under-18 mode')}</button>` : '') + sc +
    `<div class="card" style="background:var(--acc-soft);border-color:transparent">${head('camera', 'Log a meal')}<p class="sm">${T('Snap a photo of your plate and the app identifies the food, explains how it affects your gut and brain, and adds it to your log.')}</p><div class="row"><a class="btn" href="#food-photo">${T('Take a photo')}</a><a class="btn sec" href="#food" style="background:var(--card)">${T('Type it instead')}</a></div></div>` +
    `<a class="card" href="${APK_URL}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:14px;text-decoration:none"><span class="mark" style="width:44px;height:44px;border-radius:13px">${MARK}</span><span style="flex:1"><b>${T('Get the Android app')}</b><br><span class="mut sm">${T('Free download. Same features, right on your phone.')}</span></span>${ic('download')}</a>` +
    over('Explore') + `<div class="card menu">` +
    (teen ? mi('book', 'Student Mode', 'School lunches, exam week, stress and your gut', '#student') : '') +
    mi('brain', 'Gut-Brain', "What's in your meals and how it reaches your brain", '#brain') +
    mi('chart', 'My gut this week', 'Logged foods, habits and the DI-GM checklist', '#mygut') +
    mi('pulse', 'My gut health score', 'Full results and what to work on', '#results') +
    mi('clock', 'Caffeine tracker', 'Coffee, tea, soda and energy drinks vs. a safe daily limit', '#caffeine') +
    mi('flask', 'Research library', 'New studies, checked by our team', '#research') +
    (!teen ? mi('book', 'Student Mode', 'School lunches, exam week, stress and your gut', '#student') : '') + `</div>` +
    over('Your profile') + `<div class="card menu">` +
    mi('edit', 'Update my answers', 'Changed a habit? Update diet, lifestyle and symptoms', '#survey-update') +
    mi('book', 'Sources', 'The research and data behind the app', '#sources') +
    mi('file', 'Doctor/Parent Report', 'Make a PDF summary to share', '#report') +
    mi('refresh', 'Retake the full survey', 'Start over from the beginning', '#survey-retake') + `</div>`;
};
ACT.u18 = () => modal('Under-18 mode', `<p style="white-space:pre-line">${T("Under-18 mode turns on when your birthday or survey age is under 18.\n\nIn this mode:\n  - Your data always stays on this phone and is never shared\n  - The survey doesn't ask about substance use\n  - Information about alcohol and smoking is written for teens\n\nEverything else, like your score, food checks and the Gut-Brain tab, works the same.")}</p>`, [['Got it']]);

// ------------------------------------------------------------ check a food (FoodCheckActivity)
let lastReport = null, lastSource = '';
V.food = (main, arg) => {
  main.innerHTML = title('Check a food', 'Photograph your meal, type it, or scan a label.') +
    `<div class="hero">${head('camera', 'Snap your meal')}<p class="mut sm">${T('Take a photo of your plate. The app identifies the food so you can log it.')}</p>
      <div class="row" style="margin-top:12px"><label class="btn" for="ph_meal">${ic('camera')}${T('Take a photo')}</label><label class="btn sec" for="ph_meal2">${T('Choose photo')}</label></div>
      <input type="file" id="ph_meal" accept="image/*" capture="environment" hidden><input type="file" id="ph_meal2" accept="image/*" hidden>
      <p class="xs mut" style="margin:10px 0 0">${T('Photos are sent to Claude only to name the foods, and are not saved.')}</p></div>
    <form class="card" id="tf">${head('keyboard', 'Type it')}<p class="mut sm">${T('One food or a whole meal, like "chicken, brown rice and broccoli".')}</p>
      <input class="fld" id="fname" placeholder="${T('e.g. greek yogurt with berries')}" autocomplete="off"><button class="btn full acc" type="submit">${T('Check this food')}</button></form>
    <div class="card">${head('barcode', 'Scan a barcode')}<p class="mut sm">${T('The most accurate way to check packaged food. Looks up the real ingredients, processing level and additives in Open Food Facts, a free food database. Needs internet.')}</p>
      <div class="row"><label class="btn" for="ph_bar">${T('Scan barcode')}</label><button class="btn sec" data-act="typeBar">${T('Type the number')}</button></div><input type="file" id="ph_bar" accept="image/*" capture="environment" hidden></div>
    <div class="card">${head('tag', 'Scan a label')}<p class="mut sm">${T('Nutrition Facts or ingredients. Hold the phone flat in good light. Typing the product name above first gives better results.')}</p>
      <div class="row"><label class="btn" for="ph_lab">${T('Take a photo')}</label><label class="btn sec" for="ph_lab2">${T('Choose photo')}</label></div>
      <input type="file" id="ph_lab" accept="image/*" capture="environment" hidden><input type="file" id="ph_lab2" accept="image/*" hidden></div>
    <p class="mut" id="fstatus" role="status" aria-live="polite"></p><div id="freport"></div>`;
  $('#tf').onsubmit = e => { e.preventDefault(); const n = $('#fname').value.trim(); if (!n) return toast('Type a food first'); showReport(analyzeName(n), 'text', true); };
  const pick = (id, fn) => { const el = $('#' + id); el.onchange = () => { const fl = el.files[0]; el.value = ''; if (fl) fn(fl); }; };
  pick('ph_meal', mealPhoto); pick('ph_meal2', mealPhoto); pick('ph_lab', labelPhoto); pick('ph_lab2', labelPhoto); pick('ph_bar', barcodePhoto);
  const pre = (() => { try { const v = sessionStorage.getItem('gf.check'); sessionStorage.removeItem('gf.check'); return v; } catch (e) { return null; } })();
  if (pre) { $('#fname').value = pre; showReport(analyzeName(pre), 'text', true); }
  if (arg === 'photo') setTimeout(() => $('#ph_meal').click(), 50);
};
const status = s => { const el = $('#fstatus'); if (el) el.textContent = s ? t(s) : ''; };
function checkText(txt) { try { sessionStorage.setItem('gf.check', txt); } catch (e) {} if (current === 'food') { $('#fname').value = txt; showReport(analyzeName(txt), 'text', true); } else go('food'); }
async function mealPhoto(file) {
  $('#freport').innerHTML = ''; status('Asking your gut bacteria for their opinion…');
  const s = await getSample();
  if (!s) return status("Photo recognition isn't available here. Type what's on your plate instead.");
  const url = URL.createObjectURL(file);
  try {
    const names = D.foods.foods.map(x => x.name).join(', ');
    const out = await s.json(`This photo shows a meal, drink or food. List the foods you can see, using the closest names from this list when one fits: ${names}. If something isn't on the list, give a short common name. Return JSON: {"foods":["..."]} with at most 8 items, best guess first. If there is no food, return {"foods":[]}.`, { images: [await shrink(file)], modelTier: 'default' });
    const seen = (out && Array.isArray(out.foods) ? out.foods : []).map(x => String(x).trim()).filter(Boolean);
    const foods = seen.filter((x, i) => analyzeName(x).recognized && seen.indexOf(x) === i);
    status('');
    let html = `<div class="card">${head('camera', 'Your meal')}<img class="thumb" src="${url}" alt="">`;
    if (!foods.length) { html += `<p>${esc(f("I saw {0}, but couldn't match it to a food. Type what's on the plate above, or try a closer photo.", seen.length ? seen.join(', ').toLowerCase() : t('nothing I recognize')))}</p></div>`; $('#freport').innerHTML = html; return; }
    const picked = new Set([foods[0]]);
    html += `<p style="font-weight:600">${T("Tap everything that's on your plate, then check the meal.")}</p><p class="mut xs">${T('Anything missing? Type it in the box above.')}</p><div class="chips" id="mchips">${foods.map((x, i) => `<button class="chip ${i ? '' : 'on'}" data-act="mchip" data-n="${esc(x)}">${esc(x)}</button>`).join('')}</div><button class="btn full acc" data-act="checkMeal" id="mcheck"></button></div>`;
    $('#freport').innerHTML = html;
    const upd = () => $('#mcheck').textContent = t(picked.size <= 1 ? 'Check this meal' : 'Check meal (' + picked.size + ' foods)');
    ACT.mchip = el => { const n = el.dataset.n; picked.has(n) ? picked.delete(n) : picked.add(n); el.classList.toggle('on', picked.has(n)); upd(); };
    ACT.checkMeal = () => { if (!picked.size) return toast('Tap at least one food'); const meal = [...picked].join(', '); $('#fname').value = meal; showReport(analyzeName(meal), 'photo', false); };
    upd(); $('#fname').value = foods[0]; showReport(analyzeName(foods[0]), 'photo', false);
  } catch (e) { status(e && e.code === 'rate_limited' ? 'Too many photos at once. Try again in a minute.' : "Couldn't look at the photo. Try again, or type the foods."); }
}
async function labelPhoto(file) {
  $('#freport').innerHTML = ''; status('Reading the label...');
  const s = await getSample();
  if (!s) return status("Label reading isn't available here. Type the product name instead.");
  try {
    const out = await s.json('Transcribe the text on this food label exactly as printed: the Nutrition Facts lines (with their numbers and units) and the full ingredients list starting with the word "Ingredients". Return JSON: {"text":"..."} with line breaks as \\n. If there is no label text, return {"text":""}.', { images: [await shrink(file)], modelTier: 'default' });
    const words = out && typeof out.text === 'string' ? out.text : '';
    status('');
    if (!words.trim()) return status("I couldn't find any text. Try again closer, with good light, and hold the phone flat.");
    const r = analyzeLabel(words, $('#fname').value);
    if (!r.recognized) return status("I read the photo but couldn't find Nutrition Facts or ingredients. Try a clearer photo of the label.");
    showReport(r, 'label', true);
  } catch (e) { status("Couldn't read the photo. Try again."); }
}
async function barcodePhoto(file) {
  $('#freport').innerHTML = ''; status('Finding the barcode...');
  let code = null;
  try { if ('BarcodeDetector' in window) { const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const bm = await createImageBitmap(file); const res = await det.detect(bm); code = res[0] && res[0].rawValue; } } catch (e) {}
  if (!code) { const s = await getSample(); if (s) { try { const o = await s.json('Read the barcode number printed under the barcode in this photo. Return JSON {"code":"digits only"} or {"code":""} if none.', { images: [await shrink(file)], modelTier: 'quick' }); code = o && String(o.code || '').replace(/\D/g, ''); } catch (e) {} } }
  if (!code) return status('No barcode found. Fill the photo with the barcode, hold steady, and try again. You can also type the number under it.');
  lookupBarcode(code);
}
ACT.typeBar = () => {
  modal('Type the barcode', `<input class="fld" id="bcode" inputmode="numeric" placeholder="${T('Numbers under the barcode')}">`, [['Look it up', () => { const c = $('#bcode').value.replace(/\D/g, ''); if (c.length < 6) { toast('That number looks too short'); return false; } setTimeout(() => lookupBarcode(c)); }, 'acc'], ['Cancel']]);
  $('#bcode').focus();
};
async function lookupBarcode(code) {
  $('#freport').innerHTML = ''; status('Looking up the product...');
  try {
    const res = await fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name,generic_name,brands,ingredients_text,ingredients_text_en,nutriments,additives_tags,nova_group');
    const j = await res.json();
    if (j.status !== 1 || !j.product) return status(f("Barcode {0} isn't in Open Food Facts yet. Try scanning the label instead.", code));
    showReport(analyzeProduct(j.product, code), 'barcode', true);
  } catch (e) { status(ON_CLAUDE ? "Barcode lookup can't connect from inside Claude. It works in the Android app and on the full website. You can scan the label instead." : "Couldn't reach Open Food Facts. Check your internet connection and try again."); }
}
function showReport(r, source, clearFirst) {
  personalize(r, result()); lastReport = r; lastSource = source;
  const box = $('#freport'); if (!box) return;
  if (clearFirst) box.innerHTML = ''; else while (box.children.length > 1) box.lastChild.remove();
  status('');
  const list = (h, lines, icn, cls) => lines.length ? `<p style="font-weight:700;margin:14px 0 4px">${T(h)}</p>${lines.map(l => bul(icn, cls, l)).join('')}` : '';
  let html = `<div class="card" style="border-color:var(--ink)"><h2 style="font-size:24px;margin-bottom:8px">${esc(r.name)}</h2>${pill(verdict(r), r.recognized ? lvClass(level(r)) : 'p-mut')}${r.recognized && level(r) > 0 ? `<p class="mut sm" style="margin:8px 0 0">${T('Your microbes just threw a party.')}</p>` : ''}`;
  if (!r.recognized) { html += `<p style="margin-top:12px">${T('This food isn\'t in the app\'s list yet. Try a simpler name (like "yogurt" or "chips"), list the ingredients, or scan the label.')}</p></div>`; box.insertAdjacentHTML('beforeend', html); return; }
  if (r.matchedFoods.length) html += `<p class="mut sm" style="margin-top:10px">${esc(f('Found: {0}', r.matchedFoods.map(t).join(', ')))}</p>`;
  if (r.brand) html += `<p class="mut sm">${esc(r.brand)}</p>`;
  html += r.labelFacts.map(x => bul('dot', 'p-mut', x)).join('') + list('Good for your gut', r.good, 'check', 'p-good') + list('Things to watch', r.bad, 'alert', 'p-bad') + list('Based on your survey', r.personal, 'user', 'p-acc');
  if (r.digm.size) { const info = D.foods.digm, g = [...r.digm].filter(d => info[d]); html += list('DI-GM gut-friendly groups', g.filter(d => info[d].good).map(d => info[d].label), 'check', 'p-good') + list('DI-GM groups to limit', g.filter(d => !info[d].good).map(d => info[d].label), 'x', 'p-bad'); }
  if (!r.good.length && !r.bad.length) html += `<p style="margin-top:10px">${T('Fairly neutral for your gut: not much fiber, but nothing that works against it either.')}</p>`;
  html += `<button class="btn full acc" data-act="logFood">${T('Add to my food log')}</button>`;
  if (r.dataSource) html += `<p class="xs mut" style="margin-top:8px">${T('Product data:')} ${esc(r.dataSource)}${r.barcode ? ' · ' + esc(r.barcode) : ''}</p>`;
  html += '</div>';
  if (r.additives.length) html += `<div class="card">${head('flask', 'Additive Decoder')}<p class="mut sm">${T('Specific additives in this food, and what research says about them.')}</p>${r.additives.map(a => `<hr class="d"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b>${T(a.name)}</b>${pill(D.additives.levels[a.level] || a.level, a.level === 'concern' ? 'p-bad' : a.level === 'watch' ? 'p-ok' : 'p-good')}</div><p class="mut xs" style="margin:4px 0">${T(a.what)}</p><p class="sm">${T(a.finding)}</p><span class="badge ${evClass(a.evidence)}">${T(evLabel(a.evidence))}</span>${(a.sources || []).map(id => GB().sources[id]).filter(Boolean).map(s => `<div>${extLink(s.url, s.title)}</div>`).join('')}`).join('')}</div>`;
  const sw = swapsFor(r);
  if (sw.length) html += `<div class="card">${head('refresh', 'Smart Swap')}<p class="mut sm">${T('Same craving, happier gut.')}</p>${sw.map((w, i) => `${i ? '<hr class="d">' : ''}<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0"><span class="mut">${T(w.from)}</span><span class="p-acc">${ic('arrow')}</span><b>${T(w.to)}</b></div><p class="sm">${T(w.why)}</p>${w.checked && w.checked.recognized ? pill(verdict(w.checked), lvClass(level(w.checked))) : ''}<br><button class="lnk" data-act="trySwap" data-c="${esc(w.check)}">${T('Check the swap')}${ic('chev')}</button>`).join('')}</div>`;
  const ids = compoundsFor(r.tags, r.compounds);
  if (ids.length) html += `<div class="card">${head('brain', 'Gut-brain connection')}${ids.map(id => { const c = compound(id); return bul(c.good ? 'check' : 'alert', c.good ? 'p-good' : 'p-bad', `<b>${T(c.name)}</b><br><span class="mut xs">${T(c.short)}</span>`, true); }).join('')}
    <button class="btn full acc" data-act="watch" data-ids="${ids.join(',')}" data-food="${esc(r.name)}">${T('Watch how it reaches your brain')}</button><button class="btn full sec" data-act="seeResearch" data-meal="${esc(r.matchedFoods.join(', '))}">${T('See the research')}</button></div>`;
  box.insertAdjacentHTML('beforeend', html);
  const tgt = clearFirst ? box.firstElementChild : (box.children[1] || box.firstElementChild); tgt && tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
ACT.logFood = el => { if (!lastReport) return; S.addFood(logEntry(lastReport, lastSource)); toast('Logged! Your microbes say thanks.'); el.disabled = true; el.textContent = t('Added to your log'); };
ACT.trySwap = el => { $('#fname').value = el.dataset.c; showReport(analyzeName(el.dataset.c), 'text', true); };
ACT.watch = el => { try { sessionStorage.setItem('gf.path', JSON.stringify({ ids: el.dataset.ids.split(','), food: el.dataset.food })); } catch (e) {} go('pathway'); };
ACT.seeResearch = el => { try { sessionStorage.setItem('gf.meal', el.dataset.meal); } catch (e) {} go('brain'); };

// ------------------------------------------------------------ gut-brain tab (GutBrainActivity)
let gbReport = null;
V.brain = main => {
  const res = result(), ans = S.answers(), teen = underage();
  let habits = over('Your habits and your brain');
  if (!res) habits += `<div class="card"><p>${T('Take the survey to see how your habits affect your gut-brain axis.')}</p></div>`;
  else {
    habits += habitsStatus(res).map(h => `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><b style="font-size:17px">${T(h.info.name)}</b>${pill(h.risk ? 'Worth working on' : 'Doing well', h.risk ? 'p-bad' : 'p-good')}</div><p class="sm" style="margin-top:8px">${T(h.risk ? h.info.risk : h.info.good)}</p>${teen && h.info.teen ? `<p class="sm p-acc" style="font-weight:600">${T(h.info.teen)}</p>` : ''}${h.risk ? `<span class="badge ${evClass(h.info.evidence)}">${T(evLabel(h.info.evidence))}</span>${srcList(h.info.sources)}` : ''}</div>`).join('');
    if (teen) habits += `<div class="card">${head('info', 'Need to talk to someone?')}<p class="sm">${T(GB().teenHelp)}</p></div>`;
    else { const subs = substances(ans); if (subs.length) habits += `<div class="card">${head('alert', 'Substance use and your gut')}${subs.map(s => `<b>${T(s.name)}</b><p class="sm">${T(s.text)}</p><span class="badge ${evClass(s.evidence)}">${T(evLabel(s.evidence))}</span>${srcList(s.sources)}`).join('<hr class="d">')}<p class="sm" style="font-weight:600;margin-top:10px">${T(GB().helpline)}</p></div>`; }
  }
  const w = GB().wholeDiet;
  main.className = '';
  main.innerHTML = title('Gut-Brain', 'How what you eat and do reaches your brain, with the research behind it.') +
    `<div class="card menu">${mi('pulse', 'Watch food reach your brain', 'An animated walk through each step', '#pathway')}${mi('flask', 'Research library', 'New studies, checked by our team', '#research')}</div>
    <div class="hero">${head('pulse', 'How your gut talks to your brain')}<p style="color:#ddd">${T(GB().intro)}</p><div style="color:#ccc">${srcList(GB().introSources)}</div></div>
    <form class="card" id="gbf">${head('plate', 'Analyze a meal')}<p class="mut sm">${T('List the ingredients, like "salmon, spinach, brown rice, olive oil".')}</p><input class="fld" id="gbmeal" placeholder="${T('Ingredients in your meal')}" autocomplete="off"><div class="row" style="margin-top:10px"><button class="btn acc" type="submit">${T('Analyze')}</button><a class="btn sec" href="#food-photo">${T('Use a photo')}</a></div></form>
    <div id="gbres"></div>` + habits +
    `<div class="card">${head('leaf', w.title)}<p>${T(w.text)}</p><span class="badge p-good">${T(evLabel('strong'))}</span>${srcList(w.sources)}</div>` +
    over('Compound library') + Object.keys(GB().compounds).map(id => compoundCard(id, false)).join('') +
    `<p class="foot">${T("This tab explains research for learning. It can't diagnose anything or replace a doctor. Evidence labels show how sure scientists are about each link.")}</p>`;
  $('#gbf').onsubmit = e => { e.preventDefault(); analyzeMeal($('#gbmeal').value); };
  let meal = null; try { meal = sessionStorage.getItem('gf.meal'); sessionStorage.removeItem('gf.meal'); } catch (e) {}
  if (meal) { $('#gbmeal').value = meal; analyzeMeal(meal); }
};
function analyzeMeal(meal) {
  if (!meal.trim()) return toast('Type your ingredients first');
  const box = $('#gbres'), r = analyzeName(meal); gbReport = r;
  if (!r.recognized) { box.innerHTML = `<div class="card">${head('', "I couldn't find those ingredients")}<p>${T('Try simpler names, like "chicken, rice, broccoli". You can also browse the compound library below.')}</p></div>`; return; }
  const ids = compoundsFor(r.tags, r.compounds), v = gbVerdict(ids);
  box.innerHTML = `<div class="card" style="border-color:var(--ink)"><p style="font-weight:700">${esc(f('Found: {0}', r.matchedFoods.map(t).join(', ')))}</p>${pill(v, lvClass(gbLevel(v)))}<p class="mut sm" style="margin-top:10px">${ids.length ? esc(f(ids.length === 1 ? '{0} compound found. Tap a card to see the research.' : '{0} compounds found. Tap a card to see the research.', ids.length)) : T("None of the compounds in the app's research library were found in this meal.")}</p><button class="btn sec full" data-act="logGb">${T('Add this meal to my food log')}</button></div>` + ids.map((id, i) => compoundCard(id, i === 0)).join('');
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
ACT.logGb = el => { if (!gbReport) return; S.addFood(logEntry(gbReport, 'gut-brain')); toast('Logged! Your microbes say thanks.'); el.disabled = true; el.textContent = t('Added to your log'); };

// ------------------------------------------------------------ food to brain animation (PathwayActivity + PathwayView)
V.pathway = main => {
  let p = null; try { p = JSON.parse(sessionStorage.getItem('gf.path') || 'null'); sessionStorage.removeItem('gf.path'); } catch (e) {}
  const ids = p && p.ids && p.ids.length ? p.ids.filter(compound) : Object.keys(GB().compounds), food = p && p.food;
  main.innerHTML = title(food ? f('How {0} reaches your brain', food) : 'How food reaches your brain', 'Tap the animation to pause it.') +
    (ids.length > 1 ? `<div class="chips">${ids.map((id, i) => `<button class="chip ${i ? '' : 'on'}" data-act="pway" data-id="${id}">${T(compound(id).messenger || compound(id).name)}</button>`).join('')}</div>` : '') + `<div id="pbody"></div>`;
  const show = id => {
    if (animStop) animStop();
    const c = compound(id), msg = c.messenger || 'Messengers', col = c.good ? 'var(--acc)' : 'var(--bad)';
    const labels = ['Food', 'Gut', msg, 'Brain'], icons = ['plate', 'gut', 'pulse', 'brain'];
    const st = [['plate', '1. You eat it', t('Found in:') + ' ' + t(c.foods)], ['gut', '2. In your gut', t(c.gut)], ['pulse', '3. ' + t(msg), t(c.route)], ['brain', '4. In your brain', t(c.brain)]];
    $('#pbody').innerHTML = `<div class="hero" id="panim" style="cursor:pointer">${head(c.good ? 'check' : 'alert', c.name)}<svg class="path" id="psvg" viewBox="0 0 320 330" width="100%" style="max-width:420px;display:block;color:#fff" role="img" aria-label="${esc(labels.map(t).join(', '))}">
      <line x1="44" y1="35" x2="44" y2="295" stroke="#333" stroke-width="4" stroke-linecap="round"/><line id="pline" x1="44" y1="35" x2="44" y2="35" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
      ${labels.map((l, i) => `<g id="pn${i}"><circle cx="44" cy="${35 + i * 86.7}" r="25" fill="#151515" stroke="#333" stroke-width="2"/><g transform="translate(32 ${23 + i * 86.7})" style="color:#888"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[icons[i]]}"/></svg></g><text x="84" y="${41 + i * 86.7}" fill="#888">${esc(t(l))}</text></g>`).join('')}
      <circle id="pdot" cx="44" cy="35" r="9" fill="${col}"/><text id="ppause" x="300" y="20" text-anchor="end" fill="#888" style="font-size:12px;display:none">${T('Paused')}</text></svg></div>` +
      st.map((s, i) => `<div class="card step" id="ps${i}">${head(s[0], s[1])}<p>${esc(s[2])}</p></div>`).join('') +
      `<div class="card">${head('book', 'How sure are scientists?')}<span class="badge ${evClass(c.evidence)}">${T(evLabel(c.evidence))}</span>${srcList(c.sources)}<p class="foot" style="margin:10px 0 0">${T("This shows how scientists think the gut and brain are connected. It's a simplified picture, not medical advice.")}</p></div>`;
    const accCol = c.good ? (getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#12b35a') : '#ff7b72';
    const STEP = 2600, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start = performance.now(), pausedAt = reduce ? start + 3 * STEP : -1, raf = 0, last = -1;
    const frame = now => {
      const n = pausedAt >= 0 ? pausedAt : now, p = ((n - start) % (STEP * 4)) / STEP, tr = Math.min(3, p), y = 35 + tr * 86.7, stage = Math.floor(tr + .02);
      const dot = $('#pdot'); if (!dot) return;
      dot.setAttribute('cy', y); dot.style.opacity = tr < 3 ? 1 : 0; $('#pline').setAttribute('y2', y);
      for (let i = 0; i < 4; i++) { const g = $('#pn' + i), on = i <= stage; g.children[0].setAttribute('fill', on ? accCol : '#151515'); g.children[0].setAttribute('stroke', on ? 'transparent' : '#333'); g.children[1].style.color = on ? '#0a0a0a' : '#888'; g.children[2].setAttribute('fill', on ? '#fff' : '#888'); g.children[2].style.fontSize = i === stage ? '17px' : '15px'; }
      if (stage !== last) { last = stage; for (let i = 0; i < 4; i++) { const sc = $('#ps' + i); sc && sc.classList.toggle('now', i === stage); } }
      $('#ppause').style.display = pausedAt < 0 || reduce ? 'none' : '';
      if (pausedAt < 0) raf = requestAnimationFrame(frame);
    };
    $('#panim').onclick = () => { const now = performance.now(); if (pausedAt < 0) { pausedAt = now; } else { start += now - pausedAt; pausedAt = -1; raf = requestAnimationFrame(frame); } frame(now); };
    raf = requestAnimationFrame(frame);
    animStop = () => cancelAnimationFrame(raf);
  };
  ACT.pway = el => { main.querySelectorAll('[data-act=pway]').forEach(c => c.classList.toggle('on', c === el)); show(el.dataset.id); };
  show(ids[0]);
};

// ------------------------------------------------------------ my gut this week (ExplainActivity)
const HABITS = [['Fermented foods', 's2q3', true, ['fermented']], ['Fruits and vegetables', 's2q6', true, ['fruit_veg']], ['Beans, lentils and nuts', 's2q7', true, ['legume_nut']], ['Added sugar and juice', 's2q4', false, ['added_sugar', 'juice']], ['Artificial sweeteners', 's2q5', false, ['sweetener']], ['Diet products', 's2q9', false, ['diet_product']], ['Saturated fat and fried food', 's2q8', false, ['sat_fat', 'fried']], ['Fast and processed food', 's2q10', false, ['processed']], ['Alcohol', 's1q7', false, ['alcohol']]];
const dayIdx = (time, now) => Math.floor((now - time) / DAY);
const daysWith = (foods, tags, now) => new Set(foods.filter(fd => (fd.tags || []).some(x => tags.includes(x))).map(fd => dayIdx(fd.time, now))).size;
const goodPts = d => d >= 6 ? 5 : d >= 4 ? 3 : d >= 2 ? 2 : d === 1 ? 1 : 0, badPts = d => d >= 6 ? 0 : d >= 4 ? 1 : d >= 2 ? 2 : 3, alcPts = d => d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 1 : 0;
function historyCard() {
  const h = S.history(); if (!h.length) return '';
  return `<div class="card">${head('', 'Score history')}${h.slice(-10).reverse().map(x => `<div class="kv"><span>${esc(fmtDate(x.time, { month: 'short', day: 'numeric', year: 'numeric' }))}</span><b>${x.total} / 89 <span class="mut xs" style="font-weight:500">(${T(x.type === 'update' ? 'updated answers' : 'full survey')})</span></b></div>`).join('')}</div>`;
}
V.mygut = main => {
  const now = Date.now(), week = S.recentFoods(7, now), res = result();
  if (!week.length) { main.innerHTML = title('My gut this week', "Based on the foods you've logged in the last 7 days.") + `<div class="card">${head('info', 'Nothing logged yet')}<p class="mut sm">${T('Emptier than the fridge on a Sunday night.')}</p><p>${T('Use "Check a food" and tap "Add to my food log". The more you log, the more this page can tell you.')}</p><a class="btn acc full" href="#food">${T('Check a food')}</a></div>` + historyCard(); return; }
  let g = 0, o = 0, e = 0; const plants = new Set(), days = new Set();
  week.forEach(fd => { fd.level > 0 ? g++ : fd.level === 0 ? o++ : e++; (fd.plants || []).forEach(p => plants.add(p)); days.add(dayIdx(fd.time, now)); });
  const upf = daysWith(week, ['processed'], now);
  // DI-GM
  const info = D.foods.digm, ft = D.foods.digmFromTags, byC = {};
  week.forEach(fd => { const cs = new Set(fd.digm || []); (fd.tags || []).forEach(x => ft[x] && cs.add(ft[x])); cs.forEach(c => (byC[c] = byC[c] || new Set()).add(dayIdx(fd.time, now))); });
  let gh = 0, gt = 0, lo = 0, lt = 0; const dl = [];
  for (const [k, c] of Object.entries(info)) {
    const d = byC[k] ? byC[k].size : 0; let ok;
    if (c.good) { gt++; ok = d >= 1; ok && gh++; } else { lt++; ok = d <= 2; ok && lo++; }
    const det = c.good ? (d === 0 ? t('not yet this week') : f(d === 1 ? '{0} day' : '{0} days', d)) : f(d === 1 ? '{0} day' : '{0} days', d) + (ok ? '' : ' ' + t('(try 2 or fewer)'));
    dl.push(bul(ok ? 'check' : c.good ? 'dot' : 'x', ok ? 'p-good' : c.good ? 'p-mut' : 'p-bad', esc(t(c.label)) + ' · ' + esc(det), true));
  }
  // gut-brain this week
  const gd = {};
  week.forEach(fd => compoundsFor(fd.tags || [], fd.compounds || []).forEach(id => (gd[id] = gd[id] || new Set()).add(dayIdx(fd.time, now))));
  const gids = compoundsFor([], Object.keys(gd));
  const gline = id => esc(t(compound(id).name)) + ' · ' + esc(f(gd[id].size === 1 ? '{0} day' : '{0} days', gd[id].size));
  const help = gids.filter(id => compound(id).good), harm = gids.filter(id => !compound(id).good);
  // habits vs survey
  let proj = 0; const enough = days.size >= 3;
  const hab = HABITS.map(([lab, item, good, tags]) => {
    const d = daysWith(week, tags, now), it = res && res.items.find(x => x.id === item); if (!it) return '';
    const est = good ? goodPts(d) : item === 's1q7' ? alcPts(d) : badPts(d); if (enough) proj += est - it.points;
    const [tr, cls] = est > it.points ? ['Better than your survey answer', 'p-good'] : est < it.points ? [good ? 'Less than your survey answer' : 'More than your survey answer', 'p-bad'] : ['Same as your survey answer', 'p-mut'];
    return `<div style="margin:10px 0"><b>${T(lab)} · ${esc(f('{0} of 7 days', d))}</b><div class="sm ${cls}">${T(tr)}</div></div>`;
  }).join('');
  let projHtml = '';
  if (res) {
    if (enough) { const pv = Math.max(0, Math.min(res.max, res.total + proj)), c = category(pv); projHtml = `<div class="hero">${head('pulse', 'If you keep eating like this')}<div class="score">${ring(pv, res.max, 'var(--acc)', 96, true)}<div><div class="mut sm">${esc(f('Estimated score (survey score: {0})', res.total))}</div><div class="big">${T(c.label)}</div></div></div><p class="mut sm" style="margin-top:12px">${T('This swaps your survey\'s diet answers for what you actually logged. If it looks right, use "Update my answers" to make it official.')}</p><a class="btn sec" href="#survey-update">${T('Update my answers')}</a></div>`; }
    else projHtml = `<div class="card">${head('pulse', 'If you keep eating like this')}<p>${esc(f('Log foods on at least 3 different days to see an estimated score ({0} so far).', days.size))}</p></div>`;
  }
  main.innerHTML = title('My gut this week', "Based on the foods you've logged in the last 7 days.") +
    `<div class="card">${head('plate', f('{0} foods on {1} of 7 days', week.length, days.size))}<div class="stats"><div class="stat"><b class="p-good">${g}</b><span class="mut xs">${T('great')}</span></div><div class="stat"><b class="p-ok">${o}</b><span class="mut xs">${T('okay')}</span></div><div class="stat"><b class="p-bad">${e}</b><span class="mut xs">${T('go easy')}</span></div></div></div>
    <div class="card">${head('alert', f('Ultra-processed food: {0} of 7 days', upf))}${upf > 3 ? `<p class="p-bad" style="font-weight:600">${esc(f('More than {0} days this week.', 3))}</p><p class="sm">${T('In the Dys-R study, eating ultra-processed food more than 3 times a week was linked to a higher risk of an unbalanced gut. Try swapping one packaged snack for fruit or nuts.')}</p>` : `<p class="p-good" style="font-weight:600">${T('Within the Dys-R limit of 3 days a week.')}</p>`}</div>
    <div class="card">${head('leaf', f('Plant variety: {0} of {1}', plants.size, 30))}${bar(plants.size, 30)}<p class="mut sm">${T('In the American Gut Project, people who ate more than 30 different plant foods a week had more diverse gut bacteria than people who ate 10 or fewer.')}</p>${plants.size >= 30 ? `<p class="p-good" style="font-weight:600">${T('30 plants! Your gut bacteria are writing you a thank-you note.')}</p>` : ''}${plants.size ? `<p class="sm">${esc([...plants].map(t).join(', '))}</p>` : ''}</div>
    <div class="card">${head('check', f('DI-GM checklist: {0} of {1}', gh + lo, gt + lt))}${bar(gh + lo, gt + lt)}<p class="mut xs">${esc(f('{0} of {1} gut-friendly foods eaten · {2} of {3} foods to limit kept low. Based on the Dietary Index for Gut Microbiota, built from 106 studies (simplified weekly version).', gh, gt, lo, lt))}</p>${dl.join('')}</div>
    <div class="card">${head('brain', 'Gut-brain this week')}${!gids.length ? `<p class="sm">${T('None of your logged foods matched the gut-brain research library yet.')}</p>` : (help.length ? `<p class="p-good" style="font-weight:700;margin:6px 0">${T('Helping your gut-brain axis')}</p>${help.map(id => bul('check', 'p-good', gline(id), true)).join('')}` : '') + (harm.length ? `<p class="p-bad" style="font-weight:700;margin:10px 0 6px">${T('Working against it')}</p>${harm.map(id => bul('alert', 'p-bad', gline(id), true)).join('')}` : '') + `<a class="btn sec full" href="#brain">${T('See the research')}</a>`}</div>
    ${res ? `<div class="card">${head('chart', 'Compared with your survey')}<p class="mut sm">${T('Days this week you logged a food with each habit.')}</p>${hab}</div>` : ''}${projHtml}
    <div class="card">${head('clock', 'Recent foods')}${week.slice(0, 20).map(fd => `<div class="bul"><span class="pill ${lvClass(fd.level)}" style="padding:0;background:none"></span><span><b>${esc(fd.name)}</b><br><span class="mut xs">${esc(fmtDate(fd.time, { weekday: 'short', month: 'short', day: 'numeric' }))} · ${T(fd.verdict)}</span></span></div>`).join('')}<a class="btn acc full" href="#food">${T('Check a food')}</a></div>` +
    historyCard() + `<p class="foot">${T("These are estimates based on what you log. They're for learning, not a medical diagnosis. See Sources on the home screen for the research behind them.")}</p>`;
};

// ------------------------------------------------------------ caffeine (Caffeine.java + CaffeineActivity)
const DRINKS = [['Coffee, 12 oz', 150, 0], ['Espresso shot', 64, 0], ['Iced coffee drink, 16 oz', 165, 0], ['Black tea, 12 oz', 71, 0], ['Green tea, 12 oz', 37, 0], ['Matcha latte, 12 oz', 80, 0], ['Soda, 12 oz', 40, 0], ['Energy drink, 16 oz', 160, 1], ['Energy shot', 200, 1], ['Pre-workout scoop', 200, 1]];
const Caf = {
  log: () => S.get('caffeine', []),
  add(name, mg, energy) { const cut = Date.now() - 90 * DAY; S.set('caffeine', Caf.log().concat({ time: Date.now(), name, mg, energy: !!energy }).filter(x => x.time >= cut)); },
  remove(time) { S.set('caffeine', Caf.log().filter(x => x.time !== time)); },
  range(ago) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ago); const s = d.getTime(); d.setDate(d.getDate() + 1); return [s, d.getTime()]; },
  total(ago) { const [a, b] = Caf.range(ago); return Caf.log().filter(x => x.time >= a && x.time < b).reduce((s, x) => s + x.mg, 0); },
  limit: () => underage() ? 100 : 400
};
V.caffeine = main => {
  const teen = underage(), lim = Caf.limit(), today = Caf.total(0), [t0] = Caf.range(0), todays = Caf.log().filter(x => x.time >= t0);
  const col = today > lim ? 'var(--bad)' : today > lim * .75 ? 'var(--ok)' : 'var(--acc)';
  const stat = today === 0 ? t('Nothing logged today.') + ' ' + t('Running on pure vibes.') : today > lim ? 'Over the daily limit. Too much caffeine can cause a racing heart, anxiety, an upset stomach and poor sleep.' : today > lim * .75 ? 'Close to the daily limit.' : 'Within the daily limit.';
  const late = todays.some(x => new Date(x.time).getHours() >= 16), energy = todays.some(x => x.energy);
  const ids = ['fda_caffeine', 'aap2011', 'drake2013'];
  main.innerHTML = title('Caffeine tracker', teen ? 'Teens should have no more than 100 mg a day.' : 'Most adults should stay under 400 mg a day.') +
    `<div class="hero"><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><b style="font:800 52px 'Inter Tight',Inter,sans-serif;letter-spacing:-.03em">${today}</b><span class="mut">${esc(f('mg of {0} mg today', lim))}</span></div>${bar(today, lim, col)}<p style="color:#ddd">${T(stat)}</p>${late ? bul('clock', 'p-ok', 'You had caffeine after 4 PM. In a sleep study, caffeine even 6 hours before bed cut sleep by about an hour.') : ''}${energy && teen ? bul('alert', 'p-bad', "Pediatricians say energy drinks have no place in kids' and teens' diets.") : ''}</div>` +
    over('Add a drink') + `<div class="card"><p class="mut xs">${T('Typical amounts. Drinks vary a lot, so check the label when you can.')}</p><div class="chips">${DRINKS.map((d, i) => `<button class="chip" data-act="addDrink" data-i="${i}">${T(d[0])} · ${d[1]} mg</button>`).join('')}</div><button class="lnk" data-act="customDrink">${T('Enter a different amount')}${ic('chev')}</button></div>` +
    over('Last 7 days') + `<div class="card">${[6, 5, 4, 3, 2, 1, 0].map(i => { const mg = Caf.total(i), lab = i === 0 ? t('Today') : new Date(Caf.range(i)[0]).toLocaleDateString(LOC[I18N.lang], { weekday: 'short' }); return `<div style="display:grid;grid-template-columns:56px minmax(0,1fr) 70px;gap:10px;align-items:center"><span class="mut xs">${esc(lab)}</span>${bar(mg, Math.max(lim, 1), mg > lim ? 'var(--bad)' : 'var(--ink)')}<span class="xs" style="text-align:right">${mg} mg</span></div>`; }).join('')}</div>` +
    (todays.length ? over("Today's drinks") + `<div class="card menu">${todays.slice().reverse().map(x => `<button class="mi" data-act="rmDrink" data-t="${x.time}" data-n="${esc(x.name)}"><span class="ic">${ic('clock')}</span><span><b>${T(x.name)} · ${x.mg} mg</b><span class="mut">${esc(new Date(x.time).toLocaleTimeString(LOC[I18N.lang], { hour: 'numeric', minute: '2-digit' }))}</span></span><span class="go">${ic('x')}</span></button>`).join('')}</div>` : '') +
    over('Caffeine, your gut and your brain') + `<div class="card">${bul('brain', 'p-acc', "Caffeine blocks adenosine, a chemical that makes you feel sleepy. That's why it wakes you up, and why late caffeine hurts sleep.")}${bul('gut', 'p-acc', 'Too much can upset your stomach. Coffee and tea also contain polyphenols that gut bacteria use.')}${bul('pulse', 'p-ok', 'Too much caffeine in teens can cause a racing heart, anxiety and sleep problems.')}${srcList(ids)}</div>`;
};
ACT.addDrink = el => { const d = DRINKS[+el.dataset.i]; Caf.add(d[0], d[1], d[2]); toast(f('Added {0} mg', d[1])); render(); };
ACT.customDrink = () => modal('How much caffeine?', `<input class="fld" id="cmg" type="number" inputmode="numeric" min="5" max="600" step="5" value="50"> <span class="mut">mg</span>`, [['Add', () => { const mg = Math.round(+$('#cmg').value); if (!(mg > 0)) return false; Caf.add('Other drink', mg, false); setTimeout(render); }, 'acc'], ['Cancel']]);
ACT.rmDrink = el => modal('Remove this drink?', `<p>${T(el.dataset.n)}</p>`, [['Remove', () => { Caf.remove(+el.dataset.t); render(); }, 'acc'], ['Cancel']]);

// ------------------------------------------------------------ student mode (StudentActivity)
const LUNCHES = [['Pizza', 'pizza'], ['Chicken nuggets', 'chicken nuggets'], ['Burger', 'burger'], ['Salad bar', 'salad, chickpeas and carrots'], ['Sandwich', 'sandwich'], ['Tacos', 'tacos'], ['Mac and cheese', 'mac and cheese'], ['Fries', 'french fries'], ['Fruit cup', 'fruit'], ['Chips', 'chips'], ['Milk', 'milk'], ['Chocolate milk', 'milk and chocolate bar'], ['Yogurt parfait', 'yogurt and granola'], ['Rice bowl', 'white rice, chicken and vegetables']];
V.student = main => {
  main.innerHTML = `<div class="hero" style="padding:26px"><h2 style="font-size:34px">${T('Student Mode')}</h2><p style="color:#ddd;margin-top:8px">${T('Eat for focus, steady energy and a calmer stomach during the school day.')}</p></div>` +
    over('Check your school lunch') + `<div class="card"><p class="mut sm">${T("Tap what's on your tray to see how it does for your gut, plus a Smart Swap.")}</p><div class="chips">${LUNCHES.map(l => `<button class="chip" data-act="lunch" data-q="${esc(l[1])}">${T(l[0])}</button>`).join('')}</div><a class="btn sec full" href="#food-photo">${T('Snap your tray instead')}</a></div>` +
    over('Exam week') + `<div class="card">${head('brain', 'Food and habits for focus')}<p class="mut sm">${T('What research says, with how sure scientists are. Tap any card for the details.')}</p></div>` + ['omega3', 'fiber_scfa', 'polyphenols', 'added_sugar'].filter(compound).map(id => compoundCard(id, false)).join('') +
    `<div class="card">${head('clock', 'Sleep beats an all-nighter')}${bul('check', 'p-good', "Stop caffeine at least 6 hours before bed. In a sleep study, caffeine even 6 hours before bed cut sleep by about an hour, and people didn't notice.")}${bul('x', 'p-bad', "Skip energy drinks. Pediatricians say they have no place in teens' diets.")}${srcList(['drake2013', 'aap2011'])}<a class="btn sec full" href="#caffeine">${T('Open the caffeine tracker')}</a></div>` +
    over('Stress and your gut') + `<div class="card">${head('gut', 'Your gut and brain talk both ways')}<p>${T('The gut-brain axis runs in both directions. Stress can change digestion, which is why some people get a nervous stomach before a test.')}</p>${srcList(['cryan2019'])}<button class="btn acc full" data-act="breathe">${T('1-minute breathing break')}</button></div>` +
    `<div class="card">${head('user', 'Need to talk to someone?')}<p>${T(GB().teenHelp || 'Talk to a parent, school counselor or doctor you trust.')}</p></div>`;
};
ACT.lunch = el => checkText(el.dataset.q);
ACT.breathe = () => {
  const m = modal('Breathing break', `<div class="breath" id="bc"></div><p class="mut" id="bl" style="text-align:center"></p>`, [['Close']]);
  const start = performance.now(); let run = true;
  const tick = () => {
    if (!run || !$('#bc')) return; const ms = performance.now() - start, c = $('#bc');
    if (ms >= 60000) { c.textContent = t('Done'); c.style.transform = 'scale(1)'; $('#bl').textContent = t('Nice work. Notice how you feel.'); return; }
    const cyc = ms % 10000, inn = cyc < 4000, fr = inn ? cyc / 4000 : 1 - (cyc - 4000) / 6000;
    c.style.transform = `scale(${.7 + .3 * fr})`; c.textContent = t(inn ? 'Breathe in' : 'Breathe out'); $('#bl').textContent = f('{0} seconds left', Math.floor((60000 - ms) / 1000));
    requestAnimationFrame(tick);
  };
  m.addEventListener('closed', () => run = false); tick();
};

// ------------------------------------------------------------ research library (Research.java + ResearchActivity)
V.research = async main => {
  main.innerHTML = title('Research library', "New studies are found on PubMed every day. Our team checks each one before it's marked as verified.") +
    `<div class="card">${head('info', 'How this works')}${bul('search', 'p-acc', 'Every morning, our research sheet searches PubMed for new reviews and clinical trials on the gut, diet and the brain.')}${bul('check', 'p-good', "A team member writes a plain-English takeaway, and a second team member checks it. Then it's verified.")}${bul('alert', 'p-ok', 'New studies show up first as "Not yet reviewed". Treat those as news, not advice.')}</div>
    <p class="mut xs" id="rstat"></p><button class="btn sec full" data-act="rload">${T('Check for new research')}</button><div id="rbody"></div>`;
  const cached = LS.get('gf.research', null);
  if (cached) showFeed(cached.feed, cached.at);
  if (!cached || Date.now() - cached.at > 12 * 3600e3) loadFeed(!cached);
};
async function loadFeed(progress) {
  const st = $('#rstat'); if (progress && st) st.textContent = t('Checking for new research...');
  try {
    const feed = await (await fetch(RESEARCH_URL + '?action=research')).json();
    if (!feed.ok) throw new Error('feed error');
    LS.set('gf.research', { feed, at: Date.now() }); if (current === 'research') showFeed(feed, Date.now());
  } catch (e) {
    const s = $('#rstat'); if (!s) return;
    s.textContent = LS.get('gf.research', null) ? t("Showing saved research. Couldn't check for new studies right now.") : t(ON_CLAUDE ? "The live research feed can't connect from inside Claude. It works in the Android app and on the full website. Every study the app already uses is in Sources." : "Couldn't load the research feed. Check your internet connection and try again.");
  }
}
ACT.rload = () => loadFeed(true);
function showFeed(feed, at) {
  const body = $('#rbody'); if (!body) return;
  $('#rstat').textContent = f('Updated {0}', fmtDate(at));
  const meta = s => [s.journal, s.year, s.type && t(s.type)].filter(Boolean).map(String).join(' · ');
  const take = s => { const tk = s.takeaway || {}; return tk[I18N.lang] || tk.en || ''; };
  const ver = (feed.verified || []).slice().reverse(), byTopic = {};
  ver.forEach(s => (byTopic[s.topic || 'Other'] = byTopic[s.topic || 'Other'] || []).push(s));
  body.innerHTML = over('Verified by our team') + (ver.length ? Object.entries(byTopic).map(([tp, list]) => `<h3 style="font-size:17px;margin:14px 4px 8px">${esc(tp)}</h3>` + list.map(s => `<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="p-good" style="display:flex;gap:4px;align-items:center;font-weight:700;font-size:13px">${ic('check')}${T('Verified')}</span><span class="badge ${evClass(s.evidence)}">${T(evLabel(s.evidence))}</span></div><p style="font-weight:700;font-size:17px;margin:8px 0 4px">${esc(take(s))}</p><p class="mut xs" style="margin:0">${esc(s.title)}</p><p class="mut xs">${esc(meta(s))}</p>${extLink(s.link, 'Read the study')}</div>`).join('')).join('') : `<div class="card"><p class="mut sm">${T('No verified studies yet. Our team is reviewing the first ones.')}</p></div>`) +
    over('New, not yet reviewed') + ((feed.newStudies || []).length ? `<div class="card">${feed.newStudies.slice(0, 20).map((s, i) => `${i ? '<hr class="d">' : ''}<span class="badge p-ok">${T('Not yet reviewed')}</span><p style="font-weight:600;margin:6px 0 2px">${esc(s.title)}</p><p class="mut xs" style="margin:0">${esc(meta(s))}</p>${extLink(s.link, 'Read on PubMed')}`).join('')}</div>` : `<div class="card"><p class="mut sm">${T('Nothing new right now.')}</p></div>`);
}

// ------------------------------------------------------------ sources (SourcesActivity)
V.sources = main => {
  const d = D.sources;
  main.innerHTML = title('Where our data comes from', d.intro) + `<div class="card menu">${mi('flask', 'Research library', 'New studies found daily, checked by our team', '#research')}</div>` +
    d.groups.map(g => over(g.title) + g.sources.map(s => `<div class="card"><h3 class="h" style="font-size:17px">${T(s.title)}</h3><p class="mut xs">${esc(s.citation)}</p><p class="sm">${T('How we use it:')} ${T(s.usedFor)}</p>${s.url ? extLink(s.url, 'Open source') : ''}</div>`).join('')).join('') +
    over('Gut-brain research') + `<p class="mut sm">${T('Used in the Gut-Brain tab. Universities and research institutes are named in each citation.')}</p>` +
    Object.values(GB().sources).map(s => `<div class="card"><h3 class="h" style="font-size:16px">${esc(s.title)}</h3><p class="mut xs">${esc(s.citation)}</p>${extLink(s.url, 'Open source')}</div>`).join('') + `<p class="foot">${T(d.note)}</p>`;
};

// ------------------------------------------------------------ doctor/parent report (ReportActivity + HealthReport)
function reportData() {
  const acc = Acc.current(), r = result(), ans = S.answers(), now = Date.now(), m = S.recentFoods(30, now), plants = new Set(), wk = S.recentFoods(7, now), wkPlants = new Set();
  m.forEach(x => (x.plants || []).forEach(p => plants.add(p))); wk.forEach(x => (x.plants || []).forEach(p => wkPlants.add(p)));
  const lv = [0, 0, 0]; m.forEach(x => lv[x.level > 0 ? 0 : x.level === 0 ? 1 : 2]++);
  return { acc, r, ans, m, plants, wkPlants, lv, upf: daysWith(m, ['processed'], now), caf: [0, 1, 2, 3, 4, 5, 6].map(i => Caf.total(i)), hist: S.history() };
}
V.report = main => {
  main.innerHTML = title('Doctor/Parent Report', 'A one-tap PDF summary to bring to an appointment or show a parent.') +
    `<div class="card">${head('book', "What's in it")}${bul('check', 'p-good', 'Your gut health score, what it means, and how it has changed')}${bul('check', 'p-good', "The areas to work on and what's going well")}${bul('check', 'p-good', 'Food patterns from the last 30 days, including plant variety and ultra-processed food')}${bul('check', 'p-good', 'Caffeine from the last 7 days, if you track it')}${bul('check', 'p-good', 'All of your survey answers, including symptoms and conditions')}</div>
    <div class="card">${head('lock', 'Private by design')}<p>${T("The PDF is made in this browser and isn't uploaded anywhere. It includes your name and health answers, so only send it to people you trust.")}</p></div>
    <button class="btn full acc" data-act="pdf">${ic('download')}${T('Download PDF')}</button><button class="btn full sec" data-act="copyRep">${T('Copy as text')}</button><p class="mut sm" id="rpst" role="status"></p>`;
};
function reportLines() {
  const d = reportData(), L = [];
  const H = s => L.push(['h', s]), P = s => L.push(['p', s]), B = s => L.push(['b', s]);
  L.push(['t', t('Gut Health Summary')]); P(`${d.acc.name} · ${fmtDate(Date.now())}`);
  if (d.r) { const c = category(d.r.total); H(t('Gut health score')); P(`${d.r.total} / ${d.r.max} · ${t(c.label)}`); if (d.hist.length >= 2) P(t('Previous scores') + ': ' + d.hist.slice(-6).map(h => `${fmtDate(h.time, { month: 'short', day: 'numeric' })}: ${h.total}`).join(', '));
    const it = d.r.items.filter(i => i.max > 0); H(t("What's going well")); it.filter(i => i.points === i.max).forEach(i => B(t(i.goodName))); H(t('Areas to work on')); it.filter(i => i.points < i.max).forEach(i => B(`${t(i.name)}: ${i.points} / ${i.max}`)); }
  H(t('Food log, last 30 days')); P(f('{0} foods logged: {1} great, {2} okay, {3} go easy', d.m.length, d.lv[0], d.lv[1], d.lv[2])); P(f('Plant variety this week: {0} of {1}', d.wkPlants.size, 30)); P(f('Days with ultra-processed food: {0}', d.upf));
  if (d.caf.some(x => x)) { H(t('Caffeine, last 7 days')); P(d.caf.map(x => x + ' mg').join(', ') + ' (' + t('today first') + ')'); }
  H(t('Survey answers')); for (const st of steps()) for (const q of st.questions) { const a = describe(q, d.ans[q.id]); if (a) B(`${t(q.text)} ${a}`); }
  P(''); P(t('This score comes from the Gut Dysbiosis Screening Tool (GDST). It is for learning about your habits and is not a medical diagnosis. Talk to a doctor about any symptoms that worry you.'));
  return L;
}
ACT.copyRep = async () => { const txt = reportLines().map(([k, s]) => k === 'b' ? '• ' + s : k === 'h' ? '\n' + s.toUpperCase() : s).join('\n'); try { await navigator.clipboard.writeText(txt); toast('Copied'); } catch (e) { modal('Report', `<pre>${esc(txt)}</pre>`, [['Close']]); } };
ACT.pdf = async () => {
  const st = $('#rpst'); st.textContent = t('Making the PDF...');
  try {
    if (!window.jspdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const latin = !['zh', 'hi'].includes(I18N.lang), saved = I18N.lang;
    if (!latin) { I18N.lang = 'en'; }
    const lines = reportLines(); I18N.lang = saved;
    const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }), W = 612, M = 54; let y = M;
    const put = (txt, size, bold, gap) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); for (const ln of doc.splitTextToSize(txt, W - 2 * M)) { if (y > 740) { doc.addPage(); y = M; } doc.text(ln, M, y); y += size * 1.35; } y += gap || 0; };
    doc.setFillColor(10, 10, 10); doc.rect(0, 0, W, 8, 'F');
    for (const [k, s] of lines) k === 't' ? put(s, 22, true, 4) : k === 'h' ? (y += 8, put(s, 14, true, 2)) : k === 'b' ? put('• ' + s, 10.5, false) : put(s, 11, false, 2);
    const blob = doc.output('blob'), name = 'GutFeeling-report.pdf';
    const dl = downloadsP ? await Promise.race([downloadsP, new Promise(r => setTimeout(() => r(null), 4000))]).catch(() => null) : null;
    if (dl) { await dl.save({ filename: name, data: blob }); st.textContent = t('Saved.'); }
    else if (!ON_CLAUDE) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); st.textContent = t('Saved.'); }
    else st.textContent = t("Downloads aren't available here. Use Copy as text instead.");
    if (!latin) st.textContent += ' ' + t('The PDF is in English.');
  } catch (e) { st.textContent = t("Couldn't make the report:") + ' ' + (e && e.message ? e.message : ''); }
};

// ------------------------------------------------------------ settings (SettingsActivity)
// Same 5 themes as the app (Themes.java): [id, name, dark base for the swatch, light accent, dark accent]
const THEMES = [['kombucha', 'Kombucha', '#0A0A0A', '#12B35A', '#3DDC84'], ['blueberry', 'Blueberry', '#0B1630', '#2F6BFF', '#6E9BFF'], ['beet', 'Beet', '#1A0B14', '#E8247A', '#FF4D97'], ['turmeric', 'Turmeric', '#111111', '#FFC21A', '#FFD23F'], ['keylime', 'Key Lime', '#1C1C1C', '#B8F03A', '#C6FF3D']];
const MODES = [['auto', 'Auto (match my phone)'], ['light', 'Light'], ['dark', 'Dark (midnight snack mode)']];
function flavor() {
  let fl = LS.get('gf.flavor', null);
  if (!fl) { const old = { green: 'kombucha', blue: 'blueberry', violet: 'beet', orange: 'turmeric' }[LS.get('gf.accent', '')]; fl = old || 'kombucha'; if (old) { LS.set('gf.flavor', fl); LS.del('gf.accent'); } }
  return THEMES.some(x => x[0] === fl) ? fl : 'kombucha';
}
function applyTheme() {
  const fl = flavor(), m = LS.get('gf.mode', 'auto'), r = document.documentElement;
  fl === 'kombucha' ? r.removeAttribute('data-flavor') : r.setAttribute('data-flavor', fl);
  if (m === 'auto') { if (r.dataset.ownTheme) { r.removeAttribute('data-theme'); delete r.dataset.ownTheme; } }
  else { r.setAttribute('data-theme', m); r.dataset.ownTheme = '1'; }
}
const isDarkNow = () => { const d = document.documentElement.getAttribute('data-theme'); return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
V.account = main => {
  const acc = Acc.current(), a = flavor(), m = LS.get('gf.mode', 'auto'), dk = isDarkNow();
  main.innerHTML = title('Settings') + over('Account') + `<div class="card menu">${mi('user', acc.name, 'View everything saved in your account', '#mydata')}${mi('edit', 'Update my answers', 'Diet, lifestyle and symptoms', '#survey-update')}<button class="mi" data-act="signOut"><span class="ic">${ic('out')}</span><span><b>${T('Sign out')}</b><span class="mut">${T('Switch to another account on this phone')}</span></span><span class="go">${ic('chev')}</span></button></div>` +
    over('Theme') + `<div class="card"><p style="font-weight:700;margin:0">${T('Pick a flavor.')}</p><div class="sw">${THEMES.map(([id, n, base, la, da]) => `<button class="swb ${a === id ? 'on' : ''}" data-act="accent" data-a="${id}" aria-pressed="${a === id}"><i style="background:${dk ? da : la};box-shadow:inset 0 0 0 8px ${base}"></i>${T(n)}</button>`).join('')}</div><div class="lbl" style="margin-top:16px">${T('Appearance')}</div><div class="chips">${MODES.map(([id, n]) => `<button class="chip ${m === id ? 'on' : ''}" data-act="mode" data-m="${id}">${T(n)}</button>`).join('')}</div></div>` +
    over('Language') + `<div class="card"><select class="fld" id="langSel" aria-label="${T('Language')}">${LANGS.map(([c, n]) => `<option value="${c}" ${I18N.lang === c ? 'selected' : ''}>${n}</option>`).join('')}</select>${I18N.lang !== 'en' ? `<p class="mut xs" style="margin-top:8px">${T('Some research details are still in English, and translations may not be perfect. If something reads wrong, please tell us.')}</p>` : ''}</div>` +
    over('Research sharing') + `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b>${T('Anonymous sharing')}</b>${pill('Not available', 'p-mut')}</div><p class="mut sm" style="margin-top:8px">${T(underage() ? 'Under-18 mode is on, so your data always stays on this phone and is never shared. Everything else in the app works the same.' : 'Anonymous research sharing is only in the Android app. Nothing on this website is sent anywhere.')}</p></div>` +
    over('About') + `<div class="card"><p class="sm">${T('The GutFeeling was built for the Conrad Challenge. It uses the Gut Dysbiosis Screening Tool and published research to help you understand your gut and brain. It is for learning, not a medical diagnosis.')}</p><a class="lnk" href="${APK_URL}" target="_blank" rel="noopener">${T('Get the Android app')}${ic('ext')}</a><br><a class="lnk" href="#sources">${T('See all sources')}${ic('chev')}</a><br><a class="lnk" href="#terms">${T('Terms of Use')}${ic('chev')}</a><br><a class="lnk" href="#privacy">${T('Privacy Policy')}${ic('chev')}</a></div>`;
  $('#langSel').onchange = async e => { LS.set('gf.lang', e.target.value); await loadLang(e.target.value); render(); };
};
ACT.accent = el => { LS.set('gf.flavor', el.dataset.a); applyTheme(); render(); };
ACT.mode = el => { LS.set('gf.mode', el.dataset.m); applyTheme(); render(); };
ACT.signOut = () => { Acc.signOut(); go('login'); };

// ------------------------------------------------------------ my data (MyDataActivity)
V.mydata = main => {
  const acc = Acc.current(), ans = S.answers(), foods = S.recentFoods(3650), h = S.history();
  main.innerHTML = title(acc.name, f('Account created {0}', fmtDate(acc.created))) +
    `<div class="card">${head('lock', 'Account')}${[['Name', esc(acc.name)], ['Password', T('Saved only as a secure hash')], ['Stored', T('Only in this web browser')], ['Birthday', esc(acc.birthday)], ['Under-18 mode', T(underage() ? 'On' : 'Off')], ['Research sharing', T(underage() ? 'Not available (Under-18 mode)' : 'Off')]].map(([k, v]) => `<div class="kv"><span class="mut">${T(k)}</span><b>${v}</b></div>`).join('')}</div>` +
    over('Survey answers') + steps().map(st => `<div class="card">${head('', st.title)}${st.questions.map(q => { const a = describe(q, ans[q.id]); return `<p class="mut xs" style="margin:10px 0 2px">${T(q.text)}</p><b>${a ? esc(a) : T('Not answered')}</b>`; }).join('')}</div>`).join('') +
    (h.length ? over('Score history') + `<div class="card">${h.slice().reverse().map(x => `<div class="kv"><span>${esc(fmtDate(x.time, { month: 'short', day: 'numeric', year: 'numeric' }))}</span><b>${esc(f('{0} of 89', x.total))}</b></div>`).join('')}</div>` : '') +
    over(f('Food log ({0})', foods.length)) + `<div class="card">${foods.length ? foods.slice(0, 30).map(x => `<div class="kv"><span>${esc(x.name)}</span><b class="mut" style="font-weight:500">${esc(fmtDate(x.time, { month: 'short', day: 'numeric', year: 'numeric' }))}</b></div>`).join('') + (foods.length > 30 ? `<p class="mut xs">${esc(f('and {0} more', foods.length - 30))}</p>` : '') : `<p class="mut sm">${T('No foods logged yet.')}</p>`}</div>` +
    over('Delete') + `<div class="card"><button class="btn sec full" data-act="delFoods">${T('Delete my food log')}</button><button class="btn sec full" data-act="delAcc" style="color:var(--bad)">${T('Delete my account')}</button></div>`;
};
ACT.delFoods = () => modal('Delete food log?', `<p>${T("This removes every food you've logged. It can't be undone.")}</p>`, [['Delete', () => { S.del('foods'); render(); }, 'acc'], ['Cancel']]);
ACT.delAcc = () => modal('Delete account?', `<p>${T("This deletes your account, survey answers, scores and food log from this phone. It can't be undone.")}</p>`, [['Delete account', () => { Acc.deleteCurrent(); toast('Account deleted'); go('login'); }, 'acc'], ['Cancel']]);

// ------------------------------------------------------------ start
(async () => {
  applyTheme();
  try { await loadData(); } catch (e) { $('#main').innerHTML = `<div class="card"><p>Couldn't load the app's data files.</p><pre>${esc(e.message)}</pre></div>`; return; }
  await loadLang(LS.get('gf.lang', 'en'));
  render();
})();
}
