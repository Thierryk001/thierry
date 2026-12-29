RT.add({
  id: 'rentyear', next: ['rentaltax', 'repair', 'taxrate'],
  g: [
    { t: ['The year', 'L’année'], f: [
      { id: 'rent', t: 'n', d: 32000, l: ['Rents for the year ($)', 'Loyers de l’année ($)'] },
      { id: 'exp', t: 'n', d: 9000, l: ['Running costs for the year ($)', 'Frais d’exploitation de l’année ($)'], h: ['Property and school taxes, insurance, repairs, heat, management, accounting.', 'Taxes municipales et scolaires, assurance, réparations, chauffage, gestion, comptabilité.'] },
      { id: 'int', t: 'n', d: 11000, l: ['Mortgage interest for the year ($)', 'Intérêts hypothécaires de l’année ($)'] },
      SALF,
      { id: 'prin', t: 'n', d: 9000, l: ['Mortgage principal paid back ($)', 'Capital hypothécaire remboursé ($)'], h: ['Not deductible. Used only for your cash.', 'Non déductible. Sert seulement à votre encaisse.'] },
      { id: 'vac', t: 'n', d: 2, l: ['Vacancy and unpaid rent (%)', 'Inoccupation et loyers impayés (%)'] }] },
    { t: ['Depreciation', 'Amortissement'], f: [
      { id: 'claim', t: 'c', d: true, l: ['Claim depreciation (CCA)', 'Demander l’amortissement (DPA)'] },
      { id: 'bld', t: 'n', d: 400000, sh: v => v.claim, l: ['Building balance for depreciation ($)', 'Solde du bâtiment pour l’amortissement ($)'], h: ['Building only, never the land. In year 1, the building’s share of the price.', 'Le bâtiment seulement, jamais le terrain. La première année, la part du bâtiment dans le prix.'] },
      { id: 'cls', t: 's', d: '.04', sh: v => v.claim, l: ['Type of building', 'Type de bâtiment'], o: [['.04', 'Most buildings, 4%', 'La plupart des bâtiments, 4 %'], ['.1', 'New building made for rental, 10%', 'Bâtiment neuf conçu pour la location, 10 %']] },
      { id: 'yr', t: 's', d: '.5', sh: v => v.claim, l: ['Which year is it?', 'Quelle année?'], o: [['.5', 'First year, building bought used', 'Première année, bâtiment usagé'], ['1', 'A later year', 'Une année suivante'], ['1.5', 'First year, new building bought after 2024', 'Première année, bâtiment neuf acheté après 2024']] }] }
  ],
  calc(v, tr) {
    const r = TX.rental({ salary: v.sal, rent: v.rent, vac: v.vac, exp: v.exp, int: v.int, prin: v.prin, bld: v.bld, cls: +v.cls, first: +v.yr, claim: v.claim });
    const w = [];
    if (r.blocked) w.push(tr(`Depreciation can’t create or increase a loss. Only ${$$m(r.cca)} of the ${$$m(r.ccaMax)} allowed is used this year. The rest stays for later.`, `L’amortissement ne peut ni créer ni augmenter une perte. Seulement ${$$m(r.cca)} des ${$$m(r.ccaMax)} permis servent cette année. Le reste demeure pour plus tard.`));
    if (r.net < 0) w.push(tr('A loss can be refused when there is no real expectation of profit, or when the rent only shares costs with family.', 'Une perte peut être refusée s’il n’y a pas de réelle attente de profit, ou si le loyer sert seulement à partager les frais avec la famille.'));
    if (v.claim) w.push(tr('Depreciation comes back as taxed income (recapture) if you sell the building for more than its balance. The rental tax planner on this site shows it year by year.', 'L’amortissement revient comme revenu imposé (récupération) si vous vendez le bâtiment plus cher que son solde. Le planificateur fiscal locatif de ce site le montre année par année.'));
    w.push(tr('The principal you pay back is never deductible. Only the interest is.', 'Le capital remboursé n’est jamais déductible. Seuls les intérêts le sont.'));
    return {
      say: [r.net > 0 ? tr(`You would pay about ${$$m(r.tax)} of tax on this rental for the year.`, `Vous paieriez environ ${$$m(r.tax)} d’impôt sur cette location pour l’année.`) : r.net < 0 ? tr(`No tax on this rental. The ${$$m(-r.net)} loss lowers the tax on your other income by about ${$$m(-r.tax)}.`, `Aucun impôt sur cette location. La perte de ${$$m(-r.net)} réduit l’impôt sur vos autres revenus d’environ ${$$m(-r.tax)}.`) : tr('No tax on this rental this year. The deductions bring the taxable profit to zero.', 'Aucun impôt sur cette location cette année. Les déductions ramènent le profit imposable à zéro.'),
        tr(`After the tax and the mortgage, ${$$m(r.after)} is left in your pocket for the year.`, `Après l’impôt et l’hypothèque, il vous reste ${$$m(r.after)} pour l’année.`),
        ...(r.cca > 0 ? [tr(`Claiming ${$$m(r.cca)} of depreciation saves you ${$$m(r.ccaSaved)} this year.`, `Demander ${$$m(r.cca)} d’amortissement vous fait économiser ${$$m(r.ccaSaved)} cette année.`)] : [])],
      big: [[tr('Tax on the rental', 'Impôt sur la location'), $$m(r.tax), '', r.tax > 0 ? 'bad' : 'good'], [tr('Taxable profit', 'Profit imposable'), $$m(r.net), tr('after deductions', 'après déductions')], [tr('Left in your pocket', 'Il vous reste'), $$m(r.after), tr('after tax and mortgage', 'après impôt et hypothèque'), r.after >= 0 ? 'good' : 'bad']],
      parts: [{ h: tr('From rent to pocket', 'Du loyer à votre poche'), rows: [[tr('Rents collected', 'Loyers perçus'), $$m(r.gross)], [tr('Running costs', 'Frais d’exploitation'), '−' + $$m(v.exp)], [tr('Mortgage interest', 'Intérêts hypothécaires'), '−' + $$m(v.int)], [tr('Profit before depreciation', 'Profit avant amortissement'), $$m(r.before), 'tot'], [tr('Depreciation (CCA)', 'Amortissement (DPA)'), '−' + $$m(r.cca)], [tr('Taxable profit', 'Profit imposable'), $$m(r.net), 'tot'], [tr('Principal paid back', 'Capital remboursé'), '−' + $$m(v.prin)], [tr('Tax', 'Impôt'), (r.tax > 0 ? '−' : '+') + $$m(Math.abs(r.tax))], [tr('Left after everything', 'Reste après tout'), $$m(r.after), 'tot']] }],
      warn: w
    };
  },
  how: [TXHOW, ['Depreciation: 4% of the building’s balance for most buildings, half of that in the first year. A new building bought after 2024 can get 1.5 times the rate in its first year.', 'Amortissement : 4 % du solde du bâtiment pour la plupart des bâtiments, la moitié la première année. Un bâtiment neuf acheté après 2024 peut obtenir 1,5 fois le taux la première année.']],
  src: [TSRC.t4036, TSRC.cca, TSRC.rates]
});
