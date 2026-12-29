{
const mk = (y, m, d) => new Date(Date.UTC(y, m, d)), iso = d => d.toISOString().slice(0, 10);
const less = (d, n) => { const t = mk(d.getUTCFullYear(), d.getUTCMonth() - n, 1), z = mk(t.getUTCFullYear(), t.getUTCMonth() + 1, 0).getUTCDate(); return mk(t.getUTCFullYear(), t.getUTCMonth(), Math.min(d.getUTCDate(), z)); };
const plus = (d, n) => mk(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n);
RT.add({
  id: 'leasedates', next: ['rent', 'rents', 'str'],
  g: [{ t: ['Your lease', 'Votre bail'], f: [
    { id: 'end', t: 'd', d: '2027-06-30', l: ['Last day of the lease', 'Dernier jour du bail'], h: ['No end date? Type the day before the change would start.', 'Pas de date de fin? Entrez la veille du changement.'] },
    { id: 'len', t: 's', d: '12', l: ['Kind of lease', 'Type de bail'], o: [['12', '12 months or more', '12 mois ou plus'], ['less', 'Less than 12 months', 'Moins de 12 mois'], ['none', 'No end date', 'Sans date de fin']] },
    { id: 'got', t: 'd', d: '2027-02-15', l: ['Day the tenant gets the notice', 'Jour où le locataire reçoit l’avis'] }] }],
  calc(v, tr) {
    const E = MKT.pd(v.end || '2027-06-30'), nx = plus(E, 1), long = v.len === '12', a = less(nx, long ? 6 : 2), b = plus(less(nx, long ? 3 : 1), -1), D = d => MKT.day(iso(d)), got = MKT.pd(v.got || iso(a)), rep = less(got, -1), tal = less(rep, -1), state = got < a ? -1 : got > b ? 1 : 0;
    return { say: [tr(`The landlord’s notice must arrive between ${D(a)} and ${D(b)}.`, `L’avis du propriétaire doit arriver entre le ${D(a)} et le ${D(b)}.`),
      state === 0 ? tr(`If the tenant gets it on ${D(got)}, they have until ${D(rep)} to answer in writing.`, `Si le locataire le reçoit le ${D(got)}, il a jusqu’au ${D(rep)} pour répondre par écrit.`) : state > 0 ? tr(`${D(got)} is too late. The lease renews with the same rent and the same rules.`, `Le ${D(got)}, c’est trop tard. Le bail se renouvelle au même loyer et aux mêmes conditions.`) : tr(`${D(got)} is too early. The notice should be sent again inside those dates.`, `Le ${D(got)}, c’est trop tôt. L’avis doit être envoyé de nouveau entre ces dates.`),
      tr('A tenant who doesn’t answer is considered to accept.', 'Un locataire qui ne répond pas est considéré comme ayant accepté.')],
      big: [[tr('First day', 'Premier jour'), D(a)], [tr('Last day', 'Dernier jour'), D(b)], ...(state === 0 ? [[tr('Tenant answers by', 'Réponse du locataire avant le'), D(rep)]] : [])],
      parts: [{ h: tr('What the tenant can answer', 'Ce que le locataire peut répondre'), list: [tr('Yes, I accept the new rent.', 'Oui, j’accepte le nouveau loyer.'), tr('No, I refuse the increase, and I’m staying. The tenant keeps the home.', 'Non, je refuse la hausse, et je reste. Le locataire garde son logement.'), tr('I’m leaving at the end of the lease.', 'Je pars à la fin du bail.')] },
        { h: tr('If the tenant refuses', 'Si le locataire refuse'), list: [tr(`The landlord has one month after getting the refusal to ask the rental tribunal (TAL) to set the rent. If the tenant answers on the last day, that’s ${D(tal)}.`, `Le propriétaire a un mois après avoir reçu le refus pour demander au Tribunal administratif du logement (TAL) de fixer le loyer. Si le locataire répond le dernier jour, c’est le ${D(tal)}.`), tr('If the landlord does nothing, the lease renews with the same rent.', 'Si le propriétaire ne fait rien, le bail se renouvelle au même loyer.')] }],
      warn: [tr('Send the notice in a way you can prove, like registered mail or a signed copy.', 'Envoyez l’avis d’une façon que vous pouvez prouver, comme le courrier recommandé ou une copie signée.'), tr('A home built in the last five years can have different rules if section F of the lease says so.', 'Un logement construit depuis moins de cinq ans peut avoir d’autres règles si la section F du bail le dit.'), tr('A room rented alone has its own delays.', 'Une chambre louée seule a ses propres délais.')] };
  },
  how: [['12 months or more: between 6 and 3 months before the end. Less than 12 months, or no end date: between 2 months and 1 month before.', '12 mois ou plus : entre 6 et 3 mois avant la fin. Moins de 12 mois, ou sans date de fin : entre 2 mois et 1 mois avant.'], ['The dates count back from the day after the lease ends, like the usual January 1 to March 31 window for a lease that ends June 30.', 'Les dates se comptent à partir du lendemain de la fin du bail, comme la période habituelle du 1er janvier au 31 mars pour un bail qui finit le 30 juin.']],
  src: [MKT.S.lease, [['TAL: notice to modify a lease', 'TAL : avis de modification du bail'], 'https://www.tal.gouv.qc.ca/sites/default/files/notices/TAL_806_E.pdf']]
});
}
