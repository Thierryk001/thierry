RT.add({
  id: 'renew', sec: ['Financing', 'Financement'],
  name: ['Renewal and refinance planner', 'Renouvellement et refinancement'],
  sub: ['Renew, switch lenders, break now or refinance for cash: the penalty, the real cost over the same period and the break-even rate.', 'Renouveler, changer de prêteur, rompre maintenant ou refinancer : la pénalité, le vrai coût sur la même période et le taux d’équilibre.'],
  next: ['partners', 'rentaltax', 'mli'],
  g: [
    { t: ['Your mortgage today', 'Votre hypothèque aujourd’hui'], f: [
      { id: 'bal', t: 'n', d: 420000, st: 1000, p: 'balance', l: ['Balance ($)', 'Solde ($)'] },
      { id: 'rate', t: 'n', d: 5.19, st: .01, p: 'rate', l: ['Current rate (%)', 'Taux actuel (%)'] },
      { id: 'amort', t: 'n', d: 21, st: 1, p: 'amortLeft', l: ['Years left to pay', 'Années restantes'] },
      { id: 'left', t: 'n', d: 10, st: 1, l: ['Months left in the term', 'Mois restants au terme'] },
      { id: 'type', t: 's', d: 'fixed', l: ['Type', 'Type'], o: [['fixed', 'Closed, fixed rate', 'Fermé, taux fixe'], ['var', 'Closed, variable rate', 'Fermé, taux variable'], ['open', 'Open', 'Ouvert']] },
      { id: 'postSign', t: 'n', d: 6.49, st: .01, l: ['Posted rate when you signed (%)', 'Taux affiché à la signature (%)'], sh: v => v.type === 'fixed' },
      { id: 'postNow', t: 'n', d: 4.49, st: .01, l: ['Posted rate today for the months left (%)', 'Taux affiché aujourd’hui pour les mois restants (%)'], sh: v => v.type === 'fixed' },
      { id: 'value', t: 'n', d: 650000, st: 5000, p: 'price', l: ['Home value today ($)', 'Valeur de la propriété aujourd’hui ($)'] }
    ] },
    { t: ['Offers on the table', 'Offres reçues'], f: [
      { id: 'renewRate', t: 'n', d: 4.29, st: .01, l: ['Your lender’s renewal rate (%)', 'Taux de renouvellement de votre prêteur (%)'] },
      { id: 'switchRate', t: 'n', d: 3.99, st: .01, l: ['Other lender’s rate at renewal (%)', 'Taux d’un autre prêteur au renouvellement (%)'] },
      { id: 'switchCost', t: 'n', d: 0, st: 100, l: ['Switch costs ($)', 'Frais de transfert ($)'], h: ['Notary, appraisal, discharge. Ask the new lender what it covers.', 'Notaire, évaluation, quittance. Demandez au nouveau prêteur ce qu’il couvre.'] },
      { id: 'nowRate', t: 'n', d: 3.89, st: .01, l: ['Rate if you break and sign now (%)', 'Taux si vous rompez et signez maintenant (%)'] },
      { id: 'breakCost', t: 'n', d: 1500, st: 100, l: ['Notary and fees to break now ($)', 'Notaire et frais pour rompre maintenant ($)'] },
      { id: 'cash', t: 'n', d: 0, st: 1000, l: ['Extra cash to take out ($)', 'Argent à retirer ($)'], h: ['Refinance only. Max 80% of the value.', 'Refinancement seulement. Max 80 % de la valeur.'] },
      { id: 'term', t: 'n', d: 5, st: 1, l: ['New term (years)', 'Nouveau terme (années)'] }
    ] }
  ],
  calc(v, tr) {
    const H = v.left + v.term * 12;
    const three = v.bal * v.rate / 100 / 4;
    const ird = v.type === 'fixed' ? v.bal * Math.max(0, v.postSign - v.postNow) / 100 * v.left / 12 : 0;
    const pen = v.type === 'open' ? 0 : v.type === 'var' ? three : Math.max(three, ird);
    const amL = v.amort, amAfter = Math.max(1, v.amort - v.left / 12);
    const A = simulate(v.bal, [{ rate: v.rate, months: v.left, amort: amL }, { rate: v.renewRate, months: v.term * 12, amort: amAfter }]);
    const B = simulate(v.bal, [{ rate: v.rate, months: v.left, amort: amL }, { rate: v.switchRate, months: v.term * 12, amort: amAfter }]);
    const newLoan = v.bal + v.cash, C = simulate(newLoan, [{ rate: v.nowRate, months: H, amort: amL }]);
    const optA = A.interest, optB = B.interest + v.switchCost, optC = C.interest + pen + v.breakCost;
    // Compare break-now fairly: without the extra cash, interest on the same balance
    const C0 = simulate(v.bal, [{ rate: v.nowRate, months: H, amort: amL }]);
    const optC0 = C0.interest + pen + v.breakCost;
    const best = Math.min(optA, optB, optC0);
    const ltv = v.value > 0 ? newLoan / v.value : 0;
    const be = solve(r => simulate(v.bal, [{ rate: r, months: H, amort: amL }]).interest + pen + v.breakCost, 0, 15, Math.min(optA, optB));
    const mqr = Math.max(5.25, v.nowRate + 2);
    const say = [];
    const names = [[optA, tr('renewing with your lender', 'renouveler avec votre prêteur')], [optB, tr('switching at renewal', 'changer de prêteur au renouvellement')], [optC0, tr('breaking now', 'rompre maintenant')]];
    const win = names.find(n => n[0] === best);
    say.push(tr(`Over the same ${H} months, ${win[1]} costs the least: ${$$m(best)} of interest and fees.`, `Sur les mêmes ${H} mois, ${win[1]} coûte le moins : ${$$m(best)} d’intérêts et de frais.`));
    say.push(tr(`Breaking now costs a penalty of about ${$$m(pen)}. It pays off only if the new rate is under about ${$$p(be / 100, 2)}.`, `Rompre maintenant coûte une pénalité d’environ ${$$m(pen)}. Ça vaut la peine seulement si le nouveau taux est sous environ ${$$p(be / 100, 2)}.`));
    if (optB < optA) say.push(tr(`Switching saves about ${$$m(optA - optB)} versus your lender’s offer. Show the other offer to your lender and ask for a better rate.`, `Changer de prêteur fait économiser environ ${$$m(optA - optB)} par rapport à l’offre de votre prêteur. Montrez l’autre offre à votre prêteur et demandez un meilleur taux.`));
    const warn = [];
    if (v.cash > 0 && ltv > 0.8) warn.push(tr(`Taking ${$$m(v.cash)} brings the loan to ${$$p(ltv)} of the value. A refinance is capped at 80%.`, `Retirer ${$$m(v.cash)} porte le prêt à ${$$p(ltv)} de la valeur. Un refinancement est plafonné à 80 %.`));
    if (v.cash > 0) warn.push(tr(`A refinance with more money is a new loan: you qualify again at the stress test rate, ${$$p(mqr / 100, 2)}.`, `Un refinancement avec plus d’argent est un nouveau prêt : il faut se qualifier au taux du test de résistance, ${$$p(mqr / 100, 2)}.`));
    warn.push(tr('Since November 21, 2024, an uninsured mortgage moved to another lender at renewal, same amount and same amortization, does not need the stress test. Insured mortgages never did.', 'Depuis le 21 novembre 2024, un prêt non assuré transféré chez un autre prêteur au renouvellement, même montant et même amortissement, n’a plus à passer le test de résistance. Les prêts assurés n’en avaient déjà pas besoin.'));
    if (v.type === 'fixed') warn.push(tr('Lenders calculate the rate differential in different ways (some use the discounted rate). Ask for a written payout statement.', 'Les prêteurs calculent le différentiel de taux de façons différentes (certains utilisent le taux escompté). Demandez un relevé de remboursement écrit.'));
    return {
      big: [[tr('Cheapest option', 'Option la moins chère'), win[1], $$m(best)], [tr('Penalty to break now', 'Pénalité pour rompre'), $$m(pen), v.type === 'fixed' ? (ird > three ? tr('rate differential', 'différentiel de taux') : tr('3 months of interest', '3 mois d’intérêts')) : ''],
        [tr('New payment if you renew', 'Paiement si vous renouvelez'), $$m(payment(simulate(v.bal, [{ rate: v.rate, months: v.left, amort: amL }]).bal, v.renewRate, amAfter), 1), tr('per month', 'par mois')],
        [tr('Break-even rate', 'Taux d’équilibre'), $$p(be / 100, 2), tr('to break now', 'pour rompre maintenant')]],
      say, warn,
      parts: [{ h: tr(`Cost over the next ${H} months`, `Coût sur les ${H} prochains mois`), table: { head: [tr('Option', 'Option'), tr('Interest', 'Intérêts'), tr('Penalty and fees', 'Pénalité et frais'), tr('Total', 'Total'), tr('Balance at the end', 'Solde à la fin')], rows: [
        [tr('Renew with your lender', 'Renouveler avec votre prêteur'), $$m(A.interest), $$m(0), $$m(optA), $$m(A.bal)],
        [tr('Switch at renewal', 'Changer au renouvellement'), $$m(B.interest), $$m(v.switchCost), $$m(optB), $$m(B.bal)],
        [tr('Break now, same balance', 'Rompre maintenant, même solde'), $$m(C0.interest), $$m(pen + v.breakCost), $$m(optC0), $$m(C0.bal)],
        ...(v.cash > 0 ? [[tr(`Refinance + ${$$m(v.cash)} cash`, `Refinancer + ${$$m(v.cash)}`), $$m(C.interest), $$m(pen + v.breakCost), $$m(optC), $$m(C.bal)]] : [])
      ] } }, { h: tr('Penalty details', 'Détails de la pénalité'), rows: [
        [tr('3 months of interest', '3 mois d’intérêts'), $$m(three)],
        [tr('Interest rate differential', 'Différentiel de taux'), $$m(ird)],
        [tr('Loan to value after the cash', 'Prêt sur valeur après le retrait'), $$p(ltv)],
        [tr('Stress test rate for a new loan', 'Taux du test pour un nouveau prêt'), $$p(mqr / 100, 2)]
      ] }],
      out: { balance: v.bal + v.cash }
    };
  },
  how: [
    ['Every option is compared over the same period: the months left in your term plus the new term. Payments keep your amortization on track.', 'Chaque option est comparée sur la même période : les mois restants au terme plus le nouveau terme. Les paiements suivent votre amortissement.'],
    ['Penalty: open mortgage none; variable 3 months of interest = balance × rate ÷ 4; fixed the higher of 3 months of interest or balance × (posted rate when signed − posted rate today) × years left.', 'Pénalité : prêt ouvert aucune; variable 3 mois d’intérêts = solde × taux ÷ 4; fixe le plus élevé entre 3 mois d’intérêts et solde × (taux affiché à la signature − taux affiché aujourd’hui) × années restantes.'],
    ['Rates are compounded twice a year, as Canadian fixed mortgages are. The break-even rate is the new rate where breaking now costs the same as the best wait option.', 'Les taux sont composés deux fois par année, comme les prêts fixes canadiens. Le taux d’équilibre est le nouveau taux où rompre coûte autant que la meilleure option d’attente.']
  ],
  src: [[['Government of Canada: renewing your mortgage', 'Gouvernement du Canada : renouveler son hypothèque (en anglais)'], 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/renew-mortgage.html'], [['Government of Canada: borrowing against your home', 'Gouvernement du Canada : emprunter sur sa propriété (en anglais)'], 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/borrow-home-equity.html'], [['Government of Canada: how penalties are calculated', 'Gouvernement du Canada : le calcul des pénalités (en anglais)'], 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/reduce-prepayment-penalties.html'], 
    [['OSFI: straight switches exempt from the qualifying rate', 'BSIF : transferts exemptés du taux minimal'], 'https://www.osfi-bsif.gc.ca/index%2Ephp/en/guidance/guidance-library/osfi-exempts-uninsured-mortgage-straight-switches-prescribed-mqr-implements-portfolio-lti-limits'],
    [['OSFI: minimum qualifying rate', 'BSIF : taux admissible minimal'], 'https://osfi-bsif.gc.ca/en/news/backgrounder-minimum-qualifying-rate-mqr']
  ]
});
