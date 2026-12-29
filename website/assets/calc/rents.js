{
const R = MD.rent, H = MD.vacHist;
RT.add({
  id: 'rents', next: ['rent', 'leasedates', 'rentbuy'],
  g: [{ t: ['Your home', 'Votre logement'], f: [
    { id: 'br', t: 's', d: '2', l: ['Bedrooms', 'Chambres'], o: [['1', '1 bedroom', '1 chambre'], ['2', '2 bedrooms', '2 chambres'], ['3', '3 or more', '3 ou plus']] }, { id: 'rent', t: 'n', d: 1450, l: ['Your rent ($ a month)', 'Votre loyer ($ par mois)'] }] }],
  calc(v, tr) {
    const a = MD.ask[v.br], [k, x] = MKT.last(a), d = x - v.rent, y = MKT.yoy(a), nm = { 1: tr('1-bedroom', '1 chambre'), 2: tr('2-bedroom', '2 chambres'), 3: tr('3-bedroom or bigger', '3 chambres ou plus') }[v.br];
    const F = [...Object.keys(H).sort().map(q => [q, H[q], RT.pct(H[q] / 100, 1), q === '2026' ? '' : 'b']), [tr('2027, forecast', '2027, prévision'), MD.fc.vac27, RT.pct(MD.fc.vac27 / 100, 1), 'b']];
    return { say: [tr(`A ${nm} home listed for rent in Greater Montreal asks about ${$$m(x)} a month.`, `Un logement de ${nm} à louer dans le Grand Montréal est affiché à environ ${$$m(x)} par mois.`), v.rent > 0 ? d > 20 ? tr(`Your rent of ${$$m(v.rent)} is ${$$m(d)} under that.`, `Votre loyer de ${$$m(v.rent)} est de ${$$m(d)} plus bas.`) : d < -20 ? tr(`Your rent of ${$$m(v.rent)} is ${$$m(-d)} above that.`, `Votre loyer de ${$$m(v.rent)} est de ${$$m(-d)} plus haut.`) : tr('Your rent is right around that.', 'Votre loyer est à peu près le même.') : '', tr(`Asking rents moved ${MKT.sp(y)} in a year.`, `Les loyers demandés ont bougé de ${MKT.sp(y)} en un an.`), tr('Listed rents are higher than what most tenants pay, because people who stay have older, lower rents.', 'Les loyers affichés sont plus hauts que ce que paient la plupart des locataires, parce que ceux qui restent ont des loyers plus anciens et plus bas.')],
      big: [[tr('Listed rent', 'Loyer affiché'), $$m(x), MKT.q(k)], [tr('Homes sitting empty', 'Logements vides'), RT.pct(R.vac / 100, 1), tr('rental buildings, October 2026', 'immeubles locatifs, octobre 2026')]],
      parts: [{ h: tr('Two-bedroom rents, October 2026', 'Loyers de deux chambres, octobre 2026'), rows: [[tr('Tenants who stayed', 'Locataires restés en place'), $$m(R.stay)], [tr('Average of all tenants', 'Moyenne de tous les locataires'), $$m(R.r2)], [tr('New tenants', 'Nouveaux locataires'), $$m(R.turn)], [tr('Rented condos', 'Condos loués'), $$m(R.r2condo)]], note: tr('Rental buildings in Greater Montreal, except the last line.', 'Immeubles locatifs du Grand Montréal, sauf la dernière ligne.') },
        { h: tr('Share of rental homes sitting empty', 'Part des logements locatifs vides'), bars: F, note: tr(`More empty homes give tenants more choice. Elsewhere: Québec City ${RT.pct(R.qc / 100, 1)}, Gatineau ${RT.pct(R.gat / 100, 1)}, Canada ${RT.pct(R.can / 100, 1)}.`, `Plus de logements vides donnent plus de choix aux locataires. Ailleurs : Québec ${RT.pct(R.qc / 100, 1)}, Gatineau ${RT.pct(R.gat / 100, 1)}, Canada ${RT.pct(R.can / 100, 1)}.`) },
        { h: tr(`Listed rents, ${nm}`, `Loyers affichés, ${nm}`), table: { head: [tr('Quarter', 'Trimestre'), tr('Rent', 'Loyer')], rows: a.map(([q, r]) => [MKT.q(q), $$m(r)]) } }],
      warn: [tr('These are averages for all of Greater Montreal. The street, the floor and what’s included change a lot.', 'Ce sont des moyennes pour tout le Grand Montréal. La rue, l’étage et ce qui est inclus changent beaucoup de choses.')] };
  },
  how: [['Listed rents come from online ads. The rents people really pay come from CMHC’s survey of rental buildings each October.', 'Les loyers affichés viennent des annonces en ligne. Les loyers vraiment payés viennent de l’enquête de la SCHL auprès des immeubles locatifs chaque octobre.'], MKT.sc, MKT.dated],
  src: [MKT.S.rmr, MKT.S.hmo, MKT.S.ask]
});
}
