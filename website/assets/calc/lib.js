/* Shared helpers for the calculators: Quebec welcome tax, down payment, mortgage and income tax rules.
   Update the tables here when the rules change. Rules checked December 28, 2026. */

// ---- shared finance helpers (checked against Montreal, Revenu Québec and CMHC rules, Dec 28 2026)
const BRACKETS = {
  2026: [[62900,.005],[315000,.01],[552300,.015],[1104700,.02],[2136500,.025],[3113000,.035],[Infinity,.04]],
  2027: [[64400,.005],[322600,.01],[552300,.015],[1104700,.02],[2136500,.025],[3113000,.035],[Infinity,.04]]
};
const r2 = x => Math.round(x * 100) / 100;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function welcomeTax(base, year) {
  let tax = 0, low = 0;
  for (const [top, rate] of BRACKETS[year] || BRACKETS[2026]) {
    if (base > low) tax += (Math.min(base, top) - low) * rate;
    low = top;
  }
  return r2(tax);
}
function qcRefund(duty, base) {
  let c = Math.min(duty, 5000) + 0.25 * Math.min(Math.max(duty - 5000, 0), 3500);
  c -= 0.0235 * Math.max(base - 750000, 0);
  return r2(Math.max(0, c));
}
function minDown(price, units, occ) {
  if (!occ || units > 4 || price >= 1500000) return price * 0.20;
  if (units >= 3) return price * 0.10;
  return Math.min(price, 500000) * 0.05 + Math.max(price - 500000, 0) * 0.10;
}
function premiumRate(ltv) {
  if (ltv <= .65) return .006;
  if (ltv <= .75) return .017;
  if (ltv <= .80) return .024;
  if (ltv <= .85) return .028;
  if (ltv <= .90) return .031;
  return .04;
}
function monthlyRate(annualPct) { return Math.pow(1 + annualPct / 200, 1 / 6) - 1; }
function payment(loan, annualPct, years) {
  const j = monthlyRate(annualPct), n = years * 12;
  if (loan <= 0) return 0;
  if (j === 0) return loan / n;
  return loan * j / (1 - Math.pow(1 + j, -n));
}
function balanceAfter(loan, annualPct, years, months) {
  const j = monthlyRate(annualPct), p = payment(loan, annualPct, years);
  if (j === 0) return Math.max(0, loan - p * months);
  return loan * Math.pow(1 + j, months) - p * (Math.pow(1 + j, months) - 1) / j;
}
// Mortgage for a purchase you live in (1-4 units): insurance when down < 20%
// Quebec tax on insurance premiums: 9% in 2026, 9.975% for premiums paid after Dec 31, 2026 (Revenu Québec)
const premTax = year => year >= 2027 ? 0.09975 : 0.09;
function buyLoan(price, down, units, occ, amort, first, newb, year) {
  const base = Math.max(price - down, 0), ltv = price > 0 ? base / price : 0;
  const insured = occ && units <= 4 && price < 1500000 && ltv > 0.80 && ltv <= 0.95;
  let pr = 0;
  if (insured) pr = premiumRate(ltv) + (amort > 25 ? 0.002 : 0);
  const prem = r2(base * pr);
  return { base, ltv, insured, prem, qst: r2(prem * premTax(year || 2026)), loan: base + prem };
}

