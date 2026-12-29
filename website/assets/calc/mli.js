RT.add({
  id: 'mli', sec: ['Plexes and investing', 'Plex et investissement'],
  name: ['MLI Select planner (5+ units)', 'Planificateur APH Select (5 logements et +)'],
  sub: ['Score the CMHC points, see the loan, amortization and down payment they unlock, and which limit binds: value or coverage.', 'Calculez les points de la SCHL, le prêt, l’amortissement et la mise de fonds qu’ils permettent, et la limite qui bloque : valeur ou couverture.'],
  next: ['commercial', 'rent', 'land'],
  g: [
    { t: ['The building', 'L’immeuble'], f: [
      { id: 'kind', t: 's', d: 'exist', l: ['Project', 'Projet'], o: [['exist', 'Existing building', 'Immeuble existant'], ['new', 'New construction', 'Construction neuve']] },
      { id: 'price', t: 'n', d: 2400000, st: 10000, p: 'bprice', l: ['Price, value or cost ($)', 'Prix, valeur ou coût ($)'] },
      { id: 'units', t: 'n', d: 12, st: 1, p: 'units', l: ['Units', 'Logements'] },
      { id: 'noi', t: 'n', d: 132000, st: 1000, p: 'noi', l: ['Net operating income per year ($)', 'Revenu net d’exploitation par année ($)'], h: ['Rents minus vacancy and all expenses, before the mortgage.', 'Loyers moins inoccupation et toutes les dépenses, avant l’hypothèque.'] },
      { id: 'rate', t: 'n', d: 4.2, st: .05, l: ['Interest rate (%)', 'Taux d’intérêt (%)'] }
    ] },
    { t: ['Points', 'Points'], f: [
      { id: 'aff', t: 'n', d: 0, st: 5, l: ['Units at affordable rents (%)', 'Logements à loyer abordable (%)'], h: ['Rent at or under 30% of the area’s median renter income.', 'Loyer égal ou inférieur à 30 % du revenu médian des locataires du secteur.'] },
      { id: 'aff20', t: 'c', d: false, l: ['Commit for 20 years instead of 10', 'S’engager 20 ans au lieu de 10'] },
      { id: 'energy', t: 'n', d: 40, st: 5, l: ['Energy improvement (%)', 'Amélioration énergétique (%)'], h: ['Existing: cut versus today. New: better than the 2020 national energy code.', 'Existant : réduction par rapport à aujourd’hui. Neuf : mieux que le code national de l’énergie 2020.'] },
      { id: 'access', t: 's', d: '20', l: ['Accessibility', 'Accessibilité'], o: [['0', 'None', 'Aucune'], ['20', 'Level 1 (20 points)', 'Niveau 1 (20 points)'], ['30', 'Level 2 (30 points)', 'Niveau 2 (30 points)']] }
    ] },
    { t: ['Compare with a regular loan', 'Comparer avec un prêt ordinaire'], f: [
      { id: 'convLtv', t: 'n', d: 75, st: 1, l: ['Regular loan, max of value (%)', 'Prêt ordinaire, max de la valeur (%)'] },
      { id: 'convAm', t: 'n', d: 25, st: 1, l: ['Regular loan amortization (years)', 'Amortissement prêt ordinaire (années)'] },
      { id: 'convDcr', t: 'n', d: 1.2, st: .05, l: ['Regular loan coverage ratio', 'Ratio de couverture prêt ordinaire'] },
      { id: 'prem', t: 'n', d: 0, st: .25, l: ['CMHC premium (% of loan)', 'Prime de la SCHL (% du prêt)'], h: ['Ask your lender. MLI Select premiums are reduced.', 'Demandez à votre prêteur. Les primes APH Select sont réduites.'] }
    ] }
  ],
  calc(v, tr) {
    const ex = v.kind === 'exist';
    const affPts = ex ? (v.aff >= 80 ? 100 : v.aff >= 60 ? 70 : v.aff >= 40 ? 50 : 0) : (v.aff >= 25 ? 100 : v.aff >= 15 ? 70 : v.aff >= 10 ? 50 : 0);
    const bonus = affPts > 0 && v.aff20 ? 30 : 0;
    const enPts = ex ? (v.energy >= 40 ? 50 : v.energy >= 25 ? 35 : v.energy >= 15 ? 20 : 0) : (v.energy >= 60 ? 50 : v.energy >= 50 ? 35 : v.energy >= 25 ? 20 : 0);
    const acPts = Number(v.access), pts = affPts + bonus + enPts + acPts;
    let ltv, am, tier;
    if (pts >= 70) { ltv = .95; am = pts >= 100 ? 50 : 45; tier = pts >= 100 ? '100+' : '70+'; }
    else if (pts >= 50) { ltv = ex ? .85 : .95; am = 40; tier = '50+'; }
    else { ltv = .85; am = 40; tier = tr('below 50', 'moins de 50'); }
    const dcr = pts >= 50 ? 1.10 : 1.20;
    const loanBy = (L, rate, years, cover, noi) => {
      const byV = L * v.price, maxPmt = noi / cover / 12, j = monthlyRate(rate), n = years * 12;
      const byD = j > 0 ? maxPmt * (1 - Math.pow(1 + j, -n)) / j : maxPmt * n;
      return { loan: Math.max(0, Math.min(byV, byD)), byV, byD, bind: byD < byV ? 'dcr' : 'ltv' };
    };
    const M = loanBy(ltv, v.rate, am, dcr, v.noi), C = loanBy(v.convLtv / 100, v.rate, v.convAm, v.convDcr, v.noi);
    const premium = M.loan * v.prem / 100, mLoan = M.loan + premium;
    const mPmt = payment(mLoan, v.rate, am), cPmt = payment(C.loan, v.rate, v.convAm);
    const mDown = v.price - M.loan, cDown = v.price - C.loan;
    const mCF = v.noi - mPmt * 12, cCF = v.noi - cPmt * 12;
    const say = [tr(`${pts} points: up to ${$$p(ltv, 0)} of the ${ex ? 'value' : 'cost'} over ${am} years, with a 1.10 coverage ratio.`, `${pts} points : jusqu’à ${$$p(ltv, 0)} ${ex ? 'de la valeur' : 'du coût'} sur ${am} ans, avec un ratio de couverture de 1,10.`)];
    if (pts < 50) say[0] = tr(`${pts} points is under the 50 needed for MLI Select. Standard CMHC rental insurance allows up to 85% and 40 years for an existing building.`, `${pts} points, c’est sous les 50 requis pour APH Select. L’assurance locative standard de la SCHL permet jusqu’à 85 % et 40 ans pour un immeuble existant.`);
    say.push(tr(`The loan is limited by ${M.bind === 'dcr' ? 'the income (coverage ratio)' : 'the value'}: ${$$m(M.loan)}, so the cash needed is about ${$$m(mDown)} versus ${$$m(cDown)} with a regular loan.`, `Le prêt est limité par ${M.bind === 'dcr' ? 'les revenus (ratio de couverture)' : 'la valeur'} : ${$$m(M.loan)}, donc la mise de fonds est d’environ ${$$m(mDown)} contre ${$$m(cDown)} avec un prêt ordinaire.`));
    const warn = [];
    if (v.units < 5) warn.push(tr('MLI Select needs at least 5 units.', 'APH Select exige au moins 5 logements.'));
    if (affPts > 0) warn.push(tr(`Affordability points mean keeping those rents low for ${v.aff20 ? 20 : 10} years. Count that lost rent before you commit.`, `Les points d’abordabilité obligent à garder ces loyers bas pendant ${v.aff20 ? 20 : 10} ans. Comptez ce manque à gagner avant de vous engager.`));
    if (enPts > 0) warn.push(tr('Energy points need an energy model and a signed attestation within 60 days of the final advance.', 'Les points d’énergie exigent une modélisation énergétique et une attestation signée dans les 60 jours suivant le dernier déboursé.'));
    if (M.bind === 'dcr') warn.push(tr('The income, not the value, limits this loan. Raising the NOI by $1,000 a year adds about ' + $$m(1000 / dcr / 12 * (1 - Math.pow(1 + monthlyRate(v.rate), -am * 12)) / monthlyRate(v.rate)) + ' of loan.', 'Les revenus, pas la valeur, limitent ce prêt. Hausser le RNE de 1 000 $ par année ajoute environ ' + $$m(1000 / dcr / 12 * (1 - Math.pow(1 + monthlyRate(v.rate), -am * 12)) / monthlyRate(v.rate)) + ' de prêt.'));
    return {
      big: [[tr('Points', 'Points'), String(pts), tr('tier ', 'palier ') + tier], [tr('Max loan', 'Prêt maximal'), $$m(M.loan), M.bind === 'dcr' ? tr('limited by income', 'limité par les revenus') : tr('limited by value', 'limité par la valeur')],
        [tr('Cash needed', 'Mise de fonds'), $$m(mDown), tr('before closing costs', 'avant les frais')], [tr('Cash flow per year', 'Flux de trésorerie par année'), $$m(mCF), tr('after the mortgage', 'après l’hypothèque'), mCF >= 0 ? 'good' : 'bad']],
      say, warn,
      parts: [{ h: tr('Your points', 'Vos points'), bars: [[tr('Affordability', 'Abordabilité'), affPts + bonus, String(affPts + bonus)], [tr('Energy', 'Énergie'), enPts, String(enPts)], [tr('Accessibility', 'Accessibilité'), acPts, String(acPts)]] },
        { h: tr('MLI Select versus a regular loan', 'APH Select contre un prêt ordinaire'), table: { head: ['', 'APH Select', tr('Regular', 'Ordinaire')], rows: [
          [tr('Loan', 'Prêt'), $$m(M.loan), $$m(C.loan)], [tr('Premium added', 'Prime ajoutée'), $$m(premium), $$m(0)], [tr('Amortization', 'Amortissement'), am + tr(' yrs', ' ans'), v.convAm + tr(' yrs', ' ans')],
          [tr('Payment per month', 'Paiement par mois'), $$m(mPmt), $$m(cPmt)], [tr('Cash needed', 'Mise de fonds'), $$m(mDown), $$m(cDown)], [tr('Cash flow per year', 'Flux par année'), $$m(mCF), $$m(cCF)],
          [tr('Coverage ratio', 'Ratio de couverture'), $$n(mPmt > 0 ? v.noi / (mPmt * 12) : 0, 2), $$n(cPmt > 0 ? v.noi / (cPmt * 12) : 0, 2)],
          [tr('Cash-on-cash return', 'Rendement sur mise de fonds'), $$p(mDown > 0 ? mCF / mDown : 0), $$p(cDown > 0 ? cCF / cDown : 0)]
        ] } }],
      out: { noi: v.noi }
    };
  },
  how: [
    ['Points (CMHC, December 2026): affordability existing 40/60/80% of units → 50/70/100, new 10/15/25%; a 20-year commitment adds 30. Energy existing 15/25/40% cut → 20/35/50; new 25/50/60% better than NECB Tier 1 → 20/35/50. Accessibility 20 or 30.', 'Points (SCHL, décembre 2026) : abordabilité existant 40/60/80 % des logements → 50/70/100, neuf 10/15/25 %; un engagement de 20 ans ajoute 30. Énergie existant réduction de 15/25/40 % → 20/35/50; neuf 25/50/60 % mieux que le CNÉB palier 1 → 20/35/50. Accessibilité 20 ou 30.'],
    ['50 points: 85% of value (existing) or 95% of cost (new), 40 years. 70 points: 95%, 45 years. 100 points: 50 years and limited recourse. Minimum coverage ratio 1.10.', '50 points : 85 % de la valeur (existant) ou 95 % du coût (neuf), 40 ans. 70 points : 95 %, 45 ans. 100 points : 50 ans et recours limité. Ratio de couverture minimal 1,10.'],
    ['Max loan = the lower of value × LTV and the loan whose payments equal NOI ÷ coverage ratio. The regular loan terms are your assumptions.', 'Prêt maximal = le plus bas entre valeur × ratio prêt-valeur et le prêt dont les paiements égalent RNE ÷ ratio de couverture. Les conditions du prêt ordinaire sont vos hypothèses.']
  ],
  src: [
    [['CMHC: MLI Select', 'SCHL : APH Select'], 'https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/multi-unit-insurance/mliselect'],
    [['CMHC: standard rental housing', 'SCHL : logements locatifs standard'], 'https://www.cmhc-schl.gc.ca/en/Finance-and-Investing/Mortgage-Loan-Insurance/Rental-Housing-Solutions/Standard-Rental-Housing']
  ]
});
