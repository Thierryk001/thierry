/* Shared by the market pages: dated official numbers (MD) and one simple line chart.
   To refresh: replace the numbers in market-data.js, raise "asof" and the dates written in this file, then run tools/build.py. */
var MKT = (() => {
  const last = a => a[a.length - 1], fr = () => RT.lang === 'fr';
  const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(Date.UTC(y, (m || 1) - 1, d || 1)); };
  const f = (s, o) => new Intl.DateTimeFormat(fr() ? 'fr-CA' : 'en-CA', { timeZone: 'UTC', ...o }).format(pd(s));
  const day = s => { const t = f(s, { year: 'numeric', month: 'long', day: 'numeric' }); return fr() ? t.replace(/^1 /, '1er ') : t; };
  const mon = s => f(s, { year: 'numeric', month: 'long' });
  const q = s => { const [y, m] = s.split('-').map(Number); return (fr() ? 'T' : 'Q') + (Math.floor((m - 1) / 3) + 1) + ' ' + y; };
  const at = (a, k) => { const x = a.find(p => p[0] === k); return x ? x[1] : null; };
  const back = (k, n = 1) => (Number(k.slice(0, 4)) - n) + k.slice(4);
  const yoy = a => { const [k, v] = last(a), p = at(a, back(k)); return p ? v / p - 1 : null; };
  const rate = x => RT.pct(x / 100, 2);
  const sg = (x, t) => (x > 0 ? '+' : x < 0 ? '−' : '') + t;                 // sign in front of a formatted absolute value
  const sp = (x, d = 1) => sg(x, RT.pct(Math.abs(x), d));
  const nice = r => { const p = Math.pow(10, Math.floor(Math.log10(r || 1))), n = r / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
  const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* series: [{ n: name, p: [[date, value]…], step }], the first one is the main line */
  function chart(title, series, fy, o = {}) {
    const W = 640, H = 270, L = 62, R = 12, T = 14, B = 30, all = series.flatMap(s => s.p), xs = all.map(p => pd(p[0]).getTime()), ys = all.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs); let y0 = o.zero ? Math.min(0, ...ys) : Math.min(...ys), y1 = Math.max(...ys);
    const st = nice((y1 - y0) / 4 || 1); y0 = Math.floor(y0 / st + 1e-9) * st; y1 = Math.ceil(y1 / st - 1e-9) * st;
    const X = t => L + (t - x0) / (x1 - x0 || 1) * (W - L - R), Y = v => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B);
    let g = '';
    for (let v = y0; v <= y1 + st / 1e6; v += st) g += `<line class="g" stroke="#ddd3bf" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text fill="#5b6070" x="${L - 8}" y="${(Y(v) + 5).toFixed(1)}" text-anchor="end">${E(fy(Math.abs(v) < st / 1e6 ? 0 : v))}</text>`;
    const ya = new Date(x0).getUTCFullYear(), yb = new Date(x1).getUTCFullYear();
    for (let y = ya; y <= yb; y++) { const t = Date.UTC(y, 0, 1); if (t >= x0 - 864e5 && X(t) < W - 40) g += `<text fill="#5b6070" x="${X(Math.max(t, x0)).toFixed(1)}" y="${H - 6}">${y}</text>`; }
    series.slice().reverse().forEach(s => {
      const i = series.indexOf(s); let d = '';
      s.p.forEach(([k, v], j) => { const x = X(pd(k).getTime()).toFixed(1), y = Y(v).toFixed(1); d += !j ? `M${x},${y}` : s.step ? `H${x}V${y}` : `L${x},${y}`; });
      if (s.step) d += 'H' + (W - R); g += `<path class="s${i}" fill="none" stroke="${i ? '#8f9bbd' : '#2445a6'}" stroke-width="2.5" d="${d}"/>`;
    });
    return `<figure class="kfig"><figcaption>${E(title)}</figcaption>${series.length > 1 ? `<p class="kleg">${series.map((s, i) => `<span class="s${i}">${E(s.n)}</span>`).join('')}</p>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(title)}">${g}</svg></figure>`;
  }
  const S = {
    rates: [['Bank of Canada: rates on new mortgages', 'Banque du Canada : taux des nouveaux prêts hypothécaires'], 'https://www.bankofcanada.ca/valet/groups/A4_RATES_MORTGAGES'],
    posted: [['Bank of Canada: posted rates', 'Banque du Canada : taux affichés'], 'https://www.bankofcanada.ca/rates/banking-and-financial-statistics/posted-interest-rates-offered-by-chartered-banks/'],
    decision: [['Bank of Canada: December 9, 2026 decision', 'Banque du Canada : décision du 9 décembre 2026'], 'https://www.bankofcanada.ca/2026/12/fad-press-release-2026-12-09/'],
    bonds: [['Bank of Canada: bond yields', 'Banque du Canada : rendements des obligations'], 'https://www.bankofcanada.ca/rates/interest-rates/canadian-bonds/'],
    sched: [['Bank of Canada: 2027 decision dates', 'Banque du Canada : dates des décisions de 2027'], 'https://www.bankofcanada.ca/2026/07/bank-canada-publishes-2027-schedule-policy-interest-rate-announcements-other-major-publications/'],
    prem: [['CMHC: mortgage insurance cost', 'SCHL : coût de l’assurance prêt hypothécaire'], 'https://cmhc-schl.gc.ca/en/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost'],
    ptax: [['Revenu Québec: tax on insurance premiums', 'Revenu Québec : taxe sur les primes d’assurance'], 'https://www.revenuquebec.ca/en/businesses/consumption-taxes/tax-on-insurance-premiums/'],
    ratios: [['CMHC: how the bank’s ratios work', 'SCHL : calcul des ratios de la banque'], 'https://www.cmhc-schl.gc.ca/en/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/calculating-gds-tds'],
    rmr: [['CMHC, Rental Market Report, October 2026', 'SCHL, Rapport sur le marché locatif, octobre 2026'], 'https://www.cmhc-schl.gc.ca/professionals/housing-markets-data-and-research/market-reports/rental-market-reports-major-centres?selected=montrealDiv'],
    hmo: [['CMHC, Housing Market Outlook, summer 2026', 'SCHL, Perspectives du marché de l’habitation, été 2026'], 'https://www.cmhc-schl.gc.ca/en/observer/2026/summer-update-2026-housing-market-outlook'],
    ask: [['Statistics Canada, table 46-10-0092, asking rents', 'Statistique Canada, tableau 46-10-0092, loyers demandés'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=4610009201'],
    cpi: [['Statistics Canada, table 18-10-0004, Consumer Price Index', 'Statistique Canada, tableau 18-10-0004, Indice des prix à la consommation'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000401'],
    starts: [['Statistics Canada, table 34-10-0156, housing starts (CMHC data)', 'Statistique Canada, tableau 34-10-0156, mises en chantier (données de la SCHL)'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3410015601'],
    nhpi: [['Statistics Canada, table 18-10-0205, New Housing Price Index', 'Statistique Canada, tableau 18-10-0205, Indice des prix des logements neufs'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810020501'],
    lfs: [['Statistics Canada, table 14-10-0459, Labour Force Survey', 'Statistique Canada, tableau 14-10-0459, Enquête sur la population active'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410045901'],
    pop: [['Statistics Canada, table 17-10-0009, population estimates', 'Statistique Canada, tableau 17-10-0009, estimations de la population'], 'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710000901'],
    lease: [['Éducaloi: lease renewal and rent increases', 'Éducaloi : renouvellement de bail et hausse de loyer'], 'https://educaloi.qc.ca/capsules/le-renouvellement-de-bail-et-la-hausse-de-loyer'],
    fhsa: [['CRA: First Home Savings Account', 'ARC : CELIAPP'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html'],
    hbp: [['CRA: Home Buyers’ Plan', 'ARC : Régime d’accession à la propriété'], 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans/what-home-buyers-plan.html'],
    str: [['City of Montreal: renting your home to tourists', 'Ville de Montréal : louer sa résidence à des touristes'], 'https://montreal.ca/en/rent-your-principal-residence-to-tourists']
  };
  const sc = ['The figures from Statistics Canada are adapted from the tables listed below. This does not constitute an endorsement by Statistics Canada of this site.', 'Les chiffres de Statistique Canada sont adaptés des tableaux nommés ci-dessous. Cela ne constitue pas une approbation de ce site par Statistique Canada.'];
  const dated = ['Every number shows its own date. The numbers were last collected on December 22, 2026.', 'Chaque chiffre montre sa date. Les chiffres ont été recueillis le 22 décembre 2026.'];
  return { last, day, mon, q, at, back, yoy, rate, sg, sp, chart, S, sc, dated, pd };
})();
