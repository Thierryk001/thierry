RT.add({
  id: 'homeexempt', next: ['gain', 'holdsell', 'taxrate'],
  g: [
    { t: ['Home 1', 'Propriété 1'], f: [
      { id: 'ab', t: 'n', d: 2016, l: ['Home 1: year bought', 'Propriété 1 : année d’achat'] }, { id: 'as', t: 'n', d: 2027, l: ['Home 1: year sold', 'Propriété 1 : année de vente'] },
      { id: 'ag', t: 'n', d: 250000, l: ['Home 1: profit ($)', 'Propriété 1 : profit ($)'], h: ['Price minus what you paid, closing costs and improvements.', 'Prix moins le coût d’achat, les frais et les améliorations.'] }] },
    { t: ['Home 2', 'Propriété 2'], f: [
      { id: 'bb', t: 'n', d: 2019, l: ['Home 2: year bought', 'Propriété 2 : année d’achat'] }, { id: 'bs', t: 'n', d: 2027, l: ['Home 2: year sold or valued', 'Propriété 2 : année de vente ou d’évaluation'] },
      { id: 'bg', t: 'n', d: 180000, l: ['Home 2: profit ($)', 'Propriété 2 : profit ($)'] }] },
    { t: ['Other details', 'Autres détails'], f: [
      SALF, { id: 'ar', t: 'n', d: 0, l: ['Home 1: part you rent out (%)', 'Propriété 1 : partie louée (%)'], h: ['In a duplex or triplex, the share of the rented units.', 'Dans un duplex ou triplex, la part des logements loués.'] },
      { id: 'br', t: 'n', d: 0, l: ['Home 2: part you rent out (%)', 'Propriété 2 : partie louée (%)'] },
      { id: 'flip', t: 'c', d: false, l: ['One of them was sold within 365 days of buying it', 'L’une d’elles a été vendue moins de 365 jours après l’achat'] }] }
  ],
  calc(v, tr) {
    if (v.as < v.ab || v.bs < v.bb) return { say: [tr('Check the years: one sale comes before its purchase.', 'Vérifiez les années : une vente vient avant son achat.')], big: [] };
    if (v.ab < 1950 || v.bb < 1950 || v.as > 2100 || v.bs > 2100) return { say: [tr('Type each year with four digits, like 2016.', 'Entrez chaque année avec quatre chiffres, comme 2016.')], big: [] };
    const r = TX.pre({ b: v.ab, s: v.as, gain: v.ag, rented: Math.min(100, v.ar) }, { b: v.bb, s: v.bs, gain: v.bg, rented: Math.min(100, v.br) }, v.sal), b = r.best, sv = r.taxSimple - r.taxBest;
    const w = [];
    if (v.flip) w.push(tr('A home sold within 365 days is a flip. The whole profit is taxed and the exemption can’t be used, unless a life event forced the sale, like a death, a separation, a job loss or a serious illness.', 'Une propriété vendue en moins de 365 jours est une revente précipitée. Tout le profit est imposé et l’exemption ne s’applique pas, sauf si un événement de vie a forcé la vente, comme un décès, une séparation, une perte d’emploi ou une maladie grave.'));
    if (v.ar > 0 || v.br > 0) w.push(tr('The rented units’ share of the profit is taxable. Only the part you live in can be tax-free.', 'La part du profit des logements loués est imposable. Seule la partie que vous habitez peut être exemptée.'));
    w.push(tr('A couple and their minor children can choose only one home per year between them.', 'Un couple et ses enfants mineurs ne peuvent choisir qu’une seule propriété par année.'), tr('Report the sale on both tax returns, even when no tax is owed.', 'Déclarez la vente dans vos deux déclarations, même s’il n’y a aucun impôt à payer.'), tr('Years before 1982 follow older rules this page doesn’t cover.', 'Les années avant 1982 suivent d’anciennes règles que cette page ne couvre pas.'));
    return {
      say: [sv > 1 ? tr(`Choose home 1 for ${b.dA} years and home 2 for ${b.dB}. It saves you about ${$$m(sv)} of tax.`, `Choisissez la propriété 1 pour ${b.dA} ans et la propriété 2 pour ${b.dB}. Vous économisez environ ${$$m(sv)} d’impôt.`) : tr('Choosing home 1 for every year is already the best choice here.', 'Choisir la propriété 1 pour toutes les années est déjà le meilleur choix ici.'),
        tr(`Tax left to pay on both homes: about ${$$m(r.taxBest)}. If home 1 took every year, it would be ${$$m(r.taxSimple)}.`, `Impôt restant sur les deux propriétés : environ ${$$m(r.taxBest)}. Si la propriété 1 prenait toutes les années, ce serait ${$$m(r.taxSimple)}.`),
        tr('Each home needs one year fewer than you owned it to be fully tax-free. That spare year can go to the other home.', 'Chaque propriété a besoin d’une année de moins que sa durée de possession pour être entièrement exemptée. Cette année libre peut aller à l’autre.')],
      big: [[tr('Home 1 tax-free', 'Propriété 1 exemptée'), $$m(b.eA), `${b.dA} ${tr('of', 'sur')} ${r.nA} ${tr('years', 'ans')}`, 'good'], [tr('Home 2 tax-free', 'Propriété 2 exemptée'), $$m(b.eB), `${b.dB} ${tr('of', 'sur')} ${r.nB} ${tr('years', 'ans')}`, 'good'], [tr('Profit still taxable', 'Profit encore imposable'), $$m(r.gains - b.ex), tr('half of it is taxed', 'la moitié est imposée')]],
      parts: [{ h: tr('The two choices', 'Les deux choix'), table: { head: ['', tr('Best split', 'Meilleur partage'), tr('Home 1 every year', 'Propriété 1 chaque année')], rows: [[tr('Years for home 1', 'Années pour la propriété 1'), String(b.dA), String(r.simple.dA)], [tr('Years for home 2', 'Années pour la propriété 2'), String(b.dB), String(r.simple.dB)], [tr('Tax-free profit', 'Profit exempté'), $$m(b.ex), $$m(r.simple.ex)], [tr('Tax to pay', 'Impôt à payer'), $$m(r.taxBest), $$m(r.taxSimple)]] } }],
      warn: w
    };
  },
  how: [['Tax-free part = profit × (1 + years chosen) ÷ years owned, never more than the profit. The page tries every split of the years you owned both.', 'Partie exemptée = profit × (1 + années choisies) ÷ années de possession, jamais plus que le profit. La page essaie chaque partage des années où vous aviez les deux.'], ['The tax assumes both homes are sold in the same year, on top of your other income.', 'L’impôt suppose que les deux propriétés sont vendues la même année, en plus de vos autres revenus.'], TXHOW],
  src: [TSRC.folio, TSRC.flip, TSRC.rates]
});