// helpers for tool engines
const $$m = (x, c) => RT.money(x, c), $$p = (x, d) => RT.pct(x, d), $$n = (x, d) => RT.num(x, d);
function solve(fn, lo, hi, target, it = 80) {   // bisection: find x in [lo,hi] with fn(x) = target (fn increasing)
  for (let i = 0; i < it; i++) { const mid = (lo + hi) / 2; if (fn(mid) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
// Income tax for a Quebec resident (federal with the 16.5% abatement + Quebec), with the basic personal credits only.
// 2027: CRA guide T4127, 124th edition; Québec, Parameters of the Personal Income Tax System 2027.
const TAX = {
  2026: { fed: [[58523, .14], [117045, .205], [181440, .26], [258482, .29], [Infinity, .33]], qc: [[54345, .14], [108680, .19], [132245, .24], [Infinity, .2575]], fedBPA: [16452, 14829], qcBPA: 18952 },
  2027: { fed: [[60044, .14], [120088, .205], [186157, .26], [265203, .29], [Infinity, .33]], qc: [[56055, .14], [112105, .19], [136410, .24], [Infinity, .2575]], fedBPA: [16879, 15214], qcBPA: 19549 }
};
let TAXYEAR = 2027;
function bracketTax(x, br) { let t = 0, low = 0; for (const [top, r] of br) { if (x > low) t += (Math.min(x, top) - low) * r; low = top; } return t; }
function incomeTax(x, year) {
  x = Math.max(0, x);
  const T = TAX[year || TAXYEAR], lo = T.fed[2][0], hi = T.fed[3][0];   // the basic federal amount shrinks between the 4th and 5th brackets
  const bpa = T.fedBPA[0] - (T.fedBPA[0] - T.fedBPA[1]) * clamp((x - lo) / (hi - lo), 0, 1);
  const fed = Math.max(0, bracketTax(x, T.fed) - bpa * .14) * (1 - .165);
  const qc = Math.max(0, bracketTax(x, T.qc) - T.qcBPA * .14);
  return { fed, qc, total: fed + qc };
}
const extraTax = (base, extra) => incomeTax(base + extra).total - incomeTax(base).total;
const marginal = x => extraTax(x, 100) / 100;

// ---------- Deep buyer tools (checked Dec 22, 2026) ----------
// Welcome tax by municipality. Montreal: fin.js. Quebec City 2026 and 2027: 0.5/1/1.5/2.5/3% (ville.quebec.qc.ca).
// Provincial thresholds: 2026 62,900/315,000, 2027 64,400/322,600 (quebec.ca). Towns may set up to 3% above $500,000.
var CHECKED = ['December 28, 2026', '28 décembre 2026'];
var CITY3 = [['mtl', 'City of Montreal', 'Ville de Montréal'], ['qcc', 'Québec City', 'Ville de Québec'], ['other', 'Elsewhere in Quebec', 'Ailleurs au Québec']];
function wtCity(base, city, year, extra) {
  year = Number(year) || 2027;
  if (city === 'mtl') return welcomeTax(base, year);
  const t = year >= 2027 ? [64400, 322600] : [62900, 315000];
  if (city === 'qcc') return r2(bracketTax(base, [[t[0], .005], [t[1], .01], [500000, .015], [750000, .025], [Infinity, .03]]));
  const top = clamp((extra || 0) / 100, .015, .03);
  return r2(bracketTax(base, [[t[0], .005], [t[1], .01], [500000, .015], [Infinity, top]]));
}
// School tax 2026-2027: $0.07899 per $100 of standardized value, first $25,000 exempt (school service centres, July 2026)
var schoolEst = base => r2(Math.max(0, base - 25000) * 0.07899 / 100);
function irr(cf) {
  const npv = r => cf.reduce((s, c, i) => s + c / Math.pow(1 + r, i), 0);
  let lo = -0.95, hi = 1.5;
  if (npv(lo) * npv(hi) > 0) return NaN;
  for (let i = 0; i < 120; i++) { const m = (lo + hi) / 2; if (npv(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function maxWhere(ok, hi) { let lo = 0; if (!ok(0)) return 0; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return lo; }
function yearsRun(loan, rate, years, months) {   // interest and principal per year, Canadian semi-annual compounding
  const j = monthlyRate(rate), p = payment(loan, rate, years), out = [];
  let bal = loan, I = 0, P = 0;
  for (let m = 1; m <= months; m++) {
    const int = bal * j, pr = Math.min(Math.max(p - int, 0), bal);
    I += int; P += pr; bal -= pr;
    if (m % 12 === 0 || m === months) { out.push({ int: I, prin: P, bal }); I = 0; P = 0; }
  }
  return { pmt: p, yrs: out, bal };
}


function L3(c, tr) { return c === 'mtl' ? tr('Montreal', 'Montréal') : c === 'qcc' ? tr('Québec City', 'Ville de Québec') : tr('provincial rates', 'taux provinciaux'); }


// ---------- Deep investor tools (checked Dec 22, 2026). Uses CHECKED, CITY3, wtCity, schoolEst, irr, maxWhere from buyer.js
// MLI Select tiers (CMHC, Dec 2026): 50 pts existing 85% LTV / 40 yrs, 70 pts 95% / 45 yrs, 100 pts 95% / 50 yrs, DCR 1.10.
const FIN = {
  occ: ['Live in one unit, insured (2 to 4 units)', 'Habiter un logement, prêt assuré (2 à 4 logements)'],
  conv: ['Rental, regular loan (2 to 4 units)', 'Locatif, prêt ordinaire (2 à 4 logements)'],
  conv5: ['Regular commercial loan (5+ units)', 'Prêt commercial ordinaire (5 logements et +)'],
  mli50: ['MLI Select 50 points', 'APH Select 50 points'], mli70: ['MLI Select 70 points', 'APH Select 70 points'], mli100: ['MLI Select 100 points', 'APH Select 100 points']
};
const LL = x => x[RT.lang === "fr" ? 1 : 0];
function pvPay(pmt, rate, years) { const j = monthlyRate(rate), n = years * 12; return j > 0 ? pmt * (1 - Math.pow(1 + j, -n)) / j : pmt * n; }

function plexRun(v, price, kind, over) {
  const o = { rents: v.rents, down: null, ...(over || {}) };
  const yr = Number(v.year) || 2027, units = Math.max(1, Math.round(v.units));
  const base = price, wt = wtCity(base, v.city, yr, v.extra);
  const school = v.schoolTax > 0 ? v.schoolTax : schoolEst(price);
  const fixed = v.muniTax + school + v.insurance + v.utilities + v.other;
  const gpr1 = o.rents * 12, egi1 = gpr1 * (1 - v.vacancy / 100);
  const opex1 = fixed + v.maint / 100 * gpr1 + v.mgmt / 100 * egi1, noi1 = egi1 - opex1;
  // financing
  let rate = v.rate, am = v.amort, loan, prem = 0, qst = 0, dcr = 0;
  if (kind === 'occ') {
    const d = o.down ?? minDown(price, units, true); const L = buyLoan(price, Math.min(d, price), units, true, 25, false, false, yr);
    loan = L.loan; prem = L.prem; qst = L.qst; am = 25;
  } else if (kind === 'conv') {
    const d = o.down ?? price * Math.max(20, v.downPct) / 100; loan = Math.max(0, price - d); am = Math.min(v.amort, 30);
  } else if (kind === 'conv5') {
    am = 25; dcr = 1.2; const byV = .75 * price, byD = pvPay(Math.max(0, noi1) / dcr / 12, rate, am);
    loan = Math.max(0, Math.min(byV, byD)); if (o.down != null) loan = Math.min(loan, Math.max(0, price - o.down));
  } else {
    const t = { mli50: [.85, 40], mli70: [.95, 45], mli100: [.95, 50] }[kind]; rate = v.mliRate; am = t[1]; dcr = 1.10;
    const byV = t[0] * price, byD = pvPay(Math.max(0, noi1) / dcr / 12, rate, am);
    loan = Math.max(0, Math.min(byV, byD)); if (o.down != null) loan = Math.min(loan, Math.max(0, price - o.down));
    prem = loan * v.mliPrem / 100; loan += prem;
  }
  const down = Math.max(0, price - (loan - prem));
  const pmt = payment(loan, rate, am), ds = pmt * 12;
  const invested = down + wt + qst + v.closing + v.capex + v.reno;
  // 10-year projection
  const rows = []; let inP = gpr1, mkt = v.market * 12, cfs = [-invested], sumCF = 0;
  for (let y = 1; y <= 11; y++) {
    if (y > 1) {
      inP *= 1 + v.tal / 100; mkt *= 1 + v.mgrow / 100;
      if (y === 2) { inP += v.capex * 0.05 + v.renoRent * 12; mkt += v.renoRent * 12; }
      inP += v.turnover / 100 * Math.max(0, mkt - inP);
    }
    const egi = inP * (1 - v.vacancy / 100), opex = fixed * Math.pow(1 + v.exgrow / 100, y - 1) + v.maint / 100 * inP + v.mgmt / 100 * egi;
    const noi = egi - opex, cf = noi - ds, bal = balanceAfter(loan, rate, am, Math.min(y, am) * 12);
    const valA = price * Math.pow(1 + v.appr / 100, y);
    rows.push({ y, gpr: inP, mkt, egi, opex, noi, cf, bal: Math.max(0, bal), valA });
  }
  for (let y = 0; y < 10; y++) rows[y].valC = rows[y + 1].noi / (v.cap / 100);
  const val = r => v.valMethod === 'cap' ? r.valC : r.valA;
  const r10 = rows[9], sale = val(r10) * (1 - v.sellPct / 100) - r10.bal;
  for (let y = 0; y < 10; y++) { sumCF += rows[y].cf; cfs.push(rows[y].cf + (y === 9 ? sale : 0)); }
  const I = irr(cfs);
  const r1 = rows[0], cap1 = noi1 / price;
  return { kind, price, wt, school, fixed, gpr1, egi1, opex1, noi1, loan, prem, qst, down, rate, am, dcr, pmt, ds, invested, rows, sale, sumCF, irr: I, cap1, cf1: r1.cf,
    dscr: ds > 0 ? noi1 / ds : 9, beo: gpr1 > 0 ? (opex1 + ds) / gpr1 : 9, coc: invested > 0 ? r1.cf / invested : 0, val, units, wealth: sale + sumCF };
}




function addMonths(iso, m) { const [y, mo, d] = iso.split('-').map(Number); const x = new Date(y, mo - 1 + m, d); return x; }
function fmtDate(d) { return d.toLocaleDateString(RT.lang === 'fr' ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'long', day: 'numeric' }); }



// Simulate a Canadian mortgage month by month (semi-annual compounding for fixed rates)
function simulate(bal, segs) {          // segs: [{rate, months, amortLeftYears}]
  let interest = 0, paid = 0;
  for (const s of segs) {
    const pmt = payment(bal, s.rate, s.amort), j = monthlyRate(s.rate);
    for (let i = 0; i < s.months && bal > 0.005; i++) { const int = bal * j; interest += int; const p = Math.min(pmt, bal + int); paid += p; bal = bal + int - p; }
  }
  return { interest, paid, bal: Math.max(0, bal) };
}



const TEN = [1, 2, 3, 4, 5];



// Standard Quebec transfer duty (municipalities without their own higher brackets), 2027 thresholds
function stdWelcome(x) { return bracketTax(x, [[64400, .005], [322600, .01], [Infinity, .015]]); }

function newHome(p, v) {
  const gst = p * .05, qst = p * .09975;
  const pr = v.pr;
  let rg = 0, rq = 0, ft = 0;
  if (pr) {
    rg = Math.min(.36 * gst, 6300) * (p <= 350000 ? 1 : p < 450000 ? (450000 - p) / 100000 : 0);
    rq = Math.min(.5 * qst, 9975) * (p <= 200000 ? 1 : p < 300000 ? (300000 - p) / 100000 : 0);
    if (v.first && v.agree) ft = Math.min(gst, 50000) * (p <= 1000000 ? 1 : p < 1500000 ? (1500000 - p) / 500000 : 0);
  }
  const gR = Math.max(rg, ft);
  return { p, gst, qst, rg, rq, ft, gR, net: p + gst + qst - gR - rq };
}



const PT = [1, 2, 3, 4];
