RT.add({
  id: 'taxrate', next: ['rentyear', 'gain', 'shelter'],
  g: [{ t: ['You', 'Vous'], f: [SALF] }],
  calc(v, tr) {
    const r = TX.rates(v.sal), a = r.ord * 100;
    return {
      say: [tr(`Of your next $100 of rent, about ${$$m(a)} goes to tax. Of $100 of profit on a sale, about ${$$m(r.cg * 100)}.`, `Sur vos prochains 100 $ de loyer, environ ${$$m(a)} vont à l’impôt. Sur 100 $ de profit à la vente, environ ${$$m(r.cg * 100)}.`),
        tr(`Every $1,000 you can deduct, like an RRSP deposit or a rental cost, gives you back about ${$$m(r.dedV)}.`, `Chaque 1 000 $ que vous pouvez déduire, comme un dépôt REER ou une dépense locative, vous rend environ ${$$m(r.dedV)}.`),
        r.next ? tr(`You move into a higher bracket at ${$$m(r.next)} of taxable income. Only the part above that amount is taxed more.`, `Vous passez à une tranche plus élevée à ${$$m(r.next)} de revenu imposable. Seule la partie au-dessus de ce montant est imposée davantage.`) : tr('You are already in the highest bracket.', 'Vous êtes déjà dans la tranche la plus élevée.')],
      big: [[tr('On rent or salary', 'Sur un loyer ou un salaire'), $$p(r.ord), tr('of the next dollar', 'du prochain dollar')], [tr('On a capital gain', 'Sur un gain en capital'), $$p(r.cg), tr('only half is taxable', 'la moitié est imposable'), 'good'], [tr('Your average rate', 'Votre taux moyen'), $$p(r.avg), tr('on all your income', 'sur tout votre revenu')]],
      parts: [
        { h: tr('The same $100, four ways', 'Les mêmes 100 $, de quatre façons'), bars: [[tr('Salary or rent', 'Salaire ou loyer'), r.ord, $$p(r.ord)], [tr('Dividend from a private company', 'Dividende d’une société privée'), r.nel, $$p(r.nel)], [tr('Capital gain', 'Gain en capital'), r.cg, $$p(r.cg)], [tr('Dividend from a public company', 'Dividende d’une société publique'), Math.max(0, r.el), $$p(r.el)]] },
        { h: tr('Your tax for the year', 'Votre impôt de l’année'), rows: [[tr('Federal', 'Fédéral'), $$m(r.t.fed)], [tr('Quebec', 'Québec'), $$m(r.t.qc)], [tr('Health services fund', 'Fonds des services de santé'), $$m(r.t.hsf)], ['Total', $$m(r.t.total), 'tot']] }],
      warn: [tr('Rent, gains and dividends can also add up to $1,000 a year to Quebec’s health services fund. It is counted here near the income where it applies.', 'Les loyers, les gains et les dividendes peuvent aussi ajouter jusqu’à 1 000 $ par année au Fonds des services de santé du Québec. C’est compté ici près du revenu où il s’applique.'),
        tr('Lower benefits, like family allowances, can make the real cost of extra income higher.', 'La baisse de certaines prestations, comme les allocations familiales, peut rendre un revenu de plus encore plus coûteux.')]
    };
  },
  how: [TXHOW], src: [TSRC.rates, TSRC.fed, TSRC.param, TSRC.gains]
});
