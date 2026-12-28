RT.add({
  id: 'land', sec: ['Land and development', 'Terrains et développement'],
  name: ['Land value for a project', 'Valeur d’un terrain à développer'],
  sub: ['Work back from what the units will sell for to the most you can pay for the land, after costs, parks fee, welcome tax, interest and your profit.', 'Partir du prix de vente des unités pour trouver le maximum à payer pour le terrain, après les coûts, les frais de parcs, la taxe de bienvenue, les intérêts et votre profit.'],
  next: ['newbuild', 'mli', 'commercial'],
  g: [
    { t: ['What you will sell', 'Ce que vous vendrez'], f: [
      { id: 'units', t: 'n', d: 12, st: 1, l: ['Units', 'Unités'] },
      { id: 'sale', t: 'n', d: 610000, st: 5000, l: ['Average sale price per unit, before taxes ($)', 'Prix de vente moyen par unité, avant taxes ($)'] },
      { id: 'big3', t: 'n', d: 4, st: 1, l: ['Units with 3 bedrooms or more', 'Unités de 3 chambres ou plus'] },
      { id: 'social', t: 'n', d: 0, st: 1, l: ['Social or community units', 'Unités sociales ou communautaires'] },
      { id: 'sell', t: 'n', d: 4.5, st: .5, l: ['Broker and marketing (% of sales)', 'Courtage et marketing (% des ventes)'] }
    ] },
    { t: ['Costs', 'Coûts'], f: [
      { id: 'gfa', t: 'n', d: 14400, st: 100, l: ['Gross floor area (sq ft)', 'Superficie brute (pi²)'] },
      { id: 'hard', t: 'n', d: 250, st: 5, l: ['Hard cost ($/sq ft)', 'Coût de construction ($/pi²)'], h: ['Get a contractor’s estimate. Montreal costs rose about 4% in 2025.', 'Obtenez une estimation d’entrepreneur. Les coûts à Montréal ont monté d’environ 4 % en 2025.'] },
      { id: 'soft', t: 'n', d: 15, st: 1, l: ['Soft costs (% of hard)', 'Coûts indirects (% des coûts de construction)'], h: ['Architects, engineers, permits, studies, legal.', 'Architectes, ingénieurs, permis, études, juridique.'] },
      { id: 'cont', t: 'n', d: 7, st: 1, l: ['Contingency (% of hard)', 'Imprévus (% des coûts de construction)'] },
      { id: 'park', t: 'n', d: 10, st: 1, l: ['Parks fee (% of land value)', 'Frais de parcs (% de la valeur du terrain)'], h: ['Montreal: up to 10%, scaled to the units that count.', 'Montréal : jusqu’à 10 %, selon les unités qui comptent.'] },
      { id: 'other', t: 'n', d: 60000, st: 1000, l: ['Other fees and connections ($)', 'Autres frais et branchements ($)'] }
    ] },
    { t: ['Money and time', 'Argent et délais'], f: [
      { id: 'months', t: 'n', d: 24, st: 1, l: ['Project length (months)', 'Durée du projet (mois)'] },
      { id: 'lrate', t: 'n', d: 7.5, st: .25, l: ['Construction loan rate (%)', 'Taux du prêt de construction (%)'] },
      { id: 'lpct', t: 'n', d: 75, st: 5, l: ['Costs paid with the loan (%)', 'Coûts payés par le prêt (%)'] },
      { id: 'landLoan', t: 'c', d: true, l: ['Land is financed at the same rate', 'Le terrain est financé au même taux'] },
      { id: 'profit', t: 'n', d: 15, st: 1, l: ['Your profit target (% of sales)', 'Votre profit visé (% des ventes)'] },
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Welcome tax rates', 'Taux de la taxe de bienvenue'], o: [['mtl', 'City of Montreal', 'Ville de Montréal'], ['other', 'Standard Quebec rates', 'Taux standard du Québec']] }
    ] }
  ],
  calc(v, tr) {
    const rev = v.units * v.sale, sell = rev * v.sell / 100;
    const hard = v.gfa * v.hard, soft = hard * v.soft / 100, cont = hard * v.cont / 100;
    const build = hard + soft + cont + v.other;
    const cInt = build * v.lpct / 100 * 0.5 * v.lrate / 100 * v.months / 12;   // average half drawn
    const profit = rev * v.profit / 100;
    const countShare = v.units > 0 ? Math.max(0, v.units - v.big3 - v.social) / v.units : 0;
    const wt = x => v.city === 'mtl' ? welcomeTax(x, 2027) : stdWelcome(x);
    const landCost = x => x + wt(x) + x * v.park / 100 * countShare + (v.landLoan ? x * v.lrate / 100 * v.months / 12 : 0);
    const avail = rev - sell - build - cInt - profit;
    const land = avail > 0 ? solve(landCost, 0, avail, avail) : 0;
    const pk = land * v.park / 100 * countShare, wtx = wt(land), lInt = v.landLoan ? land * v.lrate / 100 * v.months / 12 : 0;
    const totalCost = build + cInt + sell + land + pk + wtx + lInt;
    const m2 = v.gfa * 0.092903;
    const res = (sp, hc) => { const r = v.units * sp, h = v.gfa * hc, b = h * (1 + v.soft / 100 + v.cont / 100) + v.other; const a = r - r * v.sell / 100 - b - b * v.lpct / 100 * .5 * v.lrate / 100 * v.months / 12 - r * v.profit / 100; return a > 0 ? solve(landCost, 0, a, a) : 0; };
    const rows = [-.1, 0, .1].map(dh => [tr('Build cost ', 'Coût ') + (dh === 0 ? tr('as entered', 'inscrit') : (dh > 0 ? '+10%' : '−10%')), ...[-.05, 0, .05].map(ds => $$m(res(v.sale * (1 + ds), v.hard * (1 + dh))))]);
    const say = avail > 0 ? [tr(`You can pay up to about ${$$m(land)} for the land and still keep ${$$m(profit)} of profit (${$$p(v.profit / 100, 0)} of sales).`, `Vous pouvez payer jusqu’à environ ${$$m(land)} pour le terrain et garder ${$$m(profit)} de profit (${$$p(v.profit / 100, 0)} des ventes).`), tr(`That is ${$$m(v.units > 0 ? land / v.units : 0)} per unit, or ${$$m(v.gfa > 0 ? land / v.gfa : 0)} per buildable sq ft.`, `C’est ${$$m(v.units > 0 ? land / v.units : 0)} par unité, ou ${$$m(v.gfa > 0 ? land / v.gfa : 0)} par pi² constructible.`)]
      : [tr('The project does not leave anything for the land at these numbers. Sale prices must rise or costs fall.', 'Le projet ne laisse rien pour le terrain avec ces chiffres. Il faut des prix de vente plus hauts ou des coûts plus bas.')];
    const warn = [];
    if (m2 > 18000) warn.push(tr(`At about ${$$n(m2)} m² of floor area, the Montreal by-law for a mixed metropolis applies: an agreement on social, affordable and family housing (over 18,000 m² since April 1, 2026).`, `Avec environ ${$$n(m2)} m² de plancher, le Règlement pour une métropole mixte s’applique : une entente sur le logement social, abordable et familial (plus de 18 000 m² depuis le 1er avril 2026).`));
    else say.push(tr(`About ${$$n(m2)} m² of floor area: under the 18,000 m² threshold of Montreal’s mixed metropolis by-law since April 1, 2026.`, `Environ ${$$n(m2)} m² de plancher : sous le seuil de 18 000 m² du Règlement pour une métropole mixte depuis le 1er avril 2026.`));
    warn.push(tr('Sale prices here are before GST and QST. On new homes the builder collects the taxes and often credits the buyer’s rebates, so check how your prices are quoted.', 'Les prix de vente sont avant TPS et TVQ. Sur le neuf, le constructeur perçoit les taxes et crédite souvent les remboursements de l’acheteur : vérifiez comment vos prix sont affichés.'));
    warn.push(tr('Zoning, density, height and heritage rules decide how much you can build. Confirm the buildable area with the borough before you rely on this.', 'Le zonage, la densité, la hauteur et le patrimoine déterminent ce que vous pouvez bâtir. Confirmez la superficie constructible avec l’arrondissement avant de vous y fier.'));
    return {
      big: [[tr('Max land price', 'Prix maximal du terrain'), $$m(land), tr('residual value', 'valeur résiduelle'), land > 0 ? 'good' : 'bad'], [tr('Sales', 'Ventes'), $$m(rev), v.units + tr(' units', ' unités')],
        [tr('Profit', 'Profit'), $$m(profit), $$p(totalCost > 0 ? profit / totalCost : 0) + tr(' on cost', ' sur le coût')], [tr('All-in cost per sq ft', 'Coût total le pi²'), $$m(v.gfa > 0 ? totalCost / v.gfa : 0), tr('with land', 'avec le terrain')]],
      say, warn,
      parts: [{ h: tr('From sales to land', 'Des ventes au terrain'), rows: [
        [tr('Sales', 'Ventes'), $$m(rev)], [tr('Broker and marketing', 'Courtage et marketing'), '−' + $$m(sell)], [tr('Construction', 'Construction'), '−' + $$m(hard)], [tr('Soft costs', 'Coûts indirects'), '−' + $$m(soft)],
        [tr('Contingency', 'Imprévus'), '−' + $$m(cont)], [tr('Other fees', 'Autres frais'), '−' + $$m(v.other)], [tr('Construction interest', 'Intérêts de construction'), '−' + $$m(cInt)], [tr('Your profit', 'Votre profit'), '−' + $$m(profit)],
        [tr('Left for the land and its costs', 'Reste pour le terrain et ses frais'), $$m(avail), 'tot'],
        [tr('Parks fee', 'Frais de parcs'), '−' + $$m(pk)], [tr('Welcome tax on the land', 'Taxe de bienvenue sur le terrain'), '−' + $$m(wtx)], [tr('Interest on the land', 'Intérêts sur le terrain'), '−' + $$m(lInt)],
        [tr('Max land price', 'Prix maximal du terrain'), $$m(land), 'tot']
      ] }, { h: tr('Land value if prices or costs change', 'Valeur du terrain si les prix ou les coûts changent'), table: { head: ['', tr('Prices −5%', 'Prix −5 %'), tr('Prices as entered', 'Prix inscrits'), tr('Prices +5%', 'Prix +5 %')], rows, me: 1 } }]
    };
  },
  how: [
    ['Left for land = sales − broker and marketing − construction − soft costs − contingency − other fees − construction interest − profit.', 'Reste pour le terrain = ventes − courtage et marketing − construction − coûts indirects − imprévus − autres frais − intérêts de construction − profit.'],
    ['The land price is then solved so that price + welcome tax + parks fee + land interest equals what is left. Construction interest assumes the loan is half drawn on average.', 'Le prix du terrain est ensuite trouvé pour que prix + taxe de bienvenue + frais de parcs + intérêts sur le terrain égale ce qui reste. Les intérêts de construction supposent un prêt à moitié utilisé en moyenne.'],
    ['Parks fee: Montreal charges up to 10% of the land’s appraised value, scaled to the housing units; social units and units with 3 bedrooms or more do not count. The borough sets the final amount.', 'Frais de parcs : Montréal exige jusqu’à 10 % de la valeur du terrain établie par un évaluateur, selon les logements; les logements sociaux et ceux de 3 chambres ou plus ne comptent pas. L’arrondissement fixe le montant final.']
  ],
  src: [
    [['Montréal: park fees', 'Montréal : frais de parcs'], 'https://montreal.ca/en/articles/park-fees-20103'],
    [['Montréal: mixed metropolis by-law', 'Montréal : Règlement pour une métropole mixte'], 'https://montreal.ca/articles/metropole-mixte-les-grandes-lignes-du-reglement-7816'],
    [['Altus Group: 2026 cost guide insights', 'Groupe Altus : guide des coûts 2026'], 'https://www.altusgroup.com/insights/caution-in-2026-optimistic-for-2027-cost-guide-insights/']
  ]
});
