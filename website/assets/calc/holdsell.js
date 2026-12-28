RT.add({
  id: 'holdsell', sec: ['Plexes and investing', 'Plex et investissement'], checked: CHECKED,
  name: ['Keep or sell your rental', 'Garder ou vendre votre immeuble locatif'],
  sub: ['Sell now and invest the cash, or keep it for years: after broker fees, the mortgage penalty, capital gains tax and recaptured depreciation. Shows the value growth where both choices tie.', 'Vendre maintenant et placer l’argent, ou garder l’immeuble : après la rétribution du courtier, la pénalité, l’impôt sur le gain et la récupération d’amortissement. Montre la hausse de valeur où les deux choix s’équivalent.'],
  next: ['rentaltax', 'renew', 'plexscore'],
  g: [
    { t: ['The building today', 'L’immeuble aujourd’hui'], f: [
      { id: 'value', t: 'n', d: 850000, st: 5000, p: 'price', l: ['Value today ($)', 'Valeur aujourd’hui ($)'] },
      { id: 'acb', t: 'n', d: 560000, st: 5000, l: ['What you paid, plus fees and improvements ($)', 'Prix payé, plus frais et améliorations ($)'], h: ['Your adjusted cost base.', 'Votre prix de base rajusté.'] },
      { id: 'bcost', t: 'n', d: 390000, st: 5000, l: ['Building part of what you paid ($)', 'Part du bâtiment dans le prix payé ($)'] },
      { id: 'ucc', t: 'n', d: 340000, st: 5000, l: ['Building value left after depreciation claimed ($)', 'Valeur du bâtiment après amortissement réclamé ($)'], h: ['Undepreciated capital cost. Same as the building part if you never claimed any.', 'Fraction non amortie. Égale à la part du bâtiment si vous n’en avez jamais réclamé.'] },
      { id: 'land', t: 'n', d: 35, st: 5, l: ['Land share of the sale price (%)', 'Part du terrain dans le prix de vente (%)'] },
      { id: 'noi', t: 'n', d: 42000, st: 500, p: 'noi', l: ['Net operating income per year ($)', 'Revenu net d’exploitation par année ($)'] }
    ] },
    { t: ['Mortgage', 'Hypothèque'], f: [
      { id: 'bal', t: 'n', d: 380000, st: 1000, p: 'balance', l: ['Balance ($)', 'Solde ($)'] },
      { id: 'rate', t: 'n', d: 4.5, st: .01, p: 'rate', l: ['Rate (%)', 'Taux (%)'] },
      { id: 'amort', t: 'n', d: 20, st: 1, p: 'amortLeft', l: ['Years left to pay', 'Années restantes'] },
      { id: 'pen', t: 'n', d: 6000, st: 500, l: ['Penalty to pay it off now ($)', 'Pénalité pour le rembourser maintenant ($)'], h: ['See the renewal planner or ask your lender.', 'Voir le planificateur de renouvellement ou demandez au prêteur.'] }
    ] },
    { t: ['Selling', 'Vente'], f: [
      { id: 'comm', t: 'n', d: 4.5, st: .25, l: ['Broker fee before tax (%)', 'Rétribution avant taxes (%)'] },
      { id: 'notary', t: 'n', d: 1500, st: 100, l: ['Notary, certificate, discharge ($)', 'Notaire, certificat, quittance ($)'] },
      { id: 'owners', t: 's', d: '1', l: ['Owners sharing the gain', 'Propriétaires qui partagent le gain'], o: [['1', 'One', 'Un'], ['2', 'Two, equal shares', 'Deux, parts égales']] },
      { id: 'income', t: 'n', d: 85000, st: 1000, p: 'income', l: ['Each owner’s other taxable income ($)', 'Autre revenu imposable de chaque propriétaire ($)'] }
    ] },
    { t: ['If you keep it', 'Si vous gardez'], f: [
      { id: 'years', t: 'n', d: 10, st: 1, min: 1, l: ['Years to keep', 'Années à garder'] },
      { id: 'appr', t: 'n', d: 3, st: .5, l: ['Value growth (%/yr)', 'Hausse de valeur (%/an)'] },
      { id: 'ng', t: 'n', d: 3, st: .5, l: ['Net income growth (%/yr)', 'Hausse du revenu net (%/an)'] },
      { id: 'alt', t: 'n', d: 5, st: .25, l: ['After-tax return on money invested elsewhere (%/yr)', 'Rendement après impôt de l’argent placé ailleurs (%/an)'] }
    ] }
  ],
  calc(v, tr) {
    const n = v.owners === '2' ? 2 : 1, tx = 1.14975;
    const taxOn = (taxable) => n * extraTax(v.income, taxable / n);
    const saleCalc = (val, bal, pen) => {
      const costs = val * v.comm / 100 * tx + v.notary;
      const gain = Math.max(0, val - costs - v.acb), rec = Math.max(0, Math.min(v.bcost, val * (1 - v.land / 100)) - v.ucc);
      const tax = taxOn(gain * .5 + rec), net = val - costs - bal - pen - tax;
      return { costs, gain, rec, tax, net, payoff: bal + pen };
    };
    const now = saleCalc(v.value, v.bal, v.pen), N = Math.max(1, Math.round(v.years)), a = v.alt / 100;
    const keep = (appr) => {
      const pmt = payment(v.bal, v.rate, v.amort); let acc = 0, prevBal = v.bal, rows = [];
      for (let y = 1; y <= N; y++) {
        const noi = v.noi * Math.pow(1 + v.ng / 100, y - 1), bal = y * 12 >= v.amort * 12 ? 0 : Math.max(0, balanceAfter(v.bal, v.rate, v.amort, y * 12));
        const paidY = Math.min(pmt * 12, prevBal > 0 ? pmt * 12 : 0), interest = Math.max(0, paidY - (prevBal - bal));
        const t = taxOn(noi - interest), cf = noi - paidY - t; acc = acc * (1 + a) + cf;
        rows.push({ y, noi, interest, t, cf, bal, val: v.value * Math.pow(1 + appr / 100, y) }); prevBal = bal;
      }
      const end = rows[N - 1], s = saleCalc(end.val, end.bal, 0);
      return { rows, acc, s, wealth: s.net + acc };
    };
    const K = keep(v.appr), sellW = now.net * Math.pow(1 + a, N);
    const be = solve(g => keep(g).wealth, -10, 20, sellW);
    const beOk = keep(-10).wealth <= sellW && keep(20).wealth >= sellW;
    const equity = v.value - v.bal, r1 = K.rows[0];
    const eqRet = equity > 0 ? (r1.noi - r1.interest - r1.t + v.value * v.appr / 100) / equity : 0;
    const win = K.wealth >= sellW;
    const say = [win ? tr(`Keeping it for ${N} years leaves you about ${$$m(K.wealth - sellW)} richer than selling now, with ${$$p(v.appr / 100, 1)} yearly value growth.`, `Garder ${N} ans vous laisse environ ${$$m(K.wealth - sellW)} de plus que vendre maintenant, avec une hausse de valeur de ${$$p(v.appr / 100, 1)} par année.`)
      : tr(`Selling now and investing at ${$$p(a, 1)} leaves you about ${$$m(sellW - K.wealth)} richer after ${N} years.`, `Vendre maintenant et placer à ${$$p(a, 1)} vous laisse environ ${$$m(sellW - K.wealth)} de plus après ${N} ans.`)];
    say.push(beOk ? tr(`Both choices tie at ${$$p(be / 100, 2)} yearly value growth. Above that, keeping wins.`, `Les deux choix s’équivalent à une hausse de valeur de ${$$p(be / 100, 2)} par année. Au-dessus, garder l’emporte.`) : tr('One choice wins at any value growth from −10% to 20%.', 'Un des choix gagne peu importe la hausse de valeur, de −10 % à 20 %.'));
    say.push(tr(`Selling today, you would keep ${$$m(now.net)} after fees, the mortgage, the penalty and ${$$m(now.tax)} of tax.`, `En vendant aujourd’hui, vous garderiez ${$$m(now.net)} après les frais, l’hypothèque, la pénalité et ${$$m(now.tax)} d’impôt.`));
    say.push(tr(`Your ${$$m(equity)} of equity earns about ${$$p(eqRet)} this year from rent and value growth, compared with ${$$p(a, 1)} elsewhere.`, `Votre avoir de ${$$m(equity)} rapporte environ ${$$p(eqRet)} cette année en loyers et en valeur, contre ${$$p(a, 1)} ailleurs.`));
    const warn = [tr('Tax uses 2027 federal and Quebec brackets with basic credits only, for every year. Have an accountant run the real sale.', 'L’impôt utilise les tranches 2027 fédérales et du Québec avec les crédits de base, pour toutes les années. Faites calculer la vraie vente par un comptable.'),
      tr('A home you lived in may be partly sheltered by the principal residence exemption. Not counted here.', 'Une propriété habitée peut être en partie protégée par l’exemption pour résidence principale. Non comptée ici.')];
    if (now.rec > 0) warn.push(tr(`${$$m(now.rec)} of depreciation comes back as income in full when you sell.`, `${$$m(now.rec)} d’amortissement revient en revenu au complet à la vente.`));
    if (now.gain > 0) warn.push(tr('If the buyer pays over several years, a capital gains reserve can spread the gain over up to 5 years and lower the tax.', 'Si l’acheteur paie sur plusieurs années, une provision pour gain en capital peut étaler le gain sur jusqu’à 5 ans et baisser l’impôt.'));
    return {
      big: [[tr('Better choice', 'Meilleur choix'), win ? tr('Keep it', 'Garder') : tr('Sell now', 'Vendre'), tr(`over ${N} years`, `sur ${N} ans`), 'good'],
        [tr('Difference', 'Écart'), $$m(Math.abs(K.wealth - sellW)), tr(`after ${N} years`, `après ${N} ans`)],
        [tr('Cash if you sell today', 'Argent si vous vendez'), $$m(now.net), tr('after tax', 'après impôt')],
        [tr('Break-even value growth', 'Hausse de valeur d’équilibre'), beOk ? $$p(be / 100, 2) : '—', tr('per year', 'par année')]],
      say, warn,
      parts: [
        { h: tr('Selling today', 'Vendre aujourd’hui'), rows: [
          [tr('Sale price', 'Prix de vente'), $$m(v.value)], [tr('Broker fee with GST and QST, notary', 'Rétribution avec TPS et TVQ, notaire'), '−' + $$m(now.costs)],
          [tr('Mortgage and penalty', 'Hypothèque et pénalité'), '−' + $$m(now.payoff)], [tr('Capital gain', 'Gain en capital'), $$m(now.gain)], [tr('Half of it taxed', 'Moitié imposable'), $$m(now.gain / 2)],
          [tr('Recaptured depreciation', 'Récupération d’amortissement'), $$m(now.rec)], [tr('Income tax', 'Impôt'), '−' + $$m(now.tax)], [tr('Cash you keep', 'Argent conservé'), $$m(now.net), 'tot']
        ] },
        { h: tr(`Keeping for ${N} years`, `Garder ${N} ans`), table: { head: [tr('Year', 'Année'), tr('Net income', 'Revenu net'), tr('Interest', 'Intérêts'), tr('Tax on rent', 'Impôt sur loyers'), tr('Cash flow', 'Flux'), tr('Mortgage left', 'Solde'), tr('Value', 'Valeur')], rows: K.rows.map(r => [String(r.y), $$m(r.noi), $$m(r.interest), $$m(r.t), $$m(r.cf), $$m(r.bal), $$m(r.val)]) } },
        { h: tr(`Wealth after ${N} years`, `Patrimoine après ${N} ans`), bars: [[tr('Sell now and invest', 'Vendre et placer'), sellW, $$m(sellW), win ? '' : 'g'], [tr('Keep, then sell', 'Garder, puis vendre'), K.wealth, $$m(K.wealth), win ? 'g' : '']],
          note: tr(`Keeping: ${$$m(K.s.net)} from the later sale after ${$$m(K.s.tax)} of tax, plus ${$$m(K.acc)} of after-tax cash flow invested at ${$$p(a, 1)}.`, `Garder : ${$$m(K.s.net)} de la vente plus tard après ${$$m(K.s.tax)} d’impôt, plus ${$$m(K.acc)} de flux après impôt placé à ${$$p(a, 1)}.`) },
        { h: tr('Value growth and the answer', 'Hausse de valeur et réponse'), table: { head: [tr('Value growth', 'Hausse de valeur'), tr('Keep', 'Garder'), tr('Sell now', 'Vendre'), tr('Winner', 'Gagnant')], rows: [0, 2, 3, 4, 6].map(g => { const w = keep(g).wealth; return [$$p(g / 100, 0), $$m(w), $$m(sellW), w >= sellW ? tr('Keep', 'Garder') : tr('Sell', 'Vendre')]; }) } }
      ]
    };
  },
  how: [
    ['Sale: price − broker fee with 14.975% GST and QST − notary − mortgage and penalty − tax. Capital gain = price − selling costs − adjusted cost base; half is taxed (the rise to two-thirds was cancelled). Recapture = building part of the price, capped at its cost, minus the depreciated value.', 'Vente : prix − rétribution avec TPS et TVQ de 14,975 % − notaire − hypothèque et pénalité − impôt. Gain en capital = prix − frais de vente − prix de base rajusté; la moitié est imposée (la hausse aux deux tiers a été annulée). Récupération = part du bâtiment dans le prix, plafonnée à son coût, moins la valeur amortie.'],
    ['Keeping: each year’s net income minus mortgage payments and tax on (net income − interest), invested at your after-tax return. No new depreciation is claimed. At the end, the same sale math with no penalty.', 'Garder : chaque année, revenu net moins paiements et impôt sur (revenu net − intérêts), placé à votre rendement après impôt. Aucun nouvel amortissement. À la fin, le même calcul de vente sans pénalité.'],
    ['Tax is the extra federal and Quebec tax on top of each owner’s other income, with 2027 brackets.', 'L’impôt est l’impôt fédéral et du Québec ajouté à l’autre revenu de chaque propriétaire, avec les tranches 2027.']
  ],
  src: [
    [['CRA: one-half inclusion rate applies', 'ARC : le taux d’inclusion de la moitié s’applique'], 'https://www.canada.ca/en/revenue-agency/news/newsroom/tax-tips/tax-tips-2025/update-cra-administration-proposed-capital-gains-taxation-changes.html'],
    [['Prime Minister: capital gains increase cancelled', 'Premier ministre : hausse de l’inclusion annulée'], 'https://www.pm.gc.ca/en/news/news-releases/2025/03/21/prime-minister-mark-carney-cancels-proposed-capital-gains-tax-increase'],
    [['Revenu Québec: capital cost allowance guide', 'Revenu Québec : guide de la déduction pour amortissement'], 'https://www.revenuquebec.ca/en/online-services/forms-and-publications/tpw-130-g-v/capital-cost-allowance-guide/']
  ]
});
