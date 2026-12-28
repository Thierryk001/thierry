{
const N = MD.nl, l = k => MKT.last(N[k])[1], mo = MKT.last(N.i5)[0];
RT.add({
  id: 'rates', next: ['nextrate', 'quarter', 'per100k'],
  g: [{ t: ['Your mortgage', 'Votre hypothèque'], f: [
    { id: 'loan', t: 'n', d: 400000, l: ['Mortgage ($)', 'Hypothèque ($)'] },
    { id: 'down', t: 's', d: 'i', l: ['Your down payment', 'Votre mise de fonds'], o: [['i', 'Less than 20% (insured)', 'Moins de 20 % (assurée)'], ['u', '20% or more', '20 % ou plus']] },
    { id: 'amort', t: 's', d: '25', l: ['Years to pay it all', 'Années pour tout rembourser'], o: [['25', '25 years', '25 ans'], ['30', '30 years', '30 ans']] },
    { id: 'mine', t: 'n', d: 4.44, l: ['Rate you were offered (%)', 'Taux qu’on vous offre (%)'], h: ['0 if you don’t have one yet.', '0 si vous n’en avez pas encore.'] }] }],
  calc(v, tr) {
    const k = v.down, A = Number(v.amort), f5 = l(k + '5'), va = l(k + 'v'), f3 = l(k + '3'), P = r => payment(v.loan, r, A), q = r => Math.max(5.25, r + 2), m = MKT.mon(mo), R = MKT.rate, post = MKT.last(MD.p5)[1], gap = f5 - va;
    const rows = [[tr('Fixed, 5 years', 'Fixe, 5 ans'), f5], [tr('Fixed, 3 years', 'Fixe, 3 ans'), f3], [tr('Variable', 'Variable'), va], [tr('Big banks’ posted 5-year rate', 'Taux affiché 5 ans des grandes banques'), post], ...(v.mine > 0 ? [[tr('Your offer', 'Votre offre'), v.mine]] : [])];
    const say = [tr(`At the average 5-year fixed rate of ${R(f5)}, a ${$$m(v.loan)} mortgage costs ${$$m(P(f5))} a month.`, `Au taux fixe 5 ans moyen de ${R(f5)}, une hypothèque de ${$$m(v.loan)} coûte ${$$m(P(f5))} par mois.`)];
    if (v.mine > 0) { const d = P(v.mine) - P(f5); say.push(Math.abs(v.mine - f5) < .03 ? tr('Your offer is right at the average.', 'Votre offre est dans la moyenne.') : d > 0 ? tr(`Your offer of ${R(v.mine)} is above the average. It costs ${$$m(d)} more a month, so it’s worth asking for better.`, `Votre offre de ${R(v.mine)} est au-dessus de la moyenne. Elle coûte ${$$m(d)} de plus par mois; ça vaut la peine de demander mieux.`) : tr(`Your offer of ${R(v.mine)} is below the average. It saves ${$$m(-d)} a month.`, `Votre offre de ${R(v.mine)} est sous la moyenne. Elle fait économiser ${$$m(-d)} par mois.`)); }
    say.push(tr(`A variable rate starts ${$$n(gap, 2)} points lower than the 5-year fixed. It comes out cheaper only if variable rates rise by less than about that much, on average, over the five years.`, `Le taux variable commence ${$$n(gap, 2)} point plus bas que le fixe 5 ans. Il revient moins cher seulement si les taux variables montent de moins que ça, en moyenne, pendant les cinq ans.`));
    return { say, big: [[tr('5-year fixed', 'Fixe 5 ans'), R(f5), tr(`${$$m(P(f5))} a month`, `${$$m(P(f5))} par mois`)], [tr('Variable', 'Variable'), R(va), tr(`${$$m(P(va))} a month`, `${$$m(P(va))} par mois`)]],
      html: MKT.chart(tr('Average rate on new mortgages, by month', 'Taux moyen des nouvelles hypothèques, par mois'), [{ n: tr('5-year fixed', 'Fixe 5 ans'), p: N[k + '5'] }, { n: tr('Variable', 'Variable'), p: N[k + 'v'] }], x => RT.pct(x / 100, 0), { zero: true }),
      parts: [{ h: tr('Every rate, side by side', 'Tous les taux, côte à côte'), table: { head: [tr('Rate', 'Taux'), '%', tr('Payment', 'Versement'), tr('Payment the bank tests', 'Versement testé par la banque')], rows: rows.map(([a, r]) => [a, R(r), $$m(P(r)), $$m(P(q(r)))]) }, note: tr(`Averages people really paid in ${m}. The posted rate is from ${MKT.day(MKT.last(MD.p5)[0])}. Almost nobody pays it, but some penalties are based on it.`, `Moyennes vraiment payées en ${m}. Le taux affiché est du ${MKT.day(MKT.last(MD.p5)[0])}. Presque personne ne le paie, mais certaines pénalités en dépendent.`) }],
      warn: [tr(`The averages are for ${m}, the latest month the Bank of Canada has released. Today’s offers can be higher or lower.`, `Les moyennes sont de ${m}, le dernier mois publié par la Banque du Canada. Les offres d’aujourd’hui peuvent être plus hautes ou plus basses.`), ...(A > 25 && k === 'i' ? [tr('An insured mortgage over 25 years is only for first-time buyers or a newly built home.', 'Une hypothèque assurée de plus de 25 ans est réservée aux premiers acheteurs ou aux constructions neuves.')] : [])] };
  },
  how: [['The 5-year rate is the Bank of Canada’s “5 years and over” average for new mortgages. It mixes all lenders and clients.', 'Le taux 5 ans est la moyenne « 5 ans et plus » de la Banque du Canada pour les nouvelles hypothèques. Elle mélange tous les prêteurs et tous les clients.'], ['The bank tests you at the higher of 5.25% or your rate plus 2 points.', 'La banque vous teste au plus élevé de 5,25 % ou votre taux plus 2 points.'], MKT.dated],
  src: [MKT.S.rates, MKT.S.posted]
});
}
