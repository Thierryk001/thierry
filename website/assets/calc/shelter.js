RT.add({
  id: 'shelter', next: ['downplan', 'afford', 'taxrate'],
  g: [
    { t: ['You', 'Vous'], f: [
      SALF, { id: 'yrs', t: 'n', d: 5, l: ['Years you can deposit before buying', 'Années où vous pouvez déposer avant d’acheter'], h: ['Count calendar years, this one included if you can still deposit.', 'Comptez les années civiles, y compris celle-ci si vous pouvez encore déposer.'] },
      { id: 'room', t: 'n', d: 20000, l: ['RRSP room you have now ($)', 'Droits REER disponibles maintenant ($)'], h: ['On your last federal notice of assessment.', 'Sur votre dernier avis de cotisation fédéral.'] },
      { id: 'hbp', t: 'c', d: true, l: ['Use the Home Buyers’ Plan (RRSP) too', 'Utiliser aussi le RAP (REER)'] }, { id: 'two', t: 'c', d: false, l: ['We are buying as a couple', 'Nous achetons en couple'] }] },
    { t: ['Your partner', 'Votre conjoint'], f: [
      { id: 'sal2', t: 'n', d: 50000, sh: v => v.two, l: ['Partner’s taxable income ($)', 'Revenu imposable du conjoint ($)'] }, { id: 'room2', t: 'n', d: 10000, sh: v => v.two, l: ['Partner’s RRSP room ($)', 'Droits REER du conjoint ($)'] }] }
  ],
  calc(v, tr) {
    const y = Math.max(0, Math.min(40, Math.round(v.yrs))), p = [TX.shelter({ salary: v.sal, years: y, rrsp: v.room, useHbp: v.hbp })];
    if (v.two) p.push(TX.shelter({ salary: v.sal2, years: y, rrsp: v.room2, useHbp: v.hbp }));
    const S = k => p.reduce((s, x) => s + x[k], 0), one = p[0], more = p.reduce((s, x) => s + Math.max(0, x.hbR3 - x.hbR), 0);
    return {
      say: [tr(`You can put ${$$m(S('total'))} toward your home this way, and get about ${$$m(S('refunds'))} back in tax refunds.`, `Vous pouvez mettre ${$$m(S('total'))} vers votre propriété de cette façon, et récupérer environ ${$$m(S('refunds'))} en remboursements d’impôt.`),
        tr(`The FHSA gives ${$$m(S('fhsaR'))} of that. You never have to put the money back.`, `Le CELIAPP en donne ${$$m(S('fhsaR'))}. Vous n’avez jamais à remettre l’argent.`),
        ...(S('hb') > 0 ? [tr(`The RRSP part is a loan to yourself. You pay back about ${$$m(S('repay'))} a year for 15 years.`, `La partie REER est un prêt à vous-même. Vous remboursez environ ${$$m(S('repay'))} par année pendant 15 ans.`)] : []),
        ...(more > 25 ? [tr(`Spreading the RRSP deduction over three tax years instead of one would add about ${$$m(more)} to your refunds.`, `Étaler la déduction REER sur trois années d’impôt au lieu d’une ajouterait environ ${$$m(more)} à vos remboursements.`)] : [])],
      big: [[tr('Toward your home', 'Vers votre propriété'), $$m(S('total')), tr('your own deposits', 'vos propres dépôts')], [tr('Tax refunds', 'Remboursements d’impôt'), $$m(S('refunds')), tr('extra money for you', 'de l’argent en plus'), 'good'], [tr('A TFSA would give', 'Un CELI donnerait'), $$m(0), tr('no refund', 'aucun remboursement')]],
      parts: p.map((x, i) => ({ h: p.length > 1 ? (i ? tr('Your partner', 'Votre conjoint') : tr('You', 'Vous')) : tr('The details', 'Les détails'), rows: [[tr('FHSA deposits', 'Dépôts au CELIAPP'), $$m(x.fhsa)], [tr('FHSA refunds', 'Remboursements du CELIAPP'), $$m(x.fhsaR)], [tr('RRSP money for the home', 'Argent du REER pour la propriété'), $$m(x.hb)], [tr('Refund, all deducted in one year', 'Remboursement, déduit en un an'), $$m(x.hbR)], [tr('Refund, spread over 3 years', 'Remboursement, étalé sur 3 ans'), $$m(x.hbR3)], [tr('To pay back to your RRSP each year', 'À remettre dans le REER chaque année'), $$m(x.repay)]] })),
      warn: [tr('FHSA room starts only when the account is open. You can carry forward at most $8,000 of unused room, so open it early.', 'Les droits du CELIAPP commencent seulement à l’ouverture du compte. Vous pouvez reporter au plus 8 000 $ de droits inutilisés : ouvrez-le tôt.'),
        tr('RRSP money must stay in the account at least 90 days before you take it out for a home, or the deduction can be lost.', 'L’argent du REER doit rester au moins 90 jours dans le compte avant le retrait pour une propriété, sinon la déduction peut être perdue.'),
        tr('For a first withdrawal from 2022 to 2028, the CRA says the 15-year repayment starts in the fifth year after it. A missed payment is added to your income.', 'Pour un premier retrait de 2022 à 2028, l’ARC indique que le remboursement sur 15 ans commence la cinquième année suivante. Un versement manqué s’ajoute à votre revenu.')]
    };
  },
  how: [['FHSA: $8,000 a year and $40,000 in total for each person. Home Buyers’ Plan: up to $60,000 each, paid back over 15 years.', 'CELIAPP : 8 000 $ par année et 40 000 $ au total par personne. RAP : jusqu’à 60 000 $ chacun, remboursé sur 15 ans.'], ['Growth on the money is not counted, so the real amount could be higher or lower.', 'Le rendement de l’argent n’est pas compté : le vrai montant pourrait être plus haut ou plus bas.'], TXHOW],
  src: [TSRC.fhsa, TSRC.hbp, TSRC.rates]
});
