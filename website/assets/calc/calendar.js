{
const C = [
  ['2027-01-01', 'b', 'Montreal’s new welcome tax brackets start', 'Nouvelles tranches de la taxe de bienvenue à Montréal'], ['2027-01-01', 'b', 'Quebec’s tax on mortgage insurance goes from 9% to 9.975%', 'La taxe du Québec sur l’assurance prêt hypothécaire passe de 9 % à 9,975 %'],
  ['2027-01-01', 'lt', 'Rent notices can start for 12-month leases that end June 30', 'Début des avis de loyer pour les baux de 12 mois qui finissent le 30 juin'],
  ...MD.schedule.map(d => [d, 'bo', 'Bank of Canada rate decision', 'Décision de la Banque du Canada sur les taux']),
  ['2027-03-01', 'bo', 'Last day for RRSP money that counts for 2026', 'Dernier jour pour un REER qui compte pour 2026'], ['2027-03-31', 'lt', 'Last day for rent notices, 12-month leases that end June 30', 'Dernier jour des avis de loyer, baux de 12 mois qui finissent le 30 juin'],
  ['2027-04-30', 'blot', 'Income tax returns and any tax you owe', 'Déclarations de revenus et impôt à payer'], ['2027-06-10', 'lo', 'Short-term rental season opens in Montreal', 'Début de la saison de location à court terme à Montréal'], ['2027-07-01', 'lt', 'Moving day', 'Jour du déménagement'], ['2027-09-10', 'lo', 'Short-term rental season ends in Montreal', 'Fin de la saison de location à court terme à Montréal'],
  ['2027-12-31', 'b', 'Last day to put money in your FHSA for 2027', 'Dernier jour pour cotiser à votre CELIAPP pour 2027'], ['2028-08-15', 'bo', 'Existing condos must have their maintenance log and first fund study', 'Les condos existants doivent avoir leur carnet d’entretien et leur première étude du fonds'], ['2029-06-06', 'lt', 'Planned end of Quebec’s pause on evictions to enlarge, divide or convert homes', 'Fin prévue de la pause du Québec sur les évictions pour agrandir, diviser ou convertir des logements']
].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
RT.add({
  id: 'calendar', next: ['leasedates', 'nextrate', 'welcome'],
  g: [{ t: ['Show', 'Montrer'], f: [
    { id: 'who', t: 's', d: 'b', l: ['I’m', 'Je suis'], o: [['b', 'Buying a home', 'En train d’acheter'], ['o', 'A homeowner', 'Propriétaire'], ['l', 'A landlord', 'Propriétaire de logements loués'], ['t', 'A tenant', 'Locataire']] },
    { id: 'from', t: 'd', d: '2027-01-01', l: ['Starting from', 'À partir du'] }] }],
  calc(v, tr) {
    const from = v.from || '2027-01-01', L = C.filter(c => c[1].includes(v.who) && c[0] >= from), i = RT.lang === 'fr' ? 3 : 2, n = L[0], low = s => s.charAt(0).toLowerCase() + s.slice(1);
    if (!n) return { say: [tr('No date after that yet.', 'Aucune date après celle-là pour l’instant.')], big: [] };
    const day = L.filter(c => c[0] === n[0]);
    return { say: [tr(`Your next date is ${MKT.day(n[0])}: ${/^(Montreal|Quebec|Bank)/.test(n[i]) ? n[i] : low(n[i])}.`, `Votre prochaine date est le ${MKT.day(n[0])} : ${/^(Banque)/.test(n[i]) ? n[i] : low(n[i])}.`), day.length > 1 ? tr(`Same day: ${/^(Montreal|Quebec)/.test(day[1][i]) ? day[1][i] : low(day[1][i])}.`, `Le même jour : ${low(day[1][i])}.`) : ''], big: [],
      html: `<section class="kpart"><h3>${tr('All your dates', 'Toutes vos dates')}</h3><div class="kdates">${L.map(c => `<div><b>${MKT.day(c[0])}</b><span>${RT.esc(c[i])}</span></div>`).join('')}</div></section>`, warn: [tr('Governments can change these dates. Check the official page before you count on one.', 'Les gouvernements peuvent changer ces dates. Vérifiez la page officielle avant de vous y fier.')] };
  },
  how: [['The dates come from the official pages listed below, read in December 2026.', 'Les dates viennent des pages officielles ci-dessous, lues en décembre 2026.']],
  src: [MKT.S.sched, MKT.S.lease, MKT.S.str, MKT.S.fhsa]
});
}
