RT.add({
  id: 'partners', sec: ['Buying and owning', 'Achat et propriété'],
  name: ['Buying with partners', 'Acheter à plusieurs'],
  sub: ['Fair ownership shares when people put in different amounts, who pays what each month, and what a buyout is worth later.', 'Des parts justes quand chacun met un montant différent, qui paie quoi chaque mois, et ce que vaut un rachat plus tard.'],
  next: ['renew', 'newbuild', 'str'],
  g: [
    { t: ['The property', 'La propriété'], f: [
      { id: 'price', t: 'n', d: 750000, st: 5000, p: 'price', l: ['Price ($)', 'Prix ($)'] },
      { id: 'costs', t: 'n', d: 14500, st: 500, l: ['Closing costs: welcome tax, notary ($)', 'Frais : taxe de bienvenue, notaire ($)'] },
      { id: 'rate', t: 'n', d: 4.29, st: .01, p: 'rate', l: ['Mortgage rate (%)', 'Taux hypothécaire (%)'] },
      { id: 'amort', t: 'n', d: 25, st: 1, p: 'amortLeft', l: ['Amortization (years)', 'Amortissement (années)'] },
      { id: 'ownCost', t: 'n', d: 650, st: 25, l: ['Taxes, insurance, upkeep ($/month)', 'Taxes, assurance, entretien ($/mois)'] }
    ] },
    ...PT.map(i => ({ t: [`Partner ${i}`, `Partenaire ${i}`], f: [
      { id: 'd' + i, t: 'n', d: [90000, 50000, 0, 0][i - 1], st: 1000, l: ['Down payment put in ($)', 'Mise de fonds versée ($)'] },
      { id: 'm' + i, t: 'n', d: [50, 50, 0, 0][i - 1], st: 5, l: ['Share of monthly payments (%)', 'Part des paiements mensuels (%)'] }
    ] })),
    { t: ['Later', 'Plus tard'], f: [
      { id: 'method', t: 's', d: 'equity', l: ['How to set shares', 'Comment fixer les parts'], o: [['equity', 'By money put in, updated as the loan is paid', 'Selon l’argent versé, mis à jour avec le remboursement'], ['down', 'By down payment only', 'Selon la mise de fonds seulement'], ['equal', 'Equal shares', 'Parts égales']] },
      { id: 'years', t: 'n', d: 5, st: 1, l: ['Years until a buyout or sale', 'Années avant un rachat ou une vente'] },
      { id: 'growth', t: 'n', d: 3, st: .5, l: ['Value growth per year (%)', 'Hausse de valeur par année (%)'] },
      { id: 'sellc', t: 'n', d: 5, st: .5, l: ['Selling costs if sold (%)', 'Frais si vendu (%)'] }
    ] }
  ],
  calc(v, tr) {
    const P = PT.map(i => ({ i, d: v['d' + i], m: v['m' + i] })).filter(p => p.d > 0 || p.m > 0);
    const n = P.length || 1, down = P.reduce((s, p) => s + p.d, 0), loan = Math.max(0, v.price - down);
    const costOf = p => down > 0 ? v.costs * p.d / down : v.costs / n;   // closing costs are paid in cash, split like the down payment
    const mShare = P.reduce((s, p) => s + p.m, 0) || 1;
    const pmt = payment(loan, v.rate, v.amort), months = Math.round(v.years * 12);
    const bal = Math.max(0, balanceAfter(loan, v.rate, v.amort, months)), principal = loan - bal;
    const value = v.price * Math.pow(1 + v.growth / 100, v.years), equity = value - bal, net = equity - value * v.sellc / 100;
    const share = p => v.method === 'equal' ? 1 / n : v.method === 'down' ? (down > 0 ? p.d / down : 1 / n) : ((p.d + costOf(p) + principal * p.m / mShare) / (down + v.costs + principal || 1));
    const rows = P.map(p => { const s = share(p); return [tr(`Partner ${p.i}`, `Partenaire ${p.i}`), $$m(p.d + costOf(p)), $$m((pmt + v.ownCost) * p.m / mShare), $$p(s), $$m(equity * s), $$m(net * s)]; });
    const say = [tr(`Together you put in ${$$m(down)} plus ${$$m(v.costs)} of closing costs, and borrow ${$$m(loan)}. The payment is ${$$m(pmt)} a month plus ${$$m(v.ownCost)} of costs.`, `Ensemble, vous versez ${$$m(down)} plus ${$$m(v.costs)} de frais, et empruntez ${$$m(loan)}. Le paiement est de ${$$m(pmt)} par mois plus ${$$m(v.ownCost)} de frais.`),
      tr(`In ${v.years} years the home could be worth ${$$m(value)} with ${$$m(bal)} owed: ${$$m(equity)} of equity to share.`, `Dans ${v.years} ans, la maison pourrait valoir ${$$m(value)} avec ${$$m(bal)} à rembourser : ${$$m(equity)} d’avoir à partager.`)];
    const warn = [];
    if (down < minDown(v.price, 1, true) - 0.5) warn.push(tr('The total down payment is below the legal minimum for this price.', 'La mise de fonds totale est sous le minimum légal pour ce prix.'));
    if (v.method === 'equal' && P.length > 1 && P.some(p => Math.abs(p.d - down / n) > 1)) warn.push(tr('Equal shares while the down payments differ: the person who put in more gets that money back only if a written agreement says so.', 'Parts égales alors que les mises de fonds diffèrent : celui qui a versé plus ne récupère cet argent que si une entente écrite le prévoit.'));
    return {
      big: [[tr('Monthly payment', 'Paiement mensuel'), $$m(pmt), tr('plus ', 'plus ') + $$m(v.ownCost) + tr(' of costs', ' de frais')], [tr('Equity in ', 'Avoir dans ') + v.years + tr(' years', ' ans'), $$m(equity), tr('before selling costs', 'avant frais de vente')]],
      say, warn,
      parts: [{ h: tr('Each partner', 'Chaque partenaire'), table: { stack: true, head: [tr('Partner', 'Partenaire'), tr('Cash put in', 'Comptant versé'), tr('Pays per month', 'Paie par mois'), tr('Share', 'Part'), tr('Buyout value', 'Valeur de rachat'), tr('If sold', 'Si vendu')], rows } },
        { h: tr('Put it in writing', 'Mettez-le par écrit'), list: [
          tr('Write each person’s share in the deed of sale. Without it, Quebec law presumes equal shares.', 'Inscrivez la part de chacun dans l’acte de vente. Sinon, la loi présume des parts égales.'),
          tr('Sign an undivided co-ownership agreement at the notary: who pays what, what happens if someone leaves, how to value a buyout. It can keep the property from being split or sold for up to 30 years, renewable (Civil Code, art. 1013).', 'Signez une convention d’indivision chez le notaire : qui paie quoi, que se passe-t-il si quelqu’un part, comment évaluer un rachat. Elle peut empêcher le partage ou la vente jusqu’à 30 ans, renouvelable (Code civil, art. 1013).'),
          tr('Without that agreement, any co-owner can ask for the property to be divided or sold (art. 1030). If one sells their share to an outsider, the others have 60 days to buy it back (art. 1022).', 'Sans convention, tout copropriétaire peut demander le partage ou la vente (art. 1030). Si l’un vend sa part à un tiers, les autres ont 60 jours pour la racheter (art. 1022).'),
          tr('Read your mortgage contract. It can make each borrower responsible for the whole mortgage, not just their share.', 'Lisez votre contrat d’hypothèque. Il peut rendre chaque emprunteur responsable de toute l’hypothèque, pas seulement de sa part.')
        ] }]
    };
  },
  how: [
    ['“By money put in”: share = (down payment + that person’s part of the principal paid so far) ÷ (all down payments + all principal paid). Principal comes from the mortgage schedule with semi-annual compounding.', '« Selon l’argent versé » : part = (mise de fonds + part du capital remboursé par cette personne) ÷ (toutes les mises de fonds + tout le capital remboursé). Le capital vient du tableau d’amortissement, composé deux fois par année.'],
    ['Closing costs are paid in cash and split like the down payments. Buyout value = share × (future value − mortgage owed). “If sold” also takes off the selling costs.', 'Les frais d’achat se paient comptant et se partagent comme les mises de fonds. Valeur de rachat = part × (valeur future − solde de l’hypothèque). « Si vendu » retire aussi les frais de vente.']
  ],
  src: [
    [['Jurigo: getting out of undivided co-ownership', 'Jurigo : comment sortir de l’indivision'], 'https://jurigo.ca/comment-sortir-indivision/'],
    [['LégisQuébec: Civil Code of Québec', 'LégisQuébec : Code civil du Québec'], 'https://www.legisquebec.gouv.qc.ca/fr/pdf/lc/CCQ-1991.pdf']
  ]
});
