/* Home page search. It cross-references every keyword of the site: towns, MRCs, regions and Montréal boroughs
   (from the home-values data), and the pages and articles section by section (from assets/search-index.js,
   written by tools/build.py). Related words in English and French count as matches ("hypothèque" finds the
   mortgage calculator), and a query that mixes a place and a topic ("Laval duplex") returns both. */
(function () {
  const FR = /^fr/i.test(document.documentElement.lang || '');
  const T = (en, fr) => FR ? fr : en;
  const IDX = (window.SEARCH_INDEX_BY_LANG || {})[FR ? 'fr' : 'en'] || {entries: [], towns: {}, syn: [], stop: []};
  const $ = id => document.getElementById(id);
  const input = $('hq'), list = $('sugg'), box = $('sbox');
  if (!input || !list) return;
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const STOP = new Set(IDX.stop);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const DATA_URL = (FR ? '../' : '') + 'quebec-home-values-data.json';
  const GROUP = {t: T('Towns', 'Municipalités'), b: T('Montréal boroughs', 'Arrondissements de Montréal'), r: T('Regions', 'Régions'),
                 a: T('Blog', 'Blogue'), p: T('Pages', 'Pages du site')};
  const CAP = {t: 5, b: 3, r: 2, a: 4, p: 4};

  /* every entry is turned into weighted lists of words: title, keywords, sections */
  const split = s => (s || '').split(' ').filter(Boolean);
  const place = t => t === 'r' || t === 'b' || t === 't';   // names of places never match through related words
  const entries = IDX.entries.map(e => ({...e, n: norm(e.l), W: [[split(norm(e.l)), 10, !place(e.t)], [split(e.k), 6, !place(e.t)], [split(norm(e.d || '')), 3, !place(e.t)]],
                                         S: (e.s || []).map(([h, id, w]) => ({h, id, w: split(w), hw: split(norm(h))}))}));
  let towns = null, loading = null;
  const load = () => loading || (loading = fetch(DATA_URL).then(r => r.json()).then(D => {
    towns = D.d.map(r => {
      const mrc = r[4] === 'Hors MRC' ? '' : r[4];
      return {t: 't', c: r[0], l: r[1], n: norm(r[1]), d: r[3], p: +r[5] || 0, u: IDX.towns[r[0]] || 'quebec-home-values.html#m-' + r[0],
              W: [[split(norm(r[1])), 10, false], [split(norm(mrc)), 3, false], [split(norm(r[3])), 2, false]], S: []};
    });
  }).catch(() => { towns = [] }));

  /* query words, each with the related words of its group */
  function terms(q) {
    const toks = split(norm(q)).filter(t => !STOP.has(t));
    return toks.map((t, i) => {
      const last = i === toks.length - 1;   // the word being typed may be unfinished
      const rel = new Set();
      if (t.length >= 3) IDX.syn.forEach(g => { if (g.some(w => w === t || (last && w.startsWith(t)) || (t.length >= 5 && t.startsWith(w) && w.length >= 4))) g.forEach(w => w !== t && rel.add(w)) });
      return {t, last, rel: [...rel]};
    });
  }
  const hit = (words, q) => words.some(w => w === q.t || ((q.last || q.t.length >= 4) && w.startsWith(q.t)) || (q.t.length >= 5 && q.t.startsWith(w) && w.length >= 5));
  const hitRel = (words, q) => q.rel.some(r => words.some(w => w === r || (r.length >= 4 && w.startsWith(r))));

  function score(e, qs, whole) {
    let matched = 0, s = 0, best = null;
    qs.forEach(q => {
      let m = 0;
      e.W.forEach(([w, wt, syn]) => { if (hit(w, q)) m = Math.max(m, wt); else if (syn && hitRel(w, q)) m = Math.max(m, wt * 0.7) });
      e.S.forEach(sec => { if (hit(sec.hw, q)) m = Math.max(m, 4); else if (hit(sec.w, q)) m = Math.max(m, 2); else if (hitRel(sec.w, q)) m = Math.max(m, 1.2) });
      if (m) { matched++; s += m }
    });
    if (matched && e.S.length) {   // the section that covers the most query words
      let top = 0;
      e.S.forEach((sec, i) => {
        let v = 0;
        qs.forEach(q => { if (hit(sec.hw, q)) v += 3; else if (hit(sec.w, q)) v += 1; else if (hitRel(sec.w, q)) v += .6 });
        if (v > top && i > 0 && sec.h && sec.id) { top = v; best = sec }
      });
    }
    if (matched && e.n) {   // the whole query is the name, or the start of it
      if (e.n === whole) s += 30; else if (e.n.startsWith(whole)) s += 8;
      else if (qs.length > 1 && qs.some(q => e.n === q.t)) s += 12;
    }
    return {matched, s: s * (0.5 + 0.5 * matched / qs.length), best};
  }

  let hits = [], act = -1;
  function find(q) {
    const qs = terms(q); if (!qs.length) return [];
    const pool = entries.concat(towns || []);
    const res = [];
    pool.forEach(e => {
      const r = score(e, qs, norm(q)); if (!r.matched) return;
      const tie = e.t === 't' ? Math.min(e.p / 1e7, .9) : 0;
      res.push({e, m: r.matched, s: r.s + tie, best: r.best});
    });
    res.sort((a, b) => b.s - a.s);
    const top = res.length ? res[0].s : 0;
    const keep = res.filter(r => r.s >= top * 0.12);
    const out = [], count = {}, order = [];
    keep.forEach(r => {
      const t = r.e.t; count[t] = count[t] || 0;
      if (count[t] >= CAP[t]) return;
      count[t]++; if (!order.includes(t)) order.push(t);
      let sub = r.e.d || '', href = r.e.u;
      if (r.best && (t === 'a' || t === 'p')) { sub = T('Section: ', 'Section : ') + r.best.h; href = r.e.u.split('#')[0] + '#' + r.best.id }
      out.push({type: t, label: r.e.l, sub, href, code: r.e.c});
    });
    return order.flatMap(t => out.filter(o => o.type === t)).slice(0, 14);
  }

  function render() {
    if (!input.value.trim()) { list.hidden = true; input.setAttribute('aria-expanded', 'false'); return }
    let html = '', last = '';
    hits.forEach((h, i) => {
      if (h.type !== last) { html += `<li class="k" role="presentation">${GROUP[h.type]}</li>`; last = h.type }
      html += `<li role="option" id="o${i}" data-i="${i}" aria-selected="${i === act}">${esc(h.label)}<small>${esc(h.sub)}</small></li>`;
    });
    if (!hits.length) html = `<li class="k" role="presentation">${towns ? T('No match yet. Try a town name or a topic.', 'Aucun résultat. Essayez une municipalité ou un sujet.') : T('Loading towns…', 'Chargement des municipalités…')}</li>`;
    list.innerHTML = html; list.hidden = false; input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-activedescendant', act >= 0 ? 'o' + act : '');
  }
  function go(h) {
    if (h.type === 't') try { localStorage.setItem('qhv-town', JSON.stringify({c: h.code, n: h.label})) } catch (e) {}
    location.href = h.href;
  }
  const update = () => { hits = find(input.value); act = hits.length ? 0 : -1; render() };
  input.addEventListener('focus', load, {once: true});
  input.addEventListener('input', () => { if (!towns) load().then(update); update() });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); act = (act + 1) % hits.length; render() }
    else if (e.key === 'ArrowUp' && hits.length) { e.preventDefault(); act = (act - 1 + hits.length) % hits.length; render() }
    else if (e.key === 'Escape') { list.hidden = true; input.setAttribute('aria-expanded', 'false') }
  });
  list.addEventListener('mousedown', e => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); go(hits[+li.dataset.i]) } });
  $('sbar').addEventListener('submit', async e => {
    e.preventDefault();
    if (!towns) { await load(); update() }
    if (hits[act]) go(hits[act]); else if (input.value.trim()) location.href = 'articles.html?q=' + encodeURIComponent(input.value.trim());
  });
  document.addEventListener('click', e => { if (box && !box.contains(e.target)) list.hidden = true });
  window.siteSearch = find;   // used by tests
})();
