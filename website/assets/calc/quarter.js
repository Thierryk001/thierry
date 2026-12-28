RT.add({
  id: 'quarter', next: ['nextrate', 'per100k', 'renew'],
  g: [{ t: ['Your mortgage', 'Votre hypothèque'], f: [
    { id: 'loan', t: 'n', d: 400000, l: ['Mortgage ($)', 'Hypothèque ($)'] },
    { id: 'rate', t: 'n', d: 4.44, l: ['Rate today (%)', 'Taux aujourd’hui (%)'] },
    { id: 'ch', t: 's', d: '0.25', l: ['The rate changes by', 'Le taux change de'], o: [['-1', '1 point lower', '1 point de moins'], ['-0.5', '0.50 lower', '0,50 de moins'], ['-0.25', '0.25 lower', '0,25 de moins'], ['0.25', '0.25 higher', '0,25 de plus'], ['0.5', '0.50 higher', '0,50 de plus'], ['1', '1 point higher', '1 point de plus'], ['2', '2 points higher', '2 points de plus']] },
    { id: 'amort', t: 'n', d: 25, l: ['Years left to pay', 'Années qui restent'] }] }],
  calc(v, tr) {
    const c = Number(v.ch), P = r => payment(v.loan, Math.max(0, r), v.amort), a = P(v.rate), b = P(v.rate + c), d = b - a, i5 = r => { const n = Math.min(5, v.amort) * 12; return P(r) * n - (v.loan - balanceAfter(v.loan, Math.max(0, r), v.amort, n)); }, di = i5(v.rate + c) - i5(v.rate), up = c > 0;
    const S = [-1, -.5, -.25, 0, .25, .5, 1, 2].filter(x => v.rate + x >= 0);
    return { say: [tr(`Your payment would go ${up ? 'up' : 'down'} by ${$$m(Math.abs(d))} a month, from ${$$m(a)} to ${$$m(b)}.`, `Votre versement ${up ? 'monterait' : 'baisserait'} de ${$$m(Math.abs(d))} par mois, de ${$$m(a)} à ${$$m(b)}.`), tr(`Over five years, that’s ${$$m(Math.abs(di))} ${up ? 'more' : 'less'} in interest.`, `Sur cinq ans, c’est ${$$m(Math.abs(di))} d’intérêts ${up ? 'de plus' : 'de moins'}.`)],
      big: [[tr('Payment now', 'Versement actuel'), $$m(a)], [tr('New payment', 'Nouveau versement'), $$m(b), RT.pct((v.rate + c) / 100, 2), up ? 'bad' : '']],
      parts: [{ h: tr('Every step', 'Chaque étape'), table: { head: [tr('Rate', 'Taux'), tr('Payment', 'Versement'), tr('Change a month', 'Écart par mois')], rows: S.map(x => [RT.pct((v.rate + x) / 100, 2), $$m(P(v.rate + x)), x ? MKT.sg(x, $$m(Math.abs(P(v.rate + x) - a))) : '–']), me: S.indexOf(0) } }],
      warn: [tr('With a fixed rate, nothing changes until you renew. With some variable mortgages, the payment stays the same but more of it goes to interest. With others, the payment changes. Ask your lender which kind you have.', 'Avec un taux fixe, rien ne change avant le renouvellement. Avec certains prêts variables, le versement reste le même, mais une plus grande part va aux intérêts. Avec d’autres, le versement change. Demandez à votre prêteur quel type vous avez.')] };
  },
  how: [['The payment is recalculated on the full balance, over the years left, with the semi-annual compounding used for Canadian fixed rates.', 'Le versement est recalculé sur tout le solde, pour les années qui restent, avec la capitalisation semestrielle des taux fixes canadiens.']],
  src: [[['Government of Canada: fixed and variable payments', 'Gouvernement du Canada : versements fixes et variables (en anglais)'], 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/interest-on-mortgages.html'], MKT.S.decision]
});
