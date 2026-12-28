// Income tax on rent, gains and dividends for a Quebec resident, 2027 tax year. Checked December 28, 2026.
// 2027 changes: brackets indexed, and Quebec's credit on dividends from small companies went from 3.42% to 2.69%.
(function (G) {
const R = {
  fed: { br: [[60044, .14], [120088, .205], [186157, .26], [265203, .29], [Infinity, .33]], bpaMax: 16879, bpaMin: 15214, lo: 186157, hi: 265203, cr: .14, abate: .165, dtcE: .150198, dtcN: .090301 },
  qc: { br: [[56055, .14], [112105, .19], [136410, .24], [Infinity, .2575]], bpa: 19549, cr: .14, dtcE: .117, dtcN: .0269 },
  grossE: .38, grossN: .15,
  hsf: { t1: 19085, t2: 66380, rate: .01, mid: 150, max: 1000 },     // Quebec health services fund, 2027 thresholds
  incl: .5,                                                          // capital gains inclusion rate
  prescribed: .03,                                                   // CRA prescribed rate, Q1 2027
  corp: { tax: .5017, rdtoh: .3067, refund: .3833 },                 // investment income of a private company, Quebec 2027
  fhsa: { year: 8000, life: 40000 }, hbp: 60000, rrsp: 35390
};
const bracket = (x, br) => { let t = 0, lo = 0; for (const [top, r] of br) { if (x > lo) t += (Math.min(x, top) - lo) * r; lo = top; } return t; };
const r2 = x => Math.round(x * 100) / 100;
const fedBpa = ni => ni <= R.fed.lo ? R.fed.bpaMax : ni >= R.fed.hi ? R.fed.bpaMin : R.fed.bpaMax - (R.fed.bpaMax - R.fed.bpaMin) * (ni - R.fed.lo) / (R.fed.hi - R.fed.lo);
function hsf(base) {
  const h = R.hsf; if (base <= h.t1) return 0;
  if (base <= h.t2) return Math.min(h.mid, (base - h.t1) * h.rate);
  return Math.min(h.max, h.mid + (base - h.t2) * h.rate);
}
// inc: { ord, cg (taxable part), el, nel (actual dividends), ded (deductions), other (non-employment income for HSF) }
function tax(inc) {
  const ord = inc.ord || 0, cg = inc.cg || 0, el = inc.el || 0, nel = inc.nel || 0, ded = inc.ded || 0;
  const gE = el * (1 + R.grossE), gN = nel * (1 + R.grossN);
  const ti = Math.max(0, ord + cg + gE + gN - ded);
  const F = R.fed, Q = R.qc;
  let f = bracket(ti, F.br) - F.cr * fedBpa(ti) - F.dtcE * gE - F.dtcN * gN;
  f = Math.max(0, f) * (1 - F.abate);
  let q = bracket(ti, Q.br) - Q.cr * Q.bpa - Q.dtcE * gE - Q.dtcN * gN;
  q = Math.max(0, q);
  const h = inc.hsf ? hsf(Math.max(0, (inc.other || 0))) : 0;
  return { ti, fed: f, qc: q, hsf: h, total: f + q + h };
}
const add = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
// extra tax caused by adding b on top of a (negative = tax saved)
function extra(a, b) { const t0 = tax(a), t1 = tax(add(a, b)); return { fed: t1.fed - t0.fed, qc: t1.qc - t0.qc, hsf: t1.hsf - t0.hsf, total: t1.total - t0.total }; }
function marg(a, kind, d = 100) { const b = {}; b[kind] = d; if (kind !== 'ded') b.other = d; const e = extra(a, b); return { fed: e.fed / d, qc: e.qc / d, hsf: e.hsf / d, total: e.total / d }; }
const basic = (salary, other = 0) => ({ ord: salary + other, other, hsf: true });

// ---------- 1. tax rate ----------
function rates(salary) {
  const a = basic(salary), t = tax(a);
  const m = k => marg(a, k).total;
  let next = null; for (const b of [...R.fed.br.map(x => x[0]), ...R.qc.br.map(x => x[0])].sort((x, y) => x - y)) if (b > t.ti && isFinite(b)) { next = b; break; }
  const dedV = -extra(a, { ded: 1000 }).total;
  return { t, avg: salary > 0 ? t.total / salary : 0, ord: m('ord'), cg: marg(a, 'cg').total * R.incl, el: m('el'), nel: m('nel'), next, dedV };
}

// ---------- 2. rental profit after tax ----------
// v: salary, rent (yearly), vac (%), exp (sum of current expenses excl. interest), int (interest), prin (principal paid), bld (building UCC start), cls (rate), first (0.5/1/1.5 factor), claim (bool)
function rental(v) {
  const gross = v.rent * (1 - v.vac / 100), before = gross - v.exp - v.int;
  const ccaMax = v.bld * v.cls * v.first;
  const cca = v.claim ? Math.max(0, Math.min(ccaMax, before)) : 0;
  const net = before - cca;
  const a = basic(v.salary);
  const e = extra(a, { ord: net, other: Math.max(0, net) });
  const cash = gross - v.exp - v.int - v.prin;
  return { gross, before, ccaMax, cca, blocked: v.claim && ccaMax > cca, net, tax: e.total, e, cash, after: cash - e.total, ccaSaved: v.claim ? -(extra(add(a, { ord: before, other: Math.max(0, before) }), { ord: -cca, other: -cca }).total) : 0 };
}

// ---------- 3. repair or improvement ----------
// answers: lasting (y/n), improve, separate, big, justBought, forSale ; each 'y'|'n'
function repair(q, cost, salary, rate) {
  const reasons = [];
  if (q.justBought === 'y') reasons.push('justBought');
  if (q.forSale === 'y') reasons.push('forSale');
  if (q.separate === 'y') reasons.push('separate');
  if (q.improve === 'y') reasons.push('improve');
  if (q.lasting === 'y') reasons.push('lasting');
  let capital = reasons.length > 0;
  if (!capital && q.big === 'y') { capital = 'maybe'; reasons.push('big'); }
  const a = basic(salary);
  const now = -extra(a, { ord: -cost, other: -cost }).total;
  const cy1 = cost * rate * 0.5;
  const ccaY1 = -extra(a, { ord: -cy1, other: -cy1 }).total;
  return { capital, reasons, now, ccaY1, cy1 };
}

// ---------- 4. principal residence designation ----------
// props: [{ b, s, gain, rented (%) }]
function preOne(p, d) { const n = p.s - p.b + 1; if (d <= 0 || p.gain <= 0) return 0; const g = p.gain * (1 - (p.rented || 0) / 100); return Math.min(g, g * (1 + d) / n); }
function pre(A, B, salary) {
  const yrs = p => { const s = []; for (let y = p.b; y <= p.s; y++) s.push(y); return s; };
  const ya = yrs(A), yb = yrs(B), sb = new Set(yb);
  const both = ya.filter(y => sb.has(y)).length, onlyA = ya.length - both, onlyB = yb.length - both;
  let best = null;
  for (let k = 0; k <= both; k++) {
    const dA = onlyA + k, dB = onlyB + (both - k);
    const eA = preOne(A, dA), eB = preOne(B, dB), ex = eA + eB;
    if (!best || ex > best.ex + 0.005) best = { k, dA, dB, eA, eB, ex };
  }
  // simple choice: home designated every year it was owned
  const sA = preOne(A, ya.length), sB = preOne(B, onlyB), simple = { dA: ya.length, dB: onlyB, eA: sA, eB: sB, ex: sA + sB };
  const gains = Math.max(0, A.gain) + Math.max(0, B.gain);
  const taxOf = ex => extra(basic(salary), { cg: (gains - ex) * R.incl, other: (gains - ex) * R.incl }).total;
  return { both, nA: ya.length, nB: yb.length, best, simple, gains, taxBest: taxOf(best.ex), taxSimple: taxOf(simple.ex) };
}

// ---------- 5. first home shelters ----------
// p: { salary, years, rrsp (room available now), useHbp }
function shelter(p) {
  const rows = []; let cum = 0, refund = 0;
  for (let y = 0; y < p.years; y++) {
    const c = Math.min(R.fhsa.year, R.fhsa.life - cum); if (c <= 0) break;
    cum += c; const r = -extra(basic(p.salary), { ded: c }).total; refund += r; rows.push({ y, c, r });
  }
  const hb = p.useHbp ? Math.min(R.hbp, Math.max(0, p.rrsp)) : 0;
  const hbR = hb > 0 ? -extra(basic(p.salary), { ded: hb }).total : 0;
  // same deduction spread over 3 years instead of one (RRSP deductions can be carried forward)
  const third = hb / 3, hbR3 = hb > 0 ? 3 * -extra(basic(p.salary), { ded: third }).total : 0;
  return { fhsa: cum, fhsaR: refund, rows, hb, hbR, hbR3, repay: hb / 15, total: cum + hb, refunds: refund + hbR };
}

// ---------- 6. who owns the rental ----------
// v: incA, incB, net (yearly taxable rental income, can be < 0), cA, cB (money each put in), loan (lent A->B at prescribed rate)
function split(v) {
  const hh = (shA, iA = 0, iB = 0) => {
    const a = extra(basic(v.incA), { ord: shA * v.net + iA, other: Math.max(0, shA * v.net + iA) }).total;
    const b = extra(basic(v.incB), { ord: (1 - shA) * v.net + iB, other: Math.max(0, (1 - shA) * v.net + iB) }).total;
    return { a, b, t: a + b, shA };
  };
  const tot = v.cA + v.cB, sh = tot > 0 ? v.cA / tot : .5;
  const out = { contrib: hh(sh), half: hh(.5), allA: hh(1), allB: hh(0) };
  if (v.loan > 0) {
    const cA = Math.max(0, v.cA - v.loan), cB = v.cB + Math.min(v.loan, v.cA), t2 = cA + cB;
    const shL = t2 > 0 ? cA / t2 : .5, i = Math.min(v.loan, v.cA) * R.prescribed;
    out.loan = hh(shL, i, -i); out.loan.interest = i;
  }
  return out;
}

// ---------- 7. personal or corporation ----------
// v: salary, net (yearly rental profit), costs (extra yearly corp costs)
function corp(v) {
  const pT = extra(basic(v.salary), { ord: v.net, other: Math.max(0, v.net) }).total;
  const personal = v.net - pT;
  const base = v.net - v.costs;
  if (base <= 0) return { personal, pT, loss: true, base };
  const ct = base * R.corp.tax, kept = base - ct, rd = base * R.corp.rdtoh;
  let D = kept / (1 - R.corp.refund), ref = D * R.corp.refund;
  if (ref > rd) { ref = rd; D = kept + rd; }
  const dT = extra(basic(v.salary), { nel: D, other: D }).total;
  return { personal, pT, base, ct, kept, rd, D, ref, dT, paid: D - dT, gap: (D - dT) - personal, keepGap: kept - personal };
}

// ---------- 8. spread the gain ----------
// v: price, acb, sell (selling costs), salary, down (% received at closing), years (years to pay the rest, equal parts), recap (recapture, sale year)
function spread(v) {
  const G = Math.max(0, v.price - v.sell - v.acb), P = v.price;
  const owed = t => { const rest = P * (1 - v.down / 100); if (v.years <= 0) return 0; return Math.max(0, rest * (1 - Math.min(t, v.years) / v.years)); };
  const rows = []; let prev = G;
  for (let t = 0; t < 5; t++) {
    const lim = t < 4 ? G * (4 - t) / 5 : 0;
    const res = P > 0 ? Math.min(G * owed(t) / P, lim) : 0;
    const inc = prev - res; prev = res;
    const add_ = inc * R.incl + (t === 0 ? v.recap : 0);
    rows.push({ t, res, inc, tax: extra(basic(v.salary), { ord: t === 0 ? v.recap : 0, cg: inc * R.incl, other: add_ }).total });
  }
  const once = extra(basic(v.salary), { ord: v.recap, cg: G * R.incl, other: G * R.incl + v.recap }).total;
  const spreadT = rows.reduce((s, r) => s + r.tax, 0);
  return { G, rows, once, spreadT, saved: once - spreadT };
}

// ---------- 9. Smith manoeuvre ----------
// v: bal, rate, years (amortization left), hrate (HELOC), dy (dividend yield %), gr (price growth %), salary, horizon
function smith(v) {
  const j = Math.pow(1 + v.rate / 200, 1 / 6) - 1, n = v.years * 12;
  const pay = v.bal > 0 ? (j === 0 ? v.bal / n : v.bal * j / (1 - Math.pow(1 + j, -n))) : 0;
  let mB = v.bal, mS = v.bal, heloc = 0, port = 0, cbQ = 0;
  const yrs = []; let fedT = 0, qcT = 0, divTax = 0, pendingRefund = 0, oop = 0;
  const hm = v.hrate / 100 / 12;
  for (let y = 1; y <= v.horizon; y++) {
    let intY = 0, divY = 0;
    for (let m = 0; m < 12; m++) {
      if (m === 3 && pendingRefund > 0) { const pp = Math.min(pendingRefund, mS); mS -= pp; heloc += pp; port += pp; pendingRefund = 0; }
      if (mB > 0) { const i = mB * j; mB = Math.max(0, mB - (pay - i)); }
      if (mS > 0) { const i = mS * j, p = Math.min(mS, pay - i); mS -= p; heloc += p; port += p; }
      const hi = heloc * hm; intY += hi; heloc += hi;          // interest capitalized on the line
      const d = port * v.dy / 100 / 12; divY += d;
      port *= 1 + v.gr / 100 / 12;
      const nd = d; if (mS > 0) { const pp = Math.min(nd, mS); mS -= pp; heloc += pp; port += pp; } else port += nd;
    }
    const a = basic(v.salary);
    const dt = extra(a, { el: divY, other: divY }).total; divTax += dt;
    const withDiv = add(a, { el: divY, other: divY });
    const fedS = -(tax(add(withDiv, { ded: intY })).fed - tax(withDiv).fed);
    // Quebec: investment expenses capped at investment income (taxable dividends used), excess carried forward
    const room = divY * (1 + R.grossE), useQ = Math.min(intY + cbQ, room); cbQ = intY + cbQ - useQ;
    const qcS = -(tax(add(withDiv, { ded: useQ })).qc - tax(withDiv).qc);
    fedT += fedS; qcT += qcS; const netR = fedS + qcS - dt; pendingRefund = Math.max(0, netR); if (netR < 0) oop -= netR;
    yrs.push({ y, mS, mB, heloc, port, intY, divY, fedS, qcS, carry: cbQ, dt });
  }
  const last = yrs[yrs.length - 1] || { mS, mB, heloc, port };
  const nwS = last.port - last.heloc - last.mS - oop;
  return { pay, yrs, fedT, qcT, divTax, oop, carry: cbQ, nwS, nwB: -last.mB, gain: nwS + last.mB };
}

G.TX = { R, tax, extra, marg, basic, rates, rental, repair, pre, shelter, split, corp, spread, smith, hsf, r2 };
if (typeof module !== 'undefined') module.exports = G.TX;
})(typeof window !== 'undefined' ? window : globalThis);

