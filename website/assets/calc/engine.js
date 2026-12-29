/* Runs every calculator page. The form and the example result are already written in the page by the build
   (tools/calc_build.py, which runs this same file), so the page reads well before this script loads.
   Nothing a visitor types is saved or sent anywhere. */
const RT = (() => {
  const tools = [];
  let lang = 'en', cur = null, meta = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = x => Array.isArray(x) ? x[lang === 'fr' ? 1 : 0] : (x == null ? '' : x);
  const tr = (en, fr) => lang === 'fr' ? fr : en;
  const loc = () => lang === 'fr' ? 'fr-CA' : 'en-CA';
  const fin = x => Number.isFinite(x) ? x : 0;
  const nf = (o) => new Intl.NumberFormat(loc(), o);
  const money = (x, c) => nf({ style: 'currency', currency: 'CAD', maximumFractionDigits: c ? 2 : 0, minimumFractionDigits: c ? 2 : 0 }).format(Math.abs(fin(x)) < (c ? .005 : .5) ? 0 : fin(x));
  const pct = (x, d = 1) => nf({ style: 'percent', maximumFractionDigits: d, minimumFractionDigits: d }).format(fin(x));
  const num = (x, d = 0) => nf({ maximumFractionDigits: d, minimumFractionDigits: d }).format(fin(x));

  const add = t => tools.push(t);
  const byId = id => tools.find(t => t.id === id);
  const fields = t => t.g.flatMap(g => g.f);
  const defaults = t => { const v = {}; for (const f of fields(t)) v[f.id] = f.d; return v; };

  function fieldHtml(f, val) {
    const id = 'f-' + f.id, lab = esc(L(f.l)), hint = f.h ? `<small id="h-${f.id}">${esc(L(f.h))}</small>` : '', d = f.h ? ` aria-describedby="h-${f.id}"` : '';
    if (f.t === 'c') return `<label class="kchk" id="w-${f.id}"><input type="checkbox" id="${id}"${val ? ' checked' : ''}${d}><span>${lab}${hint}</span></label>`;
    let inp;
    if (f.t === 's') inp = `<select id="${id}"${d}>${f.o.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(lang === 'fr' ? o[2] : o[1])}</option>`).join('')}</select>`;
    else if (f.t === 'a') inp = `<textarea id="${id}" rows="${f.r || 8}"${d}>${esc(L(val) ?? '')}</textarea>`;
    else if (f.t === 'x') inp = `<input id="${id}" type="text" value="${esc(val ?? '')}"${d}>`;
    else if (f.t === 'd') inp = `<input id="${id}" type="date" value="${esc(val ?? '')}"${d}>`;
    else inp = `<input id="${id}" type="number" inputmode="decimal" step="any" min="${f.min ?? 0}" value="${esc(val ?? '')}"${d}>`;
    return `<div class="kf${f.t === 'a' ? ' wide' : ''}" id="w-${f.id}"><label for="${id}">${lab}</label>${inp}${hint}</div>`;
  }
  /* the few numbers that matter most come first; everything else sits under "More details" */
  function formHtml(t, main) {
    const v = defaults(t), all = fields(t), M = main.map(id => { const f = all.find(x => x.id === id); if (!f) throw new Error(t.id + ': no field ' + id); return f; });
    const rest = t.g.map(g => ({ t: g.t, f: g.f.filter(f => !main.includes(f.id)) })).filter(g => g.f.length);
    const hid = f => f.sh && !f.sh(v), H = f => { const h = fieldHtml(f, v[f.id]); return hid(f) ? h.replace(/ id="w-/, ' hidden id="w-') : h; };
    const n = rest.reduce((a, g) => a + g.f.length, 0);
    /* boxes to fill go in two columns; boxes to tick go one per line under them */
    const lay = fs => { let o = '', run = null; for (const f of fs) { const k = f.t === 'c' ? 'kchks' : 'kfields'; if (k !== run) o += (run ? '</div>' : '') + `<div class="${k}">`; run = k; o += H(f); } return o + (run ? '</div>' : ''); };
    return lay(M) + (n ? `<details class="kmore"><summary>${esc(tr('More details, to be more exact', 'Plus de détails, pour être plus précis'))}</summary>${rest.map(g => `<fieldset><legend>${esc(L(g.t))}</legend>${lay(g.f)}</fieldset>`).join('')}</details>` : '');
  }

  function part(p) {
    let h = `<h3>${esc(p.h)}</h3>`;
    if (p.rows) h += `<div class="krows">${p.rows.map(([a, b, cls]) => `<div class="krow${cls ? ' ' + cls : ''}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>`;
    if (p.bars) { const mx = Math.max(...p.bars.map(b => Math.abs(b[1])), 1); h += `<div class="kbars">${p.bars.map(([a, val, txt, cls]) => `<div><span>${esc(a)}</span><b>${esc(txt)}</b><i class="${cls || ''}"><u style="width:${(Math.abs(val) / mx * 100).toFixed(1)}%"></u></i></div>`).join('')}</div>`; }
    if (p.table) h += `<div class="kscroll" tabindex="0" role="region" aria-label="${esc(p.h)}"><table><thead><tr>${p.table.head.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map((row, i) => `<tr${p.table.me === i ? ' class="me"' : ''}>${row.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (p.list) h += `<ul>${p.list.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
    if (p.html) h += p.html;
    if (p.note) h += `<p class="knote">${esc(p.note)}</p>`;
    return `<section class="kpart">${h}</section>`;
  }
  function run(t, v) {
    try { return t.calc(v, tr); }
    catch (e) { return { big: [], say: [tr('One of the numbers can’t be used. Check the boxes.', 'Un des chiffres ne peut pas être utilisé. Vérifiez les cases.')], err: String(e) }; }
  }
  function resultHtml(r, open) {
    /* the answer, three numbers and one line; the rest is one tap away */
    const [lead, next, ...say] = r.say || [], more = say.length || (r.parts || []).length;
    return `<p class="ksay">${esc(lead || '')}</p>`
      + ((r.big || []).length ? `<div class="kbig">${r.big.slice(0, 4).map(([a, b, c, cls]) => `<div><span>${esc(a)}</span><b class="${cls || ''}">${esc(b)}</b>${c ? `<small>${esc(c)}</small>` : ''}</div>`).join('')}</div>` : '')
      + (next ? `<p class="knext">${esc(next)}</p>` : '')
      + (r.html || '')
      + (more ? `<details class="kmore kdeep"${open ? ' open' : ''}><summary>${esc(tr('See the full breakdown', 'Voir le calcul complet'))}</summary>${say.length ? `<ul class="kpoints">${say.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${(r.parts || []).map(part).join('')}</details>` : '')
      + ((r.warn || []).length ? `<details class="kmore kwarn"><summary>${esc(tr('Good to know', 'Bon à savoir'))}</summary><ul>${r.warn.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>` : '');
  }

  /* ---- in the browser ---- */
  const $ = id => document.getElementById(id);
  function read(t) {
    const v = {};
    for (const f of fields(t)) {
      const e = $('f-' + f.id); if (!e) { v[f.id] = f.d; continue; }
      if (f.t === 'c') v[f.id] = e.checked;
      else if (['s', 'x', 'd', 'a'].includes(f.t)) v[f.id] = e.value;
      else v[f.id] = e.value === '' ? 0 : Number(e.value);
    }
    return v;
  }
  function draw() {
    const t = cur, v = read(t);
    for (const f of fields(t)) { const w = $('w-' + f.id); if (w && f.sh) w.hidden = !f.sh(v); }
    const box = $('kres'), ds = () => [...box.querySelectorAll('details')], was = ds().map((d, i, a) => [d.className, d.open, a.slice(0, i).filter(x => x.className === d.className).length]);
    const pos = [...box.querySelectorAll('.kscroll')].map(s => s.scrollLeft);
    box.innerHTML = resultHtml(run(t, v));
    was.forEach(([c, o, k]) => { const d = ds().filter(x => x.className === c)[k]; if (d) d.open = o; });
    [...box.querySelectorAll('.kscroll')].forEach((s, i) => { if (pos[i]) s.scrollLeft = pos[i]; });
    if (t.after) t.after(v, box);
  }
  function mount(id) {
    lang = /^fr/i.test(document.documentElement.lang || '') ? 'fr' : 'en';
    cur = byId(id);
    const f = $('kform');
    f.addEventListener('input', draw); f.addEventListener('change', draw);
    f.addEventListener('submit', e => e.preventDefault());
    $('kreset').addEventListener('click', () => { f.reset(); draw(); });
    $('kcopy').addEventListener('click', async () => {
      const c = $('kres').cloneNode(true), out = [];
      c.querySelectorAll('.ksay,.kbig>div,.knext,.kpoints li,.krow').forEach(e => out.push([...e.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(/^k(say|next)$/.test(e.className) ? '' : ' · ')));
      let ok = true; try { await navigator.clipboard.writeText(document.querySelector('h1').textContent + '\n\n' + out.join('\n')); } catch (e) { ok = false; }
      $('kcopied').textContent = ok ? tr('Copied.', 'Copié.') : tr('Copying didn’t work here.', 'La copie n’a pas fonctionné ici.');
    });
    draw();
  }
  return { add, tools, byId, fields, defaults, formHtml, resultHtml, run, mount, money, pct, num, esc, L, get lang() { return lang; }, set lang(l) { lang = l; } };
})();
if (typeof window !== 'undefined') window.RT = RT;
