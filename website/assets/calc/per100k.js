{
const N = MD.nl;
RT.add({
  id: 'per100k', next: ['rates', 'quarter', 'incomeneed'],
  g: [{ t: ['Your mortgage', 'Votre hypothèque'], f: [
    { id: 'loan', t: 'n', d: 400000, l: ['Mortgage ($)', 'Hypothèque ($)'] },
    { id: 'amort', t: 's', d: '25', l: ['Years to pay it all', 'Années pour tout rembourser'], o: [['20', '20 years', '20 ans'], ['25', '25 years', '25 ans'], ['30', '30 years', '30 ans']] },
    { id: 'down', t: 's', d: 'i', l: ['Down payment', 'Mise de fonds'], o: [['i', 'Less than 20%', 'Moins de 20 %'], ['u', '20% or more', '20 % ou plus']] }] }],
  calc(v, tr) {
    const s = N[v.down + '5'], A = Number(v.amort), P = r => payment(v.loan, r, A), lo = s.reduce((m, x) => x[1] < m[1] ? x : m), hi = s.reduce((m, x) => x[1] > m[1] ? x : m), n = MKT.last(s), m = MKT.mon, R = MKT.rate, yrs = [...new Set(s.map(x => x[0].slice(0, 4)))].map(y => { const a = s.filter(x => x[0].startsWith(y)); return [y, a.reduce((t, x) => t + x[1], 0) / a.length]; });
    return { say: [tr(`The same ${$$m(v.loan)} mortgage cost ${$$m(P(lo[1]))} a month in ${m(lo[0])}. It costs ${$$m(P(n[1]))} now.`, `La même hypothèque de ${$$m(v.loan)} coûtait ${$$m(P(lo[1]))} par mois en ${m(lo[0])}. Elle en coûte ${$$m(P(n[1]))} maintenant.`), tr(`At the top, in ${m(hi[0])}, it was ${$$m(P(hi[1]))}.`, `Au sommet, en ${m(hi[0])}, c’était ${$$m(P(hi[1]))}.`), tr(`Quick rule: each $100,000 costs about ${$$m(payment(100000, n[1], A))} a month at today’s average.`, `Règle rapide : chaque 100 000 $ coûte environ ${$$m(payment(100000, n[1], A))} par mois au taux moyen actuel.`)],
      big: [[tr('Now', 'Maintenant'), $$m(P(n[1])), `${R(n[1])}, ${m(n[0])}`], [tr('Per $100,000', 'Par 100 000 $'), $$m(payment(100000, n[1], A)), tr('a month', 'par mois')]],
      html: MKT.chart(tr('Your payment at each month’s average 5-year rate', 'Votre versement au taux 5 ans moyen de chaque mois'), [{ n: '', p: s.map(([k, r]) => [k, P(r)]) }], x => $$m(x)),
      parts: [{ h: tr('Year by year', 'Année par année'), table: { head: [tr('Year', 'Année'), tr('Average rate', 'Taux moyen'), tr('Your payment', 'Votre versement')], rows: yrs.map(([y, r]) => [y, R(r), $$m(P(r))]) }, note: tr(`2026 stops at ${m(n[0])}.`, `2026 s’arrête en ${m(n[0])}.`) }], warn: [] };
  },
  how: [['Payments use the Bank of Canada’s average rate on new 5-year fixed mortgages for each month, with semi-annual compounding.', 'Les versements utilisent le taux moyen des nouvelles hypothèques fixes 5 ans de la Banque du Canada pour chaque mois, avec capitalisation semestrielle.'], MKT.dated],
  src: [MKT.S.rates]
});
}
