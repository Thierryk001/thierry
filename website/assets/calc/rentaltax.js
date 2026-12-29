RT.add({
  id: 'rentaltax', sec: ['Taxes', 'Fiscalité'],
  name: ['Rental tax planner', 'Planificateur fiscal locatif'],
  sub: ['Depreciation (CCA) year by year, what it saves, the recapture and capital gain when you sell, and whether claiming it pays off.', 'L’amortissement (DPA) année par année, ce qu’il fait économiser, la récupération et le gain en capital à la vente, et si le réclamer est rentable.'],
  next: ['rent', 'commercial', 'renew'],
  g: [
    { t: ['The purchase', 'L’achat'], f: [
      { id: 'price', t: 'n', d: 780000, st: 5000, p: 'price', l: ['Purchase price ($)', 'Prix d’achat ($)'] },
      { id: 'costs', t: 'n', d: 14000, st: 500, l: ['Purchase costs: welcome tax, notary ($)', 'Frais d’achat : taxe de bienvenue, notaire ($)'] },
      { id: 'bpct', t: 'n', d: 72, st: 1, l: ['Building part of the value (%)', 'Part du bâtiment dans la valeur (%)'], h: ['Use the municipal assessment: building ÷ total. Land is not depreciable.', 'Utilisez l’évaluation municipale : bâtiment ÷ total. Le terrain ne s’amortit pas.'] },
      { id: 'newp', t: 'c', d: false, l: ['Building was new, never used, bought after 2024', 'Bâtiment neuf, jamais utilisé, acheté après 2024'] },
      { id: 'pbr', t: 'c', d: false, l: ['New purpose-built rental (4+ units, started after April 15, 2024)', 'Locatif neuf construit à cette fin (4 logements et +, débuté après le 15 avril 2024)'] }
    ] },
    { t: ['While you own it', 'Pendant la détention'], f: [
      { id: 'net', t: 'n', d: 16000, st: 500, l: ['Net rental income before CCA, year 1 ($)', 'Revenu locatif net avant DPA, année 1 ($)'], h: ['Rents minus expenses and mortgage interest.', 'Loyers moins dépenses et intérêts hypothécaires.'] },
      { id: 'g', t: 'n', d: 3, st: .5, l: ['Yearly growth of that income (%)', 'Croissance annuelle de ce revenu (%)'] },
      { id: 'income', t: 'n', d: 85000, st: 1000, p: 'income', l: ['Your other taxable income ($)', 'Votre autre revenu imposable ($)'] },
      { id: 'years', t: 'n', d: 10, st: 1, l: ['Years before you sell', 'Années avant la vente'] }
    ] },
    { t: ['The sale', 'La vente'], f: [
      { id: 'sale', t: 'n', d: 1050000, st: 5000, l: ['Sale price ($)', 'Prix de vente ($)'] },
      { id: 'sc', t: 'n', d: 4.6, st: .1, l: ['Selling costs (% of price)', 'Frais de vente (% du prix)'] },
      { id: 'disc', t: 'n', d: 5, st: .5, l: ['Value of money over time (%)', 'Valeur de l’argent dans le temps (%)'] }
    ] }
  ],
  calc(v, tr) {
    const cost = v.price + v.costs, bshare = v.bpct / 100, cb = cost * bshare;
    const rate = v.pbr ? .10 : .04, H = Math.max(1, Math.round(v.years));
    let ucc = cb, saved = 0, pvSaved = 0, claims = 0;
    const rows = [];
    for (let y = 1; y <= H; y++) {
      const inc = v.net * Math.pow(1 + v.g / 100, y - 1);
      const f = y === 1 ? (v.newp ? 1.5 : .5) : 1;
      const claim = Math.min(ucc * rate * f, Math.max(0, inc));
      const s = extraTax(v.income, inc) - extraTax(v.income, inc - claim);
      ucc -= claim; saved += s; claims += claim; pvSaved += s / Math.pow(1 + v.disc / 100, y);
      if (y <= 10 || y === H) rows.push([String(y), $$m(inc), $$m(claim), $$m(ucc), $$m(s)]);
    }
    const P = v.sale, pb = P * bshare, sell = P * v.sc / 100;
    const recap = Math.max(0, Math.min(pb, cb) - ucc), tloss = pb < ucc ? ucc - pb : 0;
    const gain = P - sell - cost;
    const taxable = Math.max(0, gain) * .5;
    const withCCA = extraTax(v.income, recap + taxable - tloss), without = extraTax(v.income, taxable);
    const recapTax = withCCA - without;
    const net = saved - recapTax, pvNet = pvSaved - recapTax / Math.pow(1 + v.disc / 100, H);
    const say = [tr(`Claiming CCA saves about ${$$m(saved)} of tax over ${H} years. At the sale, ${$$m(recap)} of it comes back as recapture, about ${$$m(recapTax)} of tax.`, `Réclamer la DPA fait économiser environ ${$$m(saved)} d’impôt sur ${H} ans. À la vente, ${$$m(recap)} revient en récupération, environ ${$$m(recapTax)} d’impôt.`),
      tr(`Net effect: ${$$m(net)} in your pocket, or ${$$m(pvNet)} counting the value of money over time. ${pvNet > 0 ? 'Claiming pays off mainly because you pay the tax back later.' : 'Claiming does not pay off here, since the recapture is taxed at a higher rate than what it saved.'}`, `Effet net : ${$$m(net)} dans vos poches, ou ${$$m(pvNet)} en tenant compte de la valeur de l’argent. ${pvNet > 0 ? 'Réclamer est rentable surtout parce que l’impôt est remboursé plus tard.' : 'Réclamer n’est pas rentable ici, car la récupération est imposée à un taux plus élevé que l’économie.'}`)];
    const warn = [tr('CCA cannot create or increase a rental loss, so years with little income allow little or no claim.', 'La DPA ne peut pas créer ni augmenter une perte locative : les années de faible revenu permettent peu ou pas de déduction.')];
    if (tloss > 0) warn.push(tr('The building part sells for less than its UCC. A terminal loss may be limited when the land rises in value: ask an accountant.', 'La partie bâtiment se vend moins que sa FNACC. Une perte finale peut être limitée si le terrain prend de la valeur : consultez un comptable.'));
    if (v.pbr) warn.push(tr('The 10% rate needs at least 4 units or 10 rooms, 90% rented for 28 days or more, construction started after April 15, 2024 and before 2031, ready before 2036.', 'Le taux de 10 % exige au moins 4 logements ou 10 chambres, 90 % loués pour 28 jours ou plus, une construction débutée après le 15 avril 2024 et avant 2031, prête avant 2036.'));
    if (v.newp) warn.push(tr('The faster first year (1.5 times the rate, no half-year rule) applies to property never used before, bought after 2024 and ready before 2030.', 'La première année accélérée (1,5 fois le taux, sans règle de la demi-année) vise un bien jamais utilisé, acheté après 2024 et prêt avant 2030.'));
    warn.push(tr('Owned less than 365 days, a gain on a home is usually taxed in full as business income (flipping rule).', 'Détenu moins de 365 jours, le gain sur un logement est en général imposé en entier comme revenu d’entreprise (règle sur la revente précipitée).'));
    return {
      big: [[tr('Tax saved by CCA', 'Impôt économisé par la DPA'), $$m(saved), H + tr(' years', ' ans'), 'good'], [tr('Tax on recapture', 'Impôt sur la récupération'), $$m(recapTax), tr('at the sale', 'à la vente'), 'bad'],
        [tr('Capital gain', 'Gain en capital'), $$m(gain), tr('half is taxable', 'la moitié est imposable')], [tr('Net benefit today', 'Avantage net aujourd’hui'), $$m(pvNet), tr('present value', 'valeur actuelle'), pvNet >= 0 ? 'good' : 'bad']],
      say, warn,
      parts: [{ h: tr('Year by year', 'Année par année'), table: { head: [tr('Year', 'Année'), tr('Income', 'Revenu'), tr('CCA', 'DPA'), tr('UCC left', 'FNACC restante'), tr('Tax saved', 'Impôt économisé')], rows } },
        { h: tr('At the sale', 'À la vente'), rows: [
          [tr('Sale price', 'Prix de vente'), $$m(P)], [tr('Selling costs', 'Frais de vente'), '−' + $$m(sell)], [tr('Cost with purchase costs', 'Coût avec frais d’achat'), '−' + $$m(cost)],
          [tr('Capital gain', 'Gain en capital'), $$m(gain), 'tot'], [tr('Taxable half', 'Moitié imposable'), $$m(taxable)],
          [tr('Building cost', 'Coût du bâtiment'), $$m(cb)], [tr('UCC at the sale', 'FNACC à la vente'), $$m(ucc)], [tr('Recapture (taxed in full)', 'Récupération (imposée en entier)'), $$m(recap)],
          [tr('Tax on the gain', 'Impôt sur le gain'), $$m(without)], [tr('Extra tax from recapture', 'Impôt de plus pour la récupération'), $$m(recapTax)]
        ] }]
    };
  },
  how: [
    ['Class 1 buildings: 4% a year on the declining balance (UCC), half in the first year. Bought new after 2024: 1.5 times in year 1. New purpose-built rentals: 10%.', 'Catégorie 1 : 4 % par année sur le solde dégressif (FNACC), la moitié la première année. Acheté neuf après 2024 : 1,5 fois l’année 1. Locatif neuf construit à cette fin : 10 %.'],
    ['Tax saved each year uses the 2027 federal and Quebec brackets on top of your other income, with the 16.5% Quebec abatement. Quebec follows the same CCA rules.', 'L’impôt économisé chaque année utilise les tranches 2027 fédérales et du Québec en plus de votre autre revenu, avec l’abattement de 16,5 % du Québec. Le Québec suit les mêmes règles de DPA.'],
    ['At the sale: recapture = the lower of building proceeds and building cost − UCC, taxed in full. Capital gain = price − selling costs − cost, 50% taxable. The building’s share of the price uses the same % as at purchase.', 'À la vente : récupération = le plus bas entre le produit du bâtiment et son coût − FNACC, imposée en entier. Gain en capital = prix − frais de vente − coût, imposable à 50 %. La part du bâtiment dans le prix utilise le même % qu’à l’achat.']
  ],
  src: [
    [['CRA: 2027 federal brackets (guide T4127)', 'ARC : tranches fédérales 2027 (guide T4127)'], 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html'],
    [['Revenu Québec: 2027 parameters', 'Revenu Québec : paramètres 2027'], 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/'],
    [['EY: accelerated CCA and purpose-built rentals', 'EY : DPA accélérée et logements locatifs'], 'https://www.ey.com/en_gl/technical/tax-alerts/canada-tables-bill-with-accelerated-capital-cost-allowance-and-other-immediate-expensing-measures'],
    [['Revenu Québec: capital cost allowance guide', 'Revenu Québec : guide de la déduction pour amortissement'], 'https://www.revenuquebec.ca/en/online-services/forms-and-publications/tpw-130-g-v/capital-cost-allowance-guide/']
  ]
});
