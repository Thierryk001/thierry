RT.add({
  id: 'commercial', sec: ['Commercial', 'Commercial'],
  name: ['Commercial property valuator', 'Évaluateur d’immeuble commercial'],
  sub: ['Rent roll to value: recoveries on net leases, NOI, value at a cap rate, lease rollover risk, loan size and break-even occupancy.', 'Du rôle de loyers à la valeur : récupérations des baux nets, RNE, valeur selon un taux de capitalisation, risque d’échéance des baux, prêt et seuil d’occupation.'],
  next: ['mli', 'land', 'rentaltax'],
  g: [
    { t: ['Rent roll', 'Rôle des loyers'], f: TEN.flatMap(i => [
      { id: 'sf' + i, t: 'n', d: [4000, 2500, 1800, 1200, 0][i - 1], st: 50, l: [`Tenant ${i}: area (sq ft)`, `Locataire ${i} : superficie (pi²)`] },
      { id: 'r' + i, t: 'n', d: [22, 26, 28, 30, 0][i - 1], st: .5, l: [`Tenant ${i}: rent ($/sq ft/year)`, `Locataire ${i} : loyer ($/pi²/an)`] },
      { id: 'y' + i, t: 'n', d: [6, 3, 1.5, 4, 0][i - 1], st: .5, l: [`Tenant ${i}: years left on lease`, `Locataire ${i} : années restantes au bail`] },
      { id: 'n' + i, t: 'c', d: [true, true, false, true, false][i - 1], l: [`Tenant ${i} pays its share of taxes and costs (net lease)`, `Locataire ${i} paie sa part des taxes et frais (bail net)`] }
    ]) },
    { t: ['Building and costs', 'Immeuble et dépenses'], f: [
      { id: 'gla', t: 'n', d: 10500, st: 50, l: ['Total leasable area (sq ft)', 'Superficie locative totale (pi²)'] },
      { id: 'mkt', t: 'n', d: 24, st: .5, l: ['Market rent for empty space ($/sq ft/year)', 'Loyer du marché pour l’espace vacant ($/pi²/an)'] },
      { id: 'vac', t: 'n', d: 5, st: .5, l: ['Vacancy and bad debt allowance (%)', 'Provision pour inoccupation et mauvaises créances (%)'] },
      { id: 'tax', t: 'n', d: 38000, st: 500, p: 'muniTax', l: ['Property taxes per year ($)', 'Taxes foncières par année ($)'] },
      { id: 'ins', t: 'n', d: 9000, st: 250, p: 'insurance', l: ['Insurance per year ($)', 'Assurance par année ($)'] },
      { id: 'opex', t: 'n', d: 42000, st: 500, l: ['Upkeep, utilities, snow, common areas ($/year)', 'Entretien, services, déneigement, aires communes ($/an)'] },
      { id: 'mgmt', t: 'n', d: 4, st: .5, l: ['Management (% of income)', 'Gestion (% des revenus)'] },
      { id: 'res', t: 'n', d: .25, st: .05, l: ['Reserve for repairs ($/sq ft/year)', 'Réserve pour réparations ($/pi²/an)'] }
    ] },
    { t: ['Price and loan', 'Prix et prêt'], f: [
      { id: 'cap', t: 'n', d: 6.75, st: .05, l: ['Market cap rate (%)', 'Taux de capitalisation du marché (%)'], h: ['Ask a commercial appraiser or broker for recent sales of this type.', 'Demandez des ventes récentes de ce type à un évaluateur ou un courtier commercial.'] },
      { id: 'ask', t: 'n', d: 3300000, st: 10000, p: 'bprice', l: ['Asking price ($)', 'Prix demandé ($)'] },
      { id: 'rate', t: 'n', d: 5.6, st: .05, l: ['Loan rate (%)', 'Taux du prêt (%)'] },
      { id: 'am', t: 'n', d: 25, st: 1, l: ['Amortization (years)', 'Amortissement (années)'] },
      { id: 'ltv', t: 'n', d: 65, st: 1, l: ['Lender max loan to value (%)', 'Ratio prêt-valeur maximal (%)'] },
      { id: 'dscr', t: 'n', d: 1.3, st: .05, l: ['Lender min debt coverage', 'Couverture minimale du prêteur'] }
    ] }
  ],
  calc(v, tr) {
    const T = TEN.map(i => ({ i, sf: v['sf' + i], r: v['r' + i], y: v['y' + i], net: v['n' + i] })).filter(t => t.sf > 0);
    const leased = T.reduce((s, t) => s + t.sf, 0), gla = Math.max(v.gla, leased);
    const gpr = T.reduce((s, t) => s + t.sf * t.r, 0), vacantSf = gla - leased, vacPot = vacantSf * v.mkt;
    const recov = v.tax + v.ins + v.opex;
    const recoveries = T.filter(t => t.net).reduce((s, t) => s + t.sf / gla * recov, 0);
    const egi = gpr * (1 - v.vac / 100) + recoveries;
    const mg = egi * v.mgmt / 100, reserve = v.res * gla, exp = recov + mg + reserve;
    const noi = egi - exp, cap = v.cap / 100;
    const value = cap > 0 ? noi / cap : 0, impCap = v.ask > 0 ? noi / v.ask : 0;
    const walt = gpr > 0 ? T.reduce((s, t) => s + t.sf * t.r * t.y, 0) / gpr : 0;
    const roll2 = gpr > 0 ? T.filter(t => t.y <= 2).reduce((s, t) => s + t.sf * t.r, 0) / gpr : 0;
    const base = Math.min(v.ask || value, value);
    const j = monthlyRate(v.rate), n = v.am * 12, maxPmt = noi / v.dscr / 12;
    const byD = j > 0 ? maxPmt * (1 - Math.pow(1 + j, -n)) / j : 0, byV = base * v.ltv / 100, loan = Math.max(0, Math.min(byD, byV));
    const ds = payment(loan, v.rate, v.am) * 12, cf = noi - ds, down = (v.ask || value) - loan;
    const beo = (gpr + vacPot + recoveries) > 0 ? (exp + ds) / (gpr + vacPot + recoveries) : 0;
    const say = [tr(`NOI of ${$$m(noi)} at a ${$$p(cap, 2)} cap rate is worth about ${$$m(value)} (${$$m(gla > 0 ? value / gla : 0)} per sq ft).`, `Un RNE de ${$$m(noi)} à un taux de ${$$p(cap, 2)} vaut environ ${$$m(value)} (${$$m(gla > 0 ? value / gla : 0)} le pi²).`)];
    if (v.ask > 0) say.push(tr(`At the asking price of ${$$m(v.ask)}, the cap rate is ${$$p(impCap, 2)}: ${v.ask > value ? 'priced ' + $$p(v.ask / value - 1) + ' above' : 'priced ' + $$p(1 - v.ask / value) + ' below'} the value.`, `Au prix demandé de ${$$m(v.ask)}, le taux est de ${$$p(impCap, 2)} : ${v.ask > value ? $$p(v.ask / value - 1) + ' au-dessus' : $$p(1 - v.ask / value) + ' sous'} la valeur.`));
    say.push(tr(`Leases average ${$$n(walt, 1)} years left, weighted by rent. ${$$p(roll2, 0)} of the rent ends within 2 years.`, `Il reste en moyenne ${$$n(walt, 1)} ans aux baux, pondéré par le loyer. ${$$p(roll2, 0)} du loyer arrive à échéance d’ici 2 ans.`));
    const warn = [];
    if (roll2 > .3) warn.push(tr('Over 30% of the rent rolls over within 2 years. Lenders and buyers will price in that risk: check the renewal options and the tenants’ intentions.', 'Plus de 30 % du loyer arrive à échéance d’ici 2 ans. Prêteurs et acheteurs en tiendront compte : vérifiez les options de renouvellement et les intentions des locataires.'));
    if (vacantSf > 0) warn.push(tr(`${$$n(vacantSf)} sq ft is empty. Leasing it at ${$$m(v.mkt)} would add about ${$$m(vacPot)} a year, before leasing costs and free rent.`, `${$$n(vacantSf)} pi² sont vacants. Les louer à ${$$m(v.mkt)} ajouterait environ ${$$m(vacPot)} par année, avant frais de location et loyers gratuits.`));
    warn.push(tr('Buying a commercial building is subject to GST and QST. A buyer registered for the taxes usually self-assesses them instead of paying them to the seller. The welcome tax still applies.', 'L’achat d’un immeuble commercial est assujetti à la TPS et à la TVQ. Un acheteur inscrit aux taxes les autocotise en général au lieu de les payer au vendeur. Les droits de mutation s’appliquent quand même.'));
    const capRows = [-1, -.5, 0, .5, 1].map(d => { const c = (v.cap + d) / 100; return [$$p(c, 2), $$m(c > 0 ? noi / c : 0), $$m(c > 0 && gla > 0 ? noi / c / gla : 0)]; });
    return {
      big: [[tr('Value', 'Valeur'), $$m(value), tr('at ', 'à ') + $$p(cap, 2)], [tr('NOI per year', 'RNE par année'), $$m(noi), $$p(egi > 0 ? noi / egi : 0, 0) + tr(' of income', ' des revenus')],
        [tr('Max loan', 'Prêt maximal'), $$m(loan), byD < byV ? tr('limited by coverage', 'limité par la couverture') : tr('limited by value', 'limité par la valeur')], [tr('Cash flow per year', 'Flux par année'), $$m(cf), tr('cash-on-cash ', 'rendement ') + $$p(down > 0 ? cf / down : 0), cf >= 0 ? 'good' : 'bad']],
      say, warn,
      parts: [{ h: tr('Income and expenses', 'Revenus et dépenses'), rows: [
        [tr('Rent from tenants', 'Loyers des locataires'), $$m(gpr)], [tr('Vacancy allowance', 'Provision pour inoccupation'), '−' + $$m(gpr * v.vac / 100)], [tr('Recoveries from net leases', 'Récupérations des baux nets'), $$m(recoveries)],
        [tr('Effective income', 'Revenu effectif'), $$m(egi), 'tot'], [tr('Taxes, insurance, upkeep', 'Taxes, assurance, entretien'), '−' + $$m(recov)], [tr('Management', 'Gestion'), '−' + $$m(mg)], [tr('Reserve', 'Réserve'), '−' + $$m(reserve)],
        [tr('Net operating income', 'Revenu net d’exploitation'), $$m(noi), 'tot'], [tr('Mortgage payments', 'Paiements hypothécaires'), '−' + $$m(ds)], [tr('Cash flow', 'Flux de trésorerie'), $$m(cf), 'tot'],
        [tr('Break-even occupancy', 'Seuil d’occupation'), $$p(beo)], [tr('Debt coverage', 'Couverture de la dette'), $$n(ds > 0 ? noi / ds : 0, 2)]
      ] }, { h: tr('Lease rollover', 'Échéance des baux'), bars: T.map(t => [tr(`Tenant ${t.i}`, `Locataire ${t.i}`), t.y, tr(`${$$n(t.y, 1)} yrs · ${$$p(gpr > 0 ? t.sf * t.r / gpr : 0, 0)} of rent`, `${$$n(t.y, 1)} ans · ${$$p(gpr > 0 ? t.sf * t.r / gpr : 0, 0)} du loyer`), t.y <= 2 ? 'b' : ''])
      }, { h: tr('Value at other cap rates', 'Valeur selon d’autres taux'), table: { head: [tr('Cap rate', 'Taux'), tr('Value', 'Valeur'), tr('Per sq ft', 'Le pi²')], rows: capRows, me: 2 } }],
      out: { noi }
    };
  },
  how: [
    ['Effective income = rents × (1 − vacancy) + recoveries. A net-lease tenant pays its share of taxes, insurance and upkeep by area.', 'Revenu effectif = loyers × (1 − inoccupation) + récupérations. Un locataire en bail net paie sa part des taxes, assurances et entretien selon sa superficie.'],
    ['NOI = effective income − taxes − insurance − upkeep − management − reserve. Value = NOI ÷ cap rate.', 'RNE = revenu effectif − taxes − assurance − entretien − gestion − réserve. Valeur = RNE ÷ taux de capitalisation.'],
    ['Weighted lease term = sum of (rent × years left) ÷ total rent. Max loan = the lower of value × LTV and the loan whose payments equal NOI ÷ coverage ratio.', 'Durée pondérée des baux = somme (loyer × années restantes) ÷ loyer total. Prêt maximal = le plus bas entre valeur × ratio prêt-valeur et le prêt dont les paiements égalent RNE ÷ couverture.'],
    ['Cap rates move with interest rates. CBRE’s national average was 6.56% in the third quarter of 2026; use local sales of the same type.', 'Les taux de capitalisation suivent les taux d’intérêt. La moyenne nationale de CBRE était de 6,56 % au troisième trimestre 2026; utilisez des ventes locales du même type.']
  ],
  src: [
    [['CBRE: Canada cap rates, Q3 2026', 'CBRE : taux de capitalisation au Canada, T3 2026'], 'https://www.cbre.com/insights/reports/canada-cap-rates-investment-insights-q3-2026'],
    [['Revenu Québec: QST on immovables', 'Revenu Québec : TVQ et immeubles'], 'https://www.revenuquebec.ca/en/citizens/your-situation/purchase-sale-flipping-rental-or-renovation-of-a-property/buying-a-property/']
  ]
});
