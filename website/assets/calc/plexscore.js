RT.add({
  id: 'plexscore', sec: ['Plexes and investing', 'Plex et investissement'], checked: CHECKED,
  name: ['Plex deal scorer', 'Évaluateur de plex'],
  sub: ['Drop in a plex: cash flow, TAL rent limits and turnover, every financing option, value after work and ten years of wealth. Gets a grade out of 100 and the price, rent or down payment that would fix it.', 'Entrez un plex : flux de trésorerie, limites du TAL et roulement, toutes les options de financement, valeur après travaux et dix ans d’enrichissement. Une note sur 100 et le prix, le loyer ou la mise de fonds qui corrigerait le dossier.'],
  next: ['mli', 'rent', 'holdsell'],
  g: [
    { t: ['The plex', 'Le plex'], f: [
      { id: 'price', t: 'n', d: 899000, st: 5000, p: 'price', l: ['Price ($)', 'Prix ($)'] },
      { id: 'units', t: 'n', d: 3, st: 1, min: 2, p: 'units', l: ['Units', 'Logements'] },
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Town for the welcome tax', 'Ville pour la taxe de bienvenue'], o: CITY3 },
      { id: 'extra', t: 'n', d: 0, st: .5, l: ['Your town’s rate above $500,000 (%)', 'Taux de votre ville au-delà de 500 000 $ (%)'], sh: v => v.city === 'other' },
      { id: 'year', t: 's', d: '2027', l: ['Year you buy', 'Année de l’achat'], o: [['2026', '2026', '2026'], ['2027', '2027', '2027']] },
      { id: 'rents', t: 'n', d: 3650, st: 50, p: 'rentMonthly', l: ['All rents today, per month ($)', 'Tous les loyers actuels, par mois ($)'] },
      { id: 'market', t: 'n', d: 4650, st: 50, l: ['Same units at market rent, per month ($)', 'Mêmes logements au prix du marché, par mois ($)'] },
      { id: 'turnover', t: 'n', d: 15, st: 5, l: ['Units that change tenants each year (%)', 'Logements qui changent de locataire par année (%)'], h: ['Only a new lease lets rent move toward market.', 'Seul un nouveau bail permet d’approcher le prix du marché.'] },
      { id: 'tal', t: 'n', d: 3.1, st: .1, l: ['Yearly rent increase for current tenants (%)', 'Hausse annuelle pour les locataires actuels (%)'], h: ['TAL 2026 base: 3.1%. Later years are not set yet.', 'Base du TAL 2026 : 3,1 %. Les années suivantes ne sont pas fixées.'] },
      { id: 'mgrow', t: 'n', d: 3, st: .5, l: ['Market rent growth (%/yr)', 'Hausse des loyers du marché (%/an)'] },
      { id: 'vacancy', t: 'n', d: 2, st: .5, l: ['Vacancy and bad debt (%)', 'Inoccupation et mauvaises créances (%)'] }
    ] },
    { t: ['Expenses per year', 'Dépenses par année'], f: [
      { id: 'muniTax', t: 'n', d: 5400, st: 50, p: 'muniTax', l: ['Municipal tax ($)', 'Taxe municipale ($)'] },
      { id: 'schoolTax', t: 'n', d: 0, st: 10, p: 'schoolTax', l: ['School tax ($)', 'Taxe scolaire ($)'], h: ['0 = estimate at the 2026-2027 rate.', '0 = estimation au taux 2026-2027.'] },
      { id: 'insurance', t: 'n', d: 3200, st: 50, p: 'insurance', l: ['Insurance ($)', 'Assurance ($)'] },
      { id: 'utilities', t: 'n', d: 900, st: 50, l: ['Heat and power you pay ($)', 'Chauffage et électricité payés ($)'] },
      { id: 'maint', t: 'n', d: 6, st: .5, l: ['Repairs and upkeep (% of rents)', 'Réparations et entretien (% des loyers)'] },
      { id: 'mgmt', t: 'n', d: 0, st: .5, l: ['Management (% of collected rent)', 'Gestion (% des loyers perçus)'], h: ['0 if you manage it yourself.', '0 si vous gérez vous-même.'] },
      { id: 'other', t: 'n', d: 800, st: 50, l: ['Snow, pests, accounting, other ($)', 'Neige, extermination, comptable, autres ($)'] },
      { id: 'exgrow', t: 'n', d: 3, st: .5, l: ['Expense growth (%/yr)', 'Hausse des dépenses (%/an)'] }
    ] },
    { t: ['Financing', 'Financement'], f: [
      { id: 'fin', t: 's', d: 'conv', l: ['Financing to score', 'Financement à évaluer'], o: Object.entries(FIN).map(([k, l]) => [k, l[0], l[1]]) },
      { id: 'downPct', t: 'n', d: 20, st: 1, l: ['Down payment, regular rental loan (%)', 'Mise de fonds, prêt locatif ordinaire (%)'], h: ['At least 20% when you don’t live there.', 'Au moins 20 % si vous n’y habitez pas.'] },
      { id: 'rate', t: 'n', d: 4.29, st: .01, p: 'rate', l: ['Interest rate (%)', 'Taux d’intérêt (%)'] },
      { id: 'amort', t: 'n', d: 30, st: 1, l: ['Amortization, regular rental loan (years)', 'Amortissement, prêt locatif ordinaire (années)'] },
      { id: 'mliRate', t: 'n', d: 3.89, st: .01, l: ['MLI Select rate (%)', 'Taux APH Select (%)'] },
      { id: 'mliPrem', t: 'n', d: 0, st: .25, l: ['MLI Select premium (% of loan)', 'Prime APH Select (% du prêt)'], h: ['Ask your lender. Not included when 0.', 'Demandez à votre prêteur. Exclue si 0.'] },
      { id: 'closing', t: 'n', d: 3500, st: 100, l: ['Notary, inspection, appraisal ($)', 'Notaire, inspection, évaluation ($)'] }
    ] },
    { t: ['Your plan', 'Votre plan'], f: [
      { id: 'capex', t: 'n', d: 30000, st: 1000, l: ['Major work in occupied units ($)', 'Travaux majeurs, logements occupés ($)'], h: ['TAL 2026 method: rents can rise by 5% of the cost per year.', 'Méthode du TAL 2026 : les loyers peuvent monter de 5 % du coût par année.'] },
      { id: 'reno', t: 'n', d: 25000, st: 1000, l: ['Renovate a unit when it empties ($)', 'Rénover un logement libéré ($)'] },
      { id: 'renoRent', t: 'n', d: 300, st: 25, l: ['Extra rent after that renovation ($/month)', 'Loyer de plus après cette rénovation ($/mois)'] },
      { id: 'valMethod', t: 's', d: 'appr', l: ['Value in 10 years', 'Valeur dans 10 ans'], o: [['appr', 'Price grows by a yearly %', 'Le prix monte d’un % par année'], ['cap', 'Net income ÷ cap rate', 'Revenu net ÷ taux de capitalisation']] },
      { id: 'appr', t: 'n', d: 3, st: .5, l: ['Value growth (%/yr)', 'Hausse de valeur (%/an)'], sh: v => v.valMethod === 'appr' },
      { id: 'cap', t: 'n', d: 4.5, st: .1, l: ['Market cap rate (%)', 'Taux de capitalisation du marché (%)'] },
      { id: 'sellPct', t: 'n', d: 5.5, st: .25, l: ['Selling costs in year 10 (% of price)', 'Frais de vente l’an 10 (% du prix)'], h: ['Broker fee with GST and QST, notary, discharge.', 'Rétribution avec TPS et TVQ, notaire, quittance.'] }
    ] }
  ],
  calc(v, tr) {
    const units = Math.max(1, Math.round(v.units)), warn = [];
    let kind = v.fin;
    if (units >= 5 && (kind === 'occ' || kind === 'conv')) { kind = 'conv5'; warn.push(tr('With 5 or more units, home loans don’t apply. Scored with a regular commercial loan.', 'À 5 logements et plus, les prêts résidentiels ne s’appliquent pas. Évalué avec un prêt commercial ordinaire.')); }
    if (units <= 4 && kind !== 'occ' && kind !== 'conv') { kind = 'conv'; warn.push(tr('MLI Select and commercial loans are for 5 units or more. Scored with a regular rental loan.', 'APH Select et les prêts commerciaux visent 5 logements et plus. Évalué avec un prêt locatif ordinaire.')); }
    const R = plexRun(v, v.price, kind);
    // Score
    const cfu = R.cf1 / 12 / units, up = v.rents > 0 ? v.market / v.rents - 1 : 0, spread = R.cap1 * 100 - R.rate;
    const step = (x, cuts, pts) => { for (let i = 0; i < cuts.length; i++) if (x >= cuts[i]) return pts[i]; return 0; };
    const sc = [
      [tr('Cash flow per unit, year 1', 'Flux par logement, an 1'), step(cfu, [150, 50, 0], [20, 14, 8]), 20, $$m(cfu) + tr('/month', '/mois'), 'cf'],
      [tr('Debt coverage', 'Couverture de la dette'), step(R.dscr, [1.25, 1.1, 1.0], [15, 10, 5]), 15, $$n(R.dscr, 2), 'dscr'],
      [tr('Cap rate minus mortgage rate', 'Taux de capitalisation moins taux hypothécaire'), step(spread, [0, -1, -2], [15, 10, 5]), 15, $$n(spread, 2) + ' pts', 'spread'],
      [tr('Rent upside to market', 'Potentiel de loyer'), step(up, [.30, .15, .05], [15, 10, 5]), 15, $$p(up), 'up'],
      [tr('10-year return (IRR)', 'Rendement sur 10 ans (TRI)'), Number.isFinite(R.irr) ? step(R.irr, [.15, .10, .07, .04], [20, 15, 10, 5]) : 0, 20, Number.isFinite(R.irr) ? $$p(R.irr) : '—', 'irr'],
      [tr('Break-even occupancy', 'Occupation d’équilibre'), step(-R.beo, [-.80, -.90, -.95], [15, 10, 5]), 15, $$p(R.beo), 'beo']
    ];
    const score = sc.reduce((s, x) => s + x[1], 0), grade = score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';
    // Fixes
    const cfOk = p => plexRun(v, p, kind).cf1 >= 0, dOk = p => plexRun(v, p, kind).dscr >= 1.2;
    const pCF = maxWhere(cfOk, v.price * 2), pD = maxWhere(dOk, v.price * 2);
    const rentCF = R.cf1 >= 0 ? v.rents : (() => { let lo = v.rents, hi = v.rents * 4 + 5000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (plexRun(v, v.price, kind, { rents: m }).cf1 >= 0) hi = m; else lo = m; } return hi; })();
    const downCF = (kind === 'conv' || kind === 'occ') && R.cf1 < 0 ? (() => { let lo = R.down, hi = v.price; if (plexRun(v, v.price, kind, { down: hi }).cf1 < 0) return NaN; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (plexRun(v, v.price, kind, { down: m }).cf1 >= 0) hi = m; else lo = m; } return hi; })() : NaN;
    const weakest = sc.slice().sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
    const tips = {
      cf: tr('Cash flow is the weak spot. Negotiate the price, put more down, or plan the work that lifts rents first.', 'Le flux est le point faible. Négociez le prix, mettez plus de mise de fonds ou faites d’abord les travaux qui montent les loyers.'),
      dscr: tr('Coverage is low, so lenders may cut the loan. A lower price or more down fixes it.', 'La couverture est faible, le prêteur pourrait réduire le prêt. Un prix plus bas ou plus de mise de fonds règle ça.'),
      spread: tr('The building earns less than the mortgage costs. You are betting on rent growth and value, not income.', 'L’immeuble rapporte moins que l’hypothèque coûte. Vous misez sur la hausse des loyers et de la valeur, pas sur le revenu.'),
      up: tr('Rents are already near market, so there is little to unlock. Pay for today’s income, not for upside.', 'Les loyers sont déjà près du marché, il y a peu à débloquer. Payez le revenu d’aujourd’hui, pas le potentiel.'),
      irr: tr('The 10-year return is weak for the risk. Check the price, the work budget and the value growth you assume.', 'Le rendement sur 10 ans est faible pour le risque. Revoyez le prix, le budget de travaux et la hausse de valeur supposée.'),
      beo: tr('You need the building almost full to break even. One empty unit puts you in the red.', 'Il faut l’immeuble presque plein pour couvrir les frais. Un logement vide vous met dans le rouge.')
    };
    const occUnit = v.rents / units * 12 * (1 - v.vacancy / 100);
    const say = [R.cf1 >= 0 ? tr(`This plex pays you ${$$m(R.cf1 / 12)} a month in the first year, after the mortgage. It scores ${score} out of 100.`, `Ce plex vous rapporte ${$$m(R.cf1 / 12)} par mois la première année, après l’hypothèque. Il obtient ${score} sur 100.`)
      : tr(`This plex costs you ${$$m(-R.cf1 / 12)} a month in the first year, after the rents and the mortgage. It scores ${score} out of 100.`, `Ce plex vous coûte ${$$m(-R.cf1 / 12)} par mois la première année, après les loyers et l’hypothèque. Il obtient ${score} sur 100.`)];
    say.push(tr(`Financing used: ${LL(FIN[kind]).toLowerCase()}. You can change it in the details.`, `Financement utilisé : ${LL(FIN[kind]).toLowerCase()}. Vous pouvez le changer dans les détails.`));
    if (kind === 'occ') say.push(tr(`Living in one unit, the plex costs you about ${$$m((occUnit - R.cf1) / 12)} a month for your own home.`, `En habitant un logement, le plex vous coûte environ ${$$m((occUnit - R.cf1) / 12)} par mois pour vous loger.`));
    say.push(tr(`After 10 years you would have about ${$$m(R.wealth)} from ${$$m(R.invested)} put in${Number.isFinite(R.irr) ? `, a yearly return of ${$$p(R.irr)} before tax` : ''}.`, `Après 10 ans, vous auriez environ ${$$m(R.wealth)} pour ${$$m(R.invested)} investis${Number.isFinite(R.irr) ? `, un rendement annuel de ${$$p(R.irr)} avant impôt` : ''}.`));
    say.push(tips[weakest[4]]);
    if (v.tal > 3.1 + 1e-9) warn.push(tr('The TAL base for 2026 leases is 3.1%. A higher increase needs the tax, insurance or major-work parts of the TAL calculation, or the tenant’s agreement.', 'La base du TAL pour les baux 2026 est de 3,1 %. Une hausse plus forte demande les volets taxes, assurances ou travaux majeurs du calcul du TAL, ou l’accord du locataire.'));
    if (v.turnover > 0) warn.push(tr('A new tenant can ask the TAL to set the rent if it is higher than the lowest rent of the past 12 months shown in section G of the lease.', 'Un nouveau locataire peut demander au TAL de fixer le loyer s’il dépasse le loyer le plus bas des 12 derniers mois inscrit à la section G du bail.'));
    if (kind === 'occ') warn.push(tr('To qualify, CMHC lets lenders add up to 100% of a duplex’s rents to your income, or up to 50% for 3 or 4 units.', 'Pour évaluer votre dossier, la SCHL permet au prêteur d’ajouter jusqu’à 100 % des loyers d’un duplex à votre revenu, ou jusqu’à 50 % pour 3 ou 4 logements.'));
    if (kind.startsWith('mli') && !v.mliPrem) warn.push(tr('MLI Select has a CMHC premium. Enter it to see its effect.', 'APH Select comporte une prime de la SCHL. Entrez-la pour voir son effet.'));
    if (kind.startsWith('mli')) warn.push(tr('Points come from affordability, energy and accessibility commitments. Check them in the MLI Select planner.', 'Les points viennent des engagements d’abordabilité, d’énergie et d’accessibilité. Vérifiez-les dans le planificateur APH Select.'));
    const kinds = units <= 4 ? ['occ', 'conv'] : ['conv5', 'mli50', 'mli70', 'mli100'];
    const comp = kinds.map(k => { const x = plexRun(v, v.price, k); return [LL(FIN[k]), $$m(x.invested), $$m(x.loan), String(x.am), $$m(x.pmt), $$m(x.cf1 / 12), $$n(x.dscr, 2), Number.isFinite(x.irr) ? $$p(x.irr) : '—']; });
    const r3 = R.rows[2], arv = R.rows[1].valC, created = arv - v.price - v.capex - v.reno;
    const r10 = R.rows[9], paid = R.loan - r10.bal, gain = R.val(r10) - v.price;
    return {
      big: [[tr('Grade', 'Note'), `${grade} · ${score}/100`, tr('by this tool’s rules', 'selon les règles de cet outil'), score >= 65 ? 'good' : score < 35 ? 'bad' : ''],
        [tr('Cash flow, year 1', 'Flux, an 1'), $$m(R.cf1 / 12), tr('per month after the mortgage', 'par mois après l’hypothèque'), R.cf1 < 0 ? 'bad' : 'good'],
        [tr('Cash you put in', 'Argent investi'), $$m(R.invested), tr('down, taxes, fees and work', 'mise de fonds, taxes, frais et travaux')],
        [tr('10-year return', 'Rendement sur 10 ans'), Number.isFinite(R.irr) ? $$p(R.irr) : '—', tr('per year, before tax', 'par année, avant impôt')]],
      say, warn,
      parts: [
        { h: tr('Score card', 'Fiche de pointage'), table: { head: [tr('Test', 'Critère'), tr('Result', 'Résultat'), tr('Points', 'Points')], rows: sc.map(x => [x[0], x[3], `${x[1]} / ${x[2]}`]) },
          note: tr('My own scoring rules for learning, not an industry standard. A: 80+, B: 65+, C: 50+, D: 35+.', 'Mes propres règles de pointage pour apprendre, pas une norme de l’industrie. A : 80+, B : 65+, C : 50+, D : 35+.') },
        { h: tr('Year 1 numbers', 'Chiffres de l’an 1'), rows: [
          [tr('Rents for the year', 'Loyers de l’année'), $$m(R.gpr1)], [tr('Minus vacancy', 'Moins inoccupation'), '−' + $$m(R.gpr1 - R.egi1)], [tr('Expenses', 'Dépenses'), '−' + $$m(R.opex1)],
          [tr('Net operating income', 'Revenu net d’exploitation'), $$m(R.noi1), 'tot'], [tr('Mortgage payments', 'Versements hypothécaires'), '−' + $$m(R.ds)], [tr('Cash flow', 'Flux de trésorerie'), $$m(R.cf1), 'tot'],
          [tr('Cap rate', 'Taux de capitalisation'), $$p(R.cap1, 2)], [tr('Gross rent multiplier', 'Multiplicateur du revenu brut'), $$n(v.price / Math.max(R.gpr1, 1), 1)],
          [tr('Cash-on-cash return', 'Rendement sur mise de fonds'), $$p(R.coc)], [tr('Expense ratio', 'Ratio des dépenses'), $$p(R.opex1 / Math.max(R.egi1, 1))],
          [tr('School tax used', 'Taxe scolaire utilisée'), $$m(R.school)]
        ] },
        { h: tr('Cash to buy', 'Argent pour acheter'), rows: [
          [tr('Down payment', 'Mise de fonds'), $$m(R.down)], [tr('Welcome tax', 'Taxe de bienvenue'), $$m(R.wt)], [tr('Tax on mortgage insurance', 'Taxe sur l’assurance prêt hypothécaire'), $$m(R.qst)],
          [tr('Notary, inspection, appraisal', 'Notaire, inspection, évaluation'), $$m(v.closing)], [tr('Planned work', 'Travaux prévus'), $$m(v.capex + v.reno)], [tr('Total', 'Total'), $$m(R.invested), 'tot']
        ] },
        { h: tr('Every financing option', 'Toutes les options de financement'), table: { head: [tr('Option', 'Option'), tr('Cash in', 'Investi'), tr('Loan', 'Prêt'), tr('Years', 'Ans'), tr('Payment', 'Paiement'), tr('Cash flow/mo', 'Flux/mois'), tr('Coverage', 'Couverture'), tr('IRR', 'TRI')], rows: comp, me: kinds.indexOf(kind) },
          note: units <= 4 ? tr('Insured owner-occupied: minimum down, 25 years. Regular rental: your down payment, at least 20%.', 'Assuré, propriétaire occupant : mise minimale, 25 ans. Locatif ordinaire : votre mise de fonds, au moins 20 %.') : tr('Regular commercial: 75% of value, 25 years, coverage 1.20 (typical lender terms, not official). MLI Select: limited by value and a 1.10 coverage.', 'Commercial ordinaire : 75 % de la valeur, 25 ans, couverture 1,20 (conditions courantes, non officielles). APH Select : limité par la valeur et une couverture de 1,10.') },
        { h: tr('Value after the work', 'Valeur après travaux'), rows: [
          [tr('Net income in year 2', 'Revenu net l’an 2'), $$m(R.rows[1].noi)], [tr(`Value at a ${$$p(v.cap / 100, 2)} cap rate`, `Valeur à un taux de ${$$p(v.cap / 100, 2)}`), $$m(arv)],
          [tr('Value created after price and work', 'Valeur créée après prix et travaux'), $$m(created), created < 0 ? 'bad' : 'good'],
          [tr('Rent added by major work (TAL 5%)', 'Loyer ajouté par travaux majeurs (TAL 5 %)'), $$m(v.capex * .05 / 12) + tr('/month', '/mois')]
        ], note: tr('A cap rate is only one way to look at a price. Compare with recent sales on the home value page too.', 'Le taux de capitalisation n’est qu’une façon de voir un prix. Comparez aussi avec des ventes récentes, sur la page de la valeur.') },
        { h: tr('Ten years', 'Dix ans'), table: { head: [tr('Year', 'Année'), tr('Rents', 'Loyers'), tr('Net income', 'Revenu net'), tr('Cash flow', 'Flux'), tr('Mortgage left', 'Solde'), tr('Value', 'Valeur')], rows: R.rows.slice(0, 10).map(r => [String(r.y), $$m(r.gpr), $$m(r.noi), $$m(r.cf), $$m(r.bal), $$m(R.val(r))]) } },
        { h: tr('Where the wealth comes from', 'D’où vient l’enrichissement'), bars: [
          [tr('Cash flow, 10 years', 'Flux, 10 ans'), R.sumCF, $$m(R.sumCF), R.sumCF < 0 ? 'b' : 'g'], [tr('Mortgage paid down', 'Hypothèque remboursée'), paid, $$m(paid), 'g'],
          [tr('Value growth', 'Hausse de valeur'), gain, $$m(gain), gain < 0 ? 'b' : 'g'], [tr('Selling costs', 'Frais de vente'), R.val(r10) * v.sellPct / 100, '−' + $$m(R.val(r10) * v.sellPct / 100), 'b'],
          [tr('Cash you put in', 'Argent investi'), R.invested, '−' + $$m(R.invested), 'b']
        ], note: tr(`Profit after 10 years, before income tax: ${$$m(R.wealth - R.invested)}.`, `Profit après 10 ans, avant impôt : ${$$m(R.wealth - R.invested)}.`) },
        { h: tr('What would make it better', 'Ce qui l’améliorerait'), list: [
          R.cf1 >= 0 ? tr('Cash flow is already positive at this price.', 'Le flux est déjà positif à ce prix.') : tr(`Price for zero cash flow: about ${$$m(Math.floor(pCF / 1000) * 1000)} (${$$p(pCF / v.price - 1)}).`, `Prix pour un flux nul : environ ${$$m(Math.floor(pCF / 1000) * 1000)} (${$$p(pCF / v.price - 1)}).`),
          tr(`Price for a 1.20 debt coverage: about ${$$m(Math.floor(pD / 1000) * 1000)}.`, `Prix pour une couverture de 1,20 : environ ${$$m(Math.floor(pD / 1000) * 1000)}.`),
          R.cf1 >= 0 ? tr('Rents already cover the costs.', 'Les loyers couvrent déjà les frais.') : tr(`Rents for zero cash flow: ${$$m(rentCF)} a month, ${$$m(rentCF - v.rents)} more.`, `Loyers pour un flux nul : ${$$m(rentCF)} par mois, ${$$m(rentCF - v.rents)} de plus.`),
          ...(Number.isFinite(downCF) ? [tr(`Down payment for zero cash flow: ${$$m(downCF)}.`, `Mise de fonds pour un flux nul : ${$$m(downCF)}.`)] : []),
          tips[weakest[4]]
        ] }
      ],
      out: { noi: R.noi1, balance: R.loan }
    };
  },
  how: [
    ['Rents: current tenants rise by your TAL percentage each year. Each year the share of units that turn over closes that part of the gap to market rent. Major work adds 5% of its cost to yearly rents from year 2, as the TAL 2026 method allows. A renovated empty unit adds its extra rent from year 2.', 'Loyers : les locataires actuels montent de votre pourcentage du TAL chaque année. La part des logements qui changent de locataire ferme cette part de l’écart avec le marché. Les travaux majeurs ajoutent 5 % de leur coût aux loyers annuels dès l’an 2, comme le permet la méthode du TAL 2026. Un logement libéré rénové ajoute son loyer de plus dès l’an 2.'],
    ['Net income = rents − vacancy − taxes, insurance, utilities, other, upkeep (% of rents) and management (% of collected rent). Cash flow = net income − mortgage payments.', 'Revenu net = loyers − inoccupation − taxes, assurance, services, autres, entretien (% des loyers) et gestion (% des loyers perçus). Flux = revenu net − versements hypothécaires.'],
    ['10-year return (IRR): the cash you put in, then each year’s cash flow, then the sale after selling costs and the mortgage payoff. Before income tax.', 'Rendement sur 10 ans (TRI) : l’argent investi, puis le flux de chaque année, puis la vente après frais et remboursement du prêt. Avant impôt.'],
    ['Financing: insured owner-occupied uses CMHC minimum down and premiums. Commercial and MLI loans take the lower of the value limit and the amount the net income covers at the coverage ratio.', 'Financement : le prêt assuré propriétaire occupant suit la mise minimale et les primes de la SCHL. Les prêts commerciaux et MLI prennent le plus bas entre la limite de valeur et le montant que le revenu net couvre au ratio de couverture.']
  ],
  src: [
    [['Québec: 2026 rent increase percentages', 'Québec : pourcentages 2026 des hausses de loyer'], 'https://www.quebec.ca/nouvelles/actualites/details/pourcentages-applicables-2026-quelques-precisions-importantes-68210'],
    [['CMHC: using rental income to qualify', 'SCHL : revenu locatif dans l’évaluation du dossier'], 'https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/rental-income'],
    [['CMHC: MLI Select', 'SCHL : APH Select'], 'https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/multi-unit-insurance/mliselect'],
    [['Québec: property transfer duties', 'Québec : droits sur les mutations immobilières'], 'https://www.quebec.ca/gouvernement/gestion-municipale/finances-fiscalite-municipales/fiscalite/droits-mutations-immobilieres']
  ]
});
