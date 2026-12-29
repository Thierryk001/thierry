/* Quebec home-buying rules and mortgage math shared by the two calculators.
   Every number here comes from an official source; see the "Sources" section on each page.
   Update the tables when the rules change (welcome-tax brackets change every January 1). */
(function () {
  const QC = {};
  const FR = /^fr/i.test(document.documentElement.lang || ''), LOC = FR ? 'fr-CA' : 'en-CA', T = (en, fr) => FR ? fr : en;
  QC.fr = FR; QC.t = T;
  QC.money = new Intl.NumberFormat(LOC, {style: 'currency', currency: 'CAD', maximumFractionDigits: 0});
  QC.money2 = new Intl.NumberFormat(LOC, {style: 'currency', currency: 'CAD', minimumFractionDigits: 2, maximumFractionDigits: 2});
  QC.m = x => QC.money.format(Math.round(x) || 0);
  QC.m2 = x => QC.money2.format(x || 0);
  QC.signed = x => (x < 0 ? '− ' : '+ ') + QC.money2.format(Math.abs(x));
  QC.pct = (x, d = 2) => { const v = (x * 100).toFixed(d).replace(/\.?0+$/, ''); return FR ? v.replace('.', ',') + '\u00a0%' : v + '%' };
  QC.esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  /* ---------- Mortgage math (Interest Act: fixed rates compounded twice a year) ---------- */
  QC.monthlyRate = ratePct => Math.pow(1 + ratePct / 200, 1 / 6) - 1;
  QC.payment = (loan, ratePct, years) => {
    const i = QC.monthlyRate(ratePct), n = Math.round(years * 12);
    if (loan <= 0 || n <= 0) return 0;
    return i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
  };
  /* year-by-year amortization schedule */
  QC.schedule = (loan, ratePct, years) => {
    const i = QC.monthlyRate(ratePct), pay = QC.payment(loan, ratePct, years), out = [];
    let bal = loan;
    for (let y = 1; y <= years; y++) {
      let it = 0, pr = 0, paid = 0;
      for (let k = 0; k < 12 && bal > .005; k++) {
        const int = bal * i, p = Math.min(pay - int, bal);
        it += int; pr += p; paid += int + p; bal -= p;
      }
      out.push({year: y, paid, interest: it, principal: pr, balance: Math.max(0, bal)});
    }
    return out;
  };

  /* ---------- Down payment and default insurance (CMHC / Sagen / Canada Guaranty) ---------- */
  QC.minDown = (price, units, owner) => {
    if (!owner || price >= 1500000) return price * .20;
    if (units >= 3) return price * .10;
    return price <= 500000 ? price * .05 : 25000 + (price - 500000) * .10;
  };
  QC.premiumRate = ltv => ltv <= .80 ? 0 : ltv <= .85 ? .028 : ltv <= .90 ? .031 : ltv <= .95 ? .04 : null;
  /* Quebec tax on insurance premiums: 9%, 9.975% for premiums paid from January 1, 2027 */
  QC.premiumTaxRate = year => year >= 2027 ? .09975 : .09;

  QC.mortgage = ({price, down, ratePct, years, units = 1, owner = true, ftb = false, newBuild = false, year = 2027}) => {
    const r = {warn: []};
    down = Math.max(0, Math.min(down, price));
    r.down = down;
    const base = price - down, ltv = price > 0 ? Math.round(base / price * 10000) / 10000 : 0;
    r.min = QC.minDown(price, units, owner); r.base = base; r.ltv = ltv;
    if (price > 0 && down + .5 < r.min) r.warn.push(T(`The minimum down payment for this property is about ${QC.m(Math.ceil(r.min))} (${QC.pct(r.min / price, 1)}). The numbers are still shown so you can compare.`, `La mise de fonds minimale pour cette propriété est d'environ ${QC.m(Math.ceil(r.min))} (${QC.pct(r.min / price, 1)}). Les chiffres restent affichés pour que vous puissiez comparer.`));
    r.insured = owner && price < 1500000 && ltv > .80;
    r.prem = 0; r.premRate = 0; r.premTax = 0; r.premTaxRate = QC.premiumTaxRate(year);
    if (r.insured) {
      const pr = QC.premiumRate(ltv);
      if (pr === null) r.warn.push(T('Borrowing more than 95% of the price cannot be insured, so no lender will offer this loan.', 'Un emprunt de plus de 95\u00a0% du prix ne peut pas être assuré, donc aucun prêteur n\'offrira ce prêt.'));
      else { r.premRate = pr + (years > 25 ? .002 : 0); r.prem = base * r.premRate; r.premTax = r.prem * r.premTaxRate }
      if (years > 25 && !ftb && !newBuild) r.warn.push(T('With less than 20% down, a 30-year amortization is only allowed for first-time buyers or a newly built home. Otherwise the maximum is 25 years.', 'Avec moins de 20\u00a0% de mise de fonds, un amortissement de 30 ans n\'est permis que pour les premiers acheteurs ou une maison neuve. Sinon, le maximum est de 25 ans.'));
      if (units >= 3 && ltv > .90) r.warn.push(T('With 3 or 4 units, an insured loan goes up to 90% of the price (10% down).', 'Avec 3 ou 4 logements, un prêt assuré peut aller jusqu\'à 90\u00a0% du prix (10\u00a0% de mise de fonds).'));
    }
    if (!owner && ltv > .80) r.warn.push(T('For a rental property you will not live in, lenders generally ask for at least 20% down, and the loan cannot be insured the usual way.', 'Pour un immeuble locatif que vous n\'habiterez pas, les prêteurs exigent généralement au moins 20\u00a0% de mise de fonds, et le prêt ne peut pas être assuré de la façon habituelle.'));
    r.loan = base + r.prem;
    r.i = QC.monthlyRate(ratePct);
    r.pay = QC.payment(r.loan, ratePct, years);
    r.sched = QC.schedule(r.loan, ratePct, years);
    r.totalPaid = r.sched.reduce((a, y) => a + y.paid, 0);
    r.totalInt = r.sched.reduce((a, y) => a + y.interest, 0);
    /* stress test (OSFI B-20 and the federal rule for insured loans): greater of 5.25% or the contract rate + 2 points */
    r.qualRate = Math.max(5.25, ratePct + 2);
    r.qualPay = QC.payment(r.loan, r.qualRate, years);
    return r;
  };

  /* ---------- Welcome tax (droits de mutation immobilière) ---------- */
  /* Act respecting duties on transfers of immovables; brackets indexed every January 1.
     Montreal sets its own higher rates above $552,300 (montreal.ca). */
  const BR = {
    quebec: {2026: [[62900, .005], [315000, .01], [Infinity, .015]],
             2027: [[64400, .005], [322600, .01], [Infinity, .015]]},
    montreal: {2026: [[62900, .005], [315000, .01], [552300, .015], [1104700, .02], [2136500, .025], [3113000, .035], [Infinity, .04]],
               2027: [[64400, .005], [322600, .01], [552300, .015], [1104700, .02], [2136500, .025], [3113000, .035], [Infinity, .04]]}
  };
  QC.mtlFactor = {2026: 1.00, 2027: 1.04};   /* Montreal comparative factor for the assessment value */
  QC.welcomeTax = (base, place, year) => {
    const t = (BR[place] || BR.quebec)[year] || BR.quebec[2027];
    let tax = 0, lo = 0; const steps = [];
    for (const [hi, rate] of t) {
      if (base > lo) { const part = Math.min(base, hi) - lo; tax += part * rate; steps.push({lo, hi, rate, part, tax: part * rate}) }
      lo = hi;
    }
    return {tax, steps};
  };
  /* Quebec refundable tax credit for access to property (homes acquired from January 1, 2026):
     100% of the first $5,000 of welcome tax + 25% of the next $3,500, so at most $5,875 */
  QC.welcomeCredit = wt => Math.min(wt, 5000) + .25 * Math.max(0, Math.min(wt, 8500) - 5000);

  /* ---------- GST and QST on a newly built home ---------- */
  QC.newHomeTax = (price, ftb) => {
    const gst = price * .05, qst = price * .09975;
    /* GST new housing rebate: 36% of the GST, max $6,300; full up to $350,000, phased out to $450,000 */
    let gstReb = price <= 350000 ? Math.min(gst * .36, 6300) : price < 450000 ? 6300 * (450000 - price) / 100000 : 0;
    /* QST new housing rebate: 50% of the QST, max $9,975; full up to $200,000, phased out to $300,000 */
    const qstReb = price <= 200000 ? Math.min(qst * .5, 9975) : price < 300000 ? 9975 * (300000 - price) / 100000 : 0;
    /* federal First-Time Home Buyers' GST Rebate: all the GST up to $50,000 for homes up to $1M, phased out to $1.5M */
    let fthb = 0;
    if (ftb) {
      fthb = price <= 1000000 ? Math.min(gst, 50000) : price < 1500000 ? 50000 * (1500000 - price) / 500000 : 0;
      fthb = Math.max(0, Math.min(fthb, gst - gstReb));   /* the two rebates together never exceed the GST paid */
    }
    return {gst, qst, gstReb, qstReb, fthb, net: gst + qst - gstReb - qstReb - fthb};
  };

  /* ---------- little view helpers ---------- */
  QC.row = (label, value, o = {}) => `<div class="row${o.cls ? ' ' + o.cls : ''}"><span>${label}</span><b>${value}</b>${o.bar != null ? `<span class="bar"><i style="width:${Math.max(0, Math.min(100, o.bar)).toFixed(1)}%"></i></span>` : ''}${o.why ? `<span class="why">${o.why}</span>` : ''}</div>`;

  /* a bar chart drawn in SVG. series: [{key, color, label}], stacked; line: optional {key, color, label} on its own scale */
  QC.chart = (data, {series, line, xLabel = T('Year', 'Année'), signed = false, width = 720}) => {
    const W = Math.max(300, Math.round(width)), H = Math.round(Math.max(240, Math.min(320, W * .42))), L = W < 500 ? 46 : 62, R = line ? L + 4 : 16, TM = 16, B = 36, w = W - L - R, h = H - TM - B;
    const tot = d => series.reduce((a, s) => a + (d[s.key] || 0), 0);
    let max = Math.max(1, ...data.map(d => Math.max(0, tot(d)))), min = signed ? Math.min(0, ...data.map(tot)) : 0;
    const nice = v => { if (v === 0) return 0; const s = Math.sign(v), a = Math.abs(v), p = Math.pow(10, Math.floor(Math.log10(a))), m = a / p; return s * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p };
    max = nice(max); if (min < 0) min = -nice(-min);
    if (signed) { const a = Math.max(max, -min, 1); max = a; min = -a }   /* zero in the middle, so it lines up with the line's zero */
    const y = v => TM + h - (v - min) / (max - min) * h, n = data.length, bw = w / n;
    const fmt = v => { const a = Math.abs(v); return (v < 0 ? '−' : '') + (FR ? (a >= 1e6 ? (a / 1e6).toFixed(a % 1e6 ? 1 : 0).replace('.', ',') + '\u00a0M$' : a >= 1e3 ? Math.round(a / 1e3) + '\u00a0k$' : Math.round(a) + '\u00a0$') : (a >= 1e6 ? '$' + (a / 1e6).toFixed(a % 1e6 ? 1 : 0) + 'M' : a >= 1e3 ? '$' + Math.round(a / 1e3) + 'k' : '$' + Math.round(a))) };
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Chart by year', 'Graphique par année')}" preserveAspectRatio="xMidYMid meet">`;
    for (let k = 0; k <= 4; k++) { const v = min + (max - min) * k / 4, yy = y(v); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="rgba(27,40,80,${v === 0 && min < 0 ? .35 : .08})"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end">${fmt(v)}</text>` }
    data.forEach((d, k) => {
      let acc = 0; const x = L + k * bw + bw * .16, bwi = bw * .68;
      for (const se of series) {
        const v = d[se.key] || 0; if (!v) continue;
        if (signed) { const col = typeof se.color === 'function' ? se.color(v) : se.color; s += `<rect x="${x}" y="${Math.min(y(0), y(v))}" width="${bwi}" height="${Math.abs(y(v) - y(0))}" fill="${col}" rx="2"><title>${T('Year ' + d.year + ': ', 'Année ' + d.year + '\u00a0: ')}${se.label} ${QC.m(v)}</title></rect>` }
        else { s += `<rect x="${x}" y="${y(acc + v)}" width="${bwi}" height="${y(acc) - y(acc + v)}" fill="${se.color}"><title>${T('Year ' + d.year + ': ', 'Année ' + d.year + '\u00a0: ')}${se.label} ${QC.m(v)}</title></rect>`; acc += v }
      }
      const step = bw < 16 ? 5 : bw < 30 ? 2 : 1;
      if (d.year % step === 0 || d.year === 1) s += `<text x="${L + k * bw + bw / 2}" y="${H - B + 18}" text-anchor="middle">${d.year}</text>`;
    });
    if (line) {
      const lmax = nice(Math.max(1, ...data.map(d => Math.abs(d[line.key] || 0)))), lmin = line.signed ? -lmax : 0;
      const ly = v => TM + h - (v - lmin) / (lmax - lmin) * h;
      const pts = data.map((d, k) => `${(L + k * bw + bw / 2).toFixed(1)},${ly(d[line.key] || 0).toFixed(1)}`).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="${line.color}" stroke-width="2.5" stroke-linejoin="round"/>`;
      for (let k = 0; k <= 4; k++) { const v = lmin + (lmax - lmin) * k / 4; s += `<text x="${W - 2}" y="${ly(v) + 4}" text-anchor="end">${fmt(v)}</text>` }
    }
    s += `<text x="${L + w / 2}" y="${H - 2}" text-anchor="middle" class="ax">${xLabel}</text></svg>`;
    return s;
  };

  /* expanding "see more" panels: <button data-open="id"> + <div class="more" id="id"><div>...</div></div> */
  QC.openers = () => document.querySelectorAll('[data-open]').forEach(b => {
    const box = document.getElementById(b.dataset.open), lbl = b.querySelector('.lbl'), shut = lbl ? lbl.textContent : '', open = b.dataset.close || T('Hide', 'Masquer');
    b.setAttribute('aria-controls', box.id); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      const o = !box.classList.contains('on');
      box.classList.toggle('on', o); b.setAttribute('aria-expanded', o); if (lbl) lbl.textContent = o ? open : shut;
      if (o) setTimeout(() => box.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}), 120);
    });
  });

  window.QC = QC;
})();
