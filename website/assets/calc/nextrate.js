{
const w = MD.b5, now = MKT.last(w), old = w[w.length - 14], pol = MKT.last(MD.policy)[1];
RT.add({
  id: 'nextrate', next: ['rates', 'quarter', 'renew'],
  g: [{ t: ['Your mortgage', 'Votre hypothèque'], f: [
    { id: 'by', t: 'd', d: '2027-04-30', l: ['You need your rate by', 'Vous avez besoin de votre taux avant le'] },
    { id: 'loan', t: 'n', d: 400000, l: ['Mortgage ($)', 'Hypothèque ($)'] },
    { id: 'rate', t: 'n', d: 4.44, l: ['Your rate today (%)', 'Votre taux aujourd’hui (%)'] },
    { id: 'amort', t: 'n', d: 25, l: ['Years to pay it all', 'Années pour tout rembourser'] }] }],
  calc(v, tr) {
    const by = v.by || '2027-12-31', D = MD.schedule.filter(d => d <= by), ch = now[1] - old[1], R = MKT.rate, one = Math.abs(payment(v.loan, v.rate + .25, v.amort) - payment(v.loan, v.rate, v.amort)), dir = ch > .1 ? 1 : ch < -.1 ? -1 : 0;
    const list = D.map(MKT.day), join = list.length > 1 ? list.slice(0, -1).join(', ') + tr(' and ', ' et ') + MKT.last(list) : list[0], beyond = by > '2027-12-31';
    return { say: [D.length ? tr(`The Bank of Canada decides ${D.length === 1 ? 'once' : D.length + ' times'} in 2027 before then: ${join}.`, `La Banque du Canada décide ${D.length} fois en 2027 d’ici là : ${join}.`) : tr('There’s no Bank of Canada decision in 2027 before that date.', 'Il n’y a aucune décision de la Banque du Canada en 2027 avant cette date.'),
      tr(`Fixed rates follow the 5-year bond, not the Bank. It moved ${MKT.sg(ch, $$n(Math.abs(ch), 2))} points in three months, so the push on fixed rates is ${dir > 0 ? 'up' : dir < 0 ? 'down' : 'small'}.`, `Les taux fixes suivent l’obligation 5 ans, pas la Banque. Elle a bougé de ${MKT.sg(ch, $$n(Math.abs(ch), 2))} point en trois mois; la pression sur les taux fixes est donc ${dir > 0 ? 'à la hausse' : dir < 0 ? 'à la baisse' : 'faible'}.`),
      tr('Ask your lender to hold a rate for you. It can be for 60 to 130 days, depending on the lender. Ask what happens if rates fall.', 'Demandez à votre prêteur de vous garantir un taux. Cela peut aller de 60 à 130 jours, selon le prêteur. Demandez ce qui arrive si les taux baissent.')],
      big: [[tr('Bank of Canada’s rate', 'Taux de la Banque du Canada'), R(pol), tr('since December 10, 2026', 'depuis le 10 décembre 2026')], [tr('5-year bond', 'Obligation 5 ans'), R(now[1]), MKT.day(now[0])], [tr('Each 0.25 point', 'Chaque 0,25 point'), $$m(one), tr('a month on your mortgage', 'par mois sur votre hypothèque')]],
      html: MKT.chart(tr('5-year Government of Canada bond, by week', 'Obligation 5 ans du gouvernement du Canada, par semaine'), [{ n: '', p: w }], x => RT.pct(x / 100, 1)),
      parts: [{ h: tr('All the decision dates in 2027', 'Toutes les dates de décision en 2027'), list: MD.schedule.map(MKT.day), note: tr('Announced at 9:45 a.m., Montreal time.', 'Annoncées à 9 h 45, heure de Montréal.') }, { h: tr('What moves which rate', 'Ce qui fait bouger chaque taux'), rows: [[tr('Bank of Canada’s rate', 'Taux de la Banque du Canada'), tr('Variable rates', 'Taux variables')], [tr('5-year bond', 'Obligation 5 ans'), tr('Fixed rates', 'Taux fixes')]] }],
      warn: [tr('Nobody knows the next decision. This page shows the dates and the direction so far, not a prediction.', 'Personne ne connaît la prochaine décision. Cette page montre les dates et la tendance jusqu’ici, pas une prédiction.'), ...(beyond ? [tr('The dates after 2027 aren’t known yet.', 'Les dates après 2027 ne sont pas encore connues.')] : [])] };
  },
  how: [['The three-month change compares the latest weekly bond yield with the one 13 weeks earlier.', 'La variation sur trois mois compare le dernier rendement hebdomadaire de l’obligation avec celui de 13 semaines plus tôt.'], MKT.dated],
  src: [[['Government of Canada: getting preapproved', 'Gouvernement du Canada : la préautorisation (en anglais)'], 'https://www.canada.ca/en/financial-consumer-agency/services/mortgages/preapproval-qualify-mortgage.html'], MKT.S.sched, MKT.S.decision, MKT.S.bonds]
});
}
