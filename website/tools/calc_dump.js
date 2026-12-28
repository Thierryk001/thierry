// Runs the calculators once in Node and prints their form, example result, method and sources as JSON, for the build.
//   node tools/calc_dump.js  <  {"id": ["main","field","ids"], ...}
const fs = require('fs'), vm = require('vm'), path = require('path');
const D = path.join(__dirname, '..', 'assets', 'calc');
const main = JSON.parse(fs.readFileSync(0, 'utf8')), out = {};
const ctx = { console, Intl }; ctx.window = ctx; vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(D, f), 'utf8'), ctx, { filename: f });
run('engine.js'); run('lib.js');
for (const [id, m] of Object.entries(main)) for (const f of m.js || [id + '.js']) if (!ctx['_' + f]) { ctx['_' + f] = 1; run(f); }
const RT = ctx.RT;
for (const [id, m] of Object.entries(main)) {
  const t = RT.byId(id); if (!t) throw new Error('no tool ' + id);
  out[id] = { next: t.next || [], src: t.src || [] };
  for (const L of ['en', 'fr']) {
    RT.lang = L;
    const r = RT.run(t, RT.defaults(t)); if (r.err) throw new Error(id + ' ' + L + ': ' + r.err);
    out[id][L] = { form: RT.formHtml(t, m.main), result: RT.resultHtml(r), how: (t.how || []).map(h => RT.L(h)) };
  }
}
process.stdout.write(JSON.stringify(out));