/* shared by the tax pages */
var SALF = { id: 'sal', t: 'n', d: 65000, l: ['Your other taxable income for the year ($)', 'Vos autres revenus imposables de l’année ($)'], h: ['Salary, tips, pension. It decides your tax rate.', 'Salaire, pourboires, pension. Ce montant détermine votre taux d’impôt.'] };
var TSRC = {
  rates: [['TaxTips: Quebec tax rates 2027', 'TaxTips : taux d’impôt du Québec 2027 (en anglais)'], 'https://www.taxtips.ca/taxrates/qc.htm'],
  fed: [['CRA: 2027 federal brackets (guide T4127)', 'ARC : tranches fédérales 2027 (guide T4127)'], 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html'],
  param: [['Quebec: 2027 tax parameters', 'Québec : paramètres d’impôt 2027 (en anglais)'], 'https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/finances/publications-adm/parametres/AUTEN_IncomeTax2027.pdf'],
  cca: [['CRA: how much depreciation you can claim', 'ARC : combien d’amortissement demander'], 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/rental-income/capital-cost-allowance-rental-property/much-capital-cost-allowance-you-claim.html'],
  t4036: [['CRA guide T4036, Rental income', 'Guide T4036 de l’ARC, Revenus de location'], 'https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4036/rental-income.html'],
  cap: [['CRA: current or capital expenses', 'ARC : dépenses courantes ou en capital'], 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/rental-income/current-expenses-capital-expenses.html'],
  folio: [['CRA folio S1-F3-C2, Principal residence', 'Folio S1-F3-C2 de l’ARC, Résidence principale'], 'https://www.canada.ca/en/revenue-agency/services/tax/technical-information/income-tax/income-tax-folios-index/series-1-individuals/folio-3-family-unit-issues/income-tax-folio-s1-f3-c2-principal-residence.html'],
  flip: [['Revenu Québec: flipping a property', 'Revenu Québec : revente précipitée d’un immeuble'], 'https://www.revenuquebec.ca/en/citizens/your-situation/purchase-sale-rental-or-renovation-of-a-property/flipping-your-property/'],
  presc: [['CRA prescribed interest rates, first quarter of 2027', 'ARC : taux d’intérêt prescrits, premier trimestre 2027'], 'https://www.canada.ca/en/revenue-agency/services/tax/prescribed-interest-rates/2027-q1.html'],
  fhsa: [['CRA: contributing to an FHSA', 'ARC : cotiser à un CELIAPP'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html'],
  hbp: [['CRA: repaying the Home Buyers’ Plan', 'ARC : rembourser le régime d’accession à la propriété'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan/repay-funds-withdrawn-rrsp-s-under-home-buyers-plan.html'],
  sched: [['Revenu Québec, line 260: limit on investment expenses', 'Revenu Québec, ligne 260 : limite des frais de placement'], 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/how-to-complete-your-income-tax-return/line-by-line-help/201-to-260-net-income/line-260/'],
  corp: [['KPMG: company tax rates 2026 and 2027', 'KPMG : taux d’impôt des sociétés 2026 et 2027 (en anglais)'], 'https://assets.kpmg.com/content/dam/kpmgsites/ca/pdf/services/tax/corporate-tables/ca-federal-and-provincial-territorial-tax-rates-for-income-earned-by-a-ccpc-2026-and-2027-en.pdf.coredownload.inline.pdf'],
  div: [['Investment Executive: Quebec’s dividend change for 2027', 'Investment Executive : changement au dividende du Québec en 2027 (en anglais)'], 'https://www.investmentexecutive.com/news/industry/quebec-cuts-small-biz-tax-rate-presenting-planning-considerations-for-2026-and-beyond/'],
  res: [['TaxTips: capital gains reserve', 'TaxTips : provision pour gains en capital (en anglais)'], 'https://www.taxtips.ca/filing/capital-gain-reserve-other-properties.htm'],
  gains: [['Government of Canada: capital gains increase cancelled (March 21, 2025)', 'Gouvernement du Canada : hausse sur les gains en capital annulée (21 mars 2025)'], 'https://www.pm.gc.ca/en/news/news-releases/2025/03/21/prime-minister-mark-carney-cancels-proposed-capital-gains-tax-increase'],
  mtl: [['City of Montreal: welcome tax exemptions', 'Ville de Montréal : exonérations des droits de mutation'], 'https://montreal.ca/en/articles/exemptions-property-transfer-duties-9268']
};
var TXHOW = ['Uses the 2027 federal and Quebec brackets for a Quebec resident, the 16.5% Quebec abatement, the basic personal amounts and the health services fund. Other credits are left out.', 'Utilise les tranches fédérales et québécoises de 2027 pour un résident du Québec, l’abattement du Québec de 16,5 %, les montants personnels de base et le Fonds des services de santé. Les autres crédits sont exclus.'];
