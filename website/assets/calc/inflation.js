RT.add({
  id: 'inflation', next: ['rents', 'nextrate', 'per100k'],
  g: [{ t: ['Compare', 'Comparer'], f: [
    { id: 'what', t: 's', d: 'rent', l: ['What', 'Quoi'], o: [['rent', 'Rent', 'Le loyer'], ['shelter', 'All housing costs', 'Tous les coûts du logement'], ['all', 'Everything', 'Tout'], ['interest', 'Mortgage interest (Canada)', 'Intérêts hypothécaires (Canada)']] },
    { id: 'amt', t: 'n', d: 1200, l: ['It cost ($)', 'Ça coûtait ($)'] }, { id: 'yr', t: 's', d: '2021', l: ['In November', 'En novembre'], o: ['2021', '2022', '2023', '2024', '2025'].map(y => [y, y, y]) }] }],
  calc(v, tr) {
    const C = MD.cpi, a = C[v.what], [k, x] = MKT.last(a), mo = k.slice(4), b = MKT.at(a, v.yr + mo), now = v.amt * x / b, g = x / b - 1, n = Number(k.slice(0, 4)) - Number(v.yr), m = MKT.mon, L = { rent: tr('Rent in Montreal', 'Le loyer à Montréal'), shelter: tr('Housing in Montreal', 'Le logement à Montréal'), all: tr('Everything in Montreal', 'Tout, à Montréal'), interest: tr('Mortgage interest in Canada', 'Les intérêts hypothécaires au Canada') };
    const yo = s => s.filter(p => p[0] >= '2022-01').map(p => [p[0], (p[1] / MKT.at(s, MKT.back(p[0])) - 1) * 100]), same = v.what === 'all';
    return { say: [tr(`What cost ${$$m(v.amt)} in ${m(v.yr + mo)} costs about ${$$m(now)} now.`, `Ce qui coûtait ${$$m(v.amt)} en ${m(v.yr + mo)} coûte environ ${$$m(now)} maintenant.`), tr(`${L[v.what]}: up ${RT.pct(MKT.yoy(a))} in the last year.`, `${L[v.what]} : ${MKT.sp(MKT.yoy(a))} dans la dernière année.`)],
      big: [[tr('Change', 'Variation'), MKT.sp(g), tr(`since ${m(v.yr + mo)}`, `depuis ${m(v.yr + mo)}`)], [tr('Per year', 'Par année'), MKT.sp(Math.pow(1 + g, 1 / n) - 1), tr('on average', 'en moyenne')]],
      html: MKT.chart(tr('Change over 12 months', 'Variation sur 12 mois'), [{ n: L[v.what], p: yo(a) }, ...(same ? [] : [{ n: L.all, p: yo(C.all) }])], y => RT.pct(y / 100, 0), { zero: true }),
      parts: [{ h: tr('Last 12 months', 'Les 12 derniers mois'), bars: Object.keys(L).map(q => [L[q], MKT.yoy(C[q]), MKT.sp(MKT.yoy(C[q])), q === v.what ? '' : 'b']), note: tr(`To ${m(k)}.`, `Jusqu’en ${m(k)}.`) }],
      warn: [tr('This is the average for the whole city. Your own rent may have moved more or less.', 'C’est la moyenne pour toute la région. Votre propre loyer a pu augmenter plus ou moins que cela.')] };
  },
  how: [['The amount is multiplied by the change in the Consumer Price Index between the two Novembers.', 'Le montant est multiplié par la variation de l’Indice des prix à la consommation entre les deux mois de novembre.'], ['“Rent” is Statistics Canada’s “rented accommodation” for Montreal. Mortgage interest is only published for all of Canada.', '« Loyer » est le « logement en location » de Statistique Canada pour Montréal. Les intérêts hypothécaires sont publiés seulement pour tout le Canada.'], MKT.sc, MKT.dated],
  src: [MKT.S.cpi]
});
