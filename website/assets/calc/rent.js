RT.add({
  id: 'rent', sec: ['Rentals and landlords', 'Location et propriétaires'],
  name: ['Rent increase calculator', 'Calcul de l’augmentation de loyer'],
  sub: ['The 2026 TAL method: 3.1% base, tax and insurance increases above the base, 5% of major work, plus the notice dates.', 'La méthode 2026 du TAL : base de 3,1 %, hausses de taxes et d’assurance au-delà de la base, 5 % des travaux majeurs, et les dates d’avis.'],
  next: ['str', 'rentaltax', 'mli'],
  g: [
    { t: ['The unit', 'Le logement'], f: [
      { id: 'rent', t: 'n', d: 900, st: 5, l: ['Current rent for this unit ($/month)', 'Loyer actuel de ce logement ($/mois)'] },
      { id: 'units', t: 'n', d: 8, st: 1, p: 'units', l: ['Units in the building', 'Logements dans l’immeuble'] },
      { id: 'allRents', t: 'n', d: 7200, st: 50, p: 'rentMonthly', l: ['All rents in the building ($/month)', 'Tous les loyers de l’immeuble ($/mois)'] },
      { id: 'alloc', t: 's', d: 'rent', l: ['Split building costs by', 'Répartir les coûts de l’immeuble selon'], o: [['rent', 'Share of total rent', 'La part du loyer total'], ['equal', 'Equal share per unit', 'Une part égale par logement']] },
      { id: 'leaseEnd', t: 'd', d: '2027-06-30', l: ['Lease ends on', 'Le bail se termine le'] },
      { id: 'base', t: 'n', d: 3.1, st: .1, l: ['Base percentage (%)', 'Pourcentage de base (%)'], h: ['3.1% for leases starting April 2, 2026 to April 1, 2027.', '3,1 % pour les baux qui débutent du 2 avril 2026 au 1er avril 2027.'] }
    ] },
    { t: ['Taxes and insurance, whole building', 'Taxes et assurances, tout l’immeuble'], f: [
      { id: 'taxOld', t: 'n', d: 12000, st: 100, l: ['Municipal + school taxes, last year ($)', 'Taxes municipales + scolaires, année passée ($)'] },
      { id: 'taxNew', t: 'n', d: 13200, st: 100, l: ['Municipal + school taxes, this year ($)', 'Taxes municipales + scolaires, cette année ($)'] },
      { id: 'insOld', t: 'n', d: 0, st: 100, l: ['Insurance, last year ($)', 'Assurance, année passée ($)'] },
      { id: 'insNew', t: 'n', d: 0, st: 100, l: ['Insurance, this year ($)', 'Assurance, cette année ($)'] }
    ] },
    { t: ['Major work and services', 'Travaux majeurs et services'], f: [
      { id: 'capex', t: 'n', d: 24000, st: 500, l: ['Major work cost ($)', 'Coût des travaux majeurs ($)'], h: ['Roof, windows, new heating... Not regular repairs.', 'Toit, fenêtres, nouveau chauffage... Pas l’entretien courant.'] },
      { id: 'aid', t: 'n', d: 0, st: 100, l: ['Grants received for the work ($)', 'Subventions reçues pour les travaux ($)'] },
      { id: 'capexOwn', t: 'c', d: false, l: ['The work was only in this unit', 'Les travaux ne touchent que ce logement'] },
      { id: 'capexRate', t: 'n', d: 5, st: .1, l: ['Rate on major work (%)', 'Taux sur les travaux majeurs (%)'] },
      { id: 'service', t: 'n', d: 0, st: 1, l: ['New service or accessory for this unit ($/month)', 'Nouveau service ou accessoire pour ce logement ($/mois)'] },
      { id: 'newBldg', t: 'c', d: false, l: ['Building ready or converted 5 years ago or less', 'Immeuble prêt ou converti il y a 5 ans ou moins'] }
    ] }
  ],
  calc(v, tr) {
    const b = v.base / 100, units = Math.max(1, v.units);
    const share = v.alloc === 'equal' || v.allRents <= 0 ? 1 / units : Math.min(1, v.rent / v.allRents);
    const capShare = v.capexOwn ? 1 : share;
    const baseAdj = v.rent * b;
    const taxEx = Math.max(0, v.taxNew - v.taxOld * (1 + b)), insEx = Math.max(0, v.insNew - v.insOld * (1 + b));
    const taxAdj = taxEx * share / 12, insAdj = insEx * share / 12;
    const capAdj = Math.max(0, v.capex - v.aid) * v.capexRate / 100 * capShare / 12;
    const total = baseAdj + taxAdj + insAdj + capAdj + v.service, nr = v.rent + total;
    const pc = v.rent > 0 ? total / v.rent : 0;
    const say = [tr(`The TAL method gives about ${$$m(total, 1)} more per month: a new rent of ${$$m(nr, 1)}, ${$$p(pc)} more.`, `La méthode du TAL donne environ ${$$m(total, 1)} de plus par mois : un nouveau loyer de ${$$m(nr, 1)}, soit ${$$p(pc)} de plus.`)];
    if (taxEx <= 0 && v.taxNew > v.taxOld) say.push(tr('The tax increase is not above the base percentage, so it adds nothing on its own.', 'La hausse de taxes ne dépasse pas le pourcentage de base : elle n’ajoute rien de plus.'));
    const warn = [];
    if (v.newBldg) warn.push(tr('Building ready or converted 5 years ago or less: if section F of the lease says so, the tenant cannot ask the TAL to set the rent. The maximum rent for those 5 years must be written in the lease.', 'Immeuble prêt ou converti il y a 5 ans ou moins : si la section F du bail le prévoit, le locataire ne peut pas demander au TAL de fixer le loyer. Le loyer maximal pour ces 5 ans doit être inscrit au bail.'));
    warn.push(tr('The split of building costs between units here is a common method, not the official one. The TAL’s own calculator has the final word if the case goes to the Tribunal.', 'La répartition des coûts entre logements est une méthode courante, pas la méthode officielle. Le calculateur du TAL a le dernier mot si le dossier va au Tribunal.'));
    const parts = [{ h: tr('Increase per month', 'Augmentation par mois'), rows: [
      [tr(`Base: ${$$p(b)} of the rent`, `Base : ${$$p(b)} du loyer`), $$m(baseAdj, 1)],
      [tr('Taxes above the base', 'Taxes au-delà de la base'), $$m(taxAdj, 1)],
      [tr('Insurance above the base', 'Assurance au-delà de la base'), $$m(insAdj, 1)],
      [tr('Major work', 'Travaux majeurs'), $$m(capAdj, 1)],
      [tr('New service or accessory', 'Nouveau service ou accessoire'), $$m(v.service, 1)],
      [tr('New rent', 'Nouveau loyer'), $$m(nr, 1), 'tot']
    ] }];
    parts.push({ h: tr('Details for the notice', 'Détails pour l’avis'), rows: [
      [tr('This unit’s share of building costs', 'Part de ce logement dans les coûts'), $$p(share, 2)],
      [tr('Tax increase above the base, building', 'Hausse de taxes au-delà de la base, immeuble'), $$m(taxEx)],
      [tr('Insurance increase above the base, building', 'Hausse d’assurance au-delà de la base, immeuble'), $$m(insEx)],
      [tr('Work counted (cost minus grants)', 'Travaux retenus (coût moins subventions)'), $$m(Math.max(0, v.capex - v.aid))],
      [tr('Yearly increase for this unit', 'Hausse annuelle pour ce logement'), $$m(total * 12)]
    ] });
    if (v.leaseEnd) {
      const e = new Date(v.leaseEnd + 'T12:00'), from = addMonths(v.leaseEnd, -6), to = addMonths(v.leaseEnd, -3);
      parts.push({ h: tr('Dates for a 12-month lease', 'Dates pour un bail de 12 mois'), rows: [
        [tr('Send the notice from', 'Envoyer l’avis à partir du'), fmtDate(from)],
        [tr('Send the notice by', 'Envoyer l’avis au plus tard le'), fmtDate(to)],
        [tr('Tenant answers within', 'Le locataire répond dans'), tr('1 month of receiving it', '1 mois après réception')],
        [tr('If refused, landlord applies to the TAL within', 'En cas de refus, le propriétaire s’adresse au TAL dans'), tr('1 month of the refusal', '1 mois après le refus')],
        [tr('New rent starts', 'Le nouveau loyer commence'), fmtDate(new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1))]
      ], note: tr('A tenant who does not answer is deemed to accept. For leases of less than 12 months the window is 1 to 2 months before the end.', 'Un locataire qui ne répond pas est réputé accepter. Pour un bail de moins de 12 mois, l’avis se donne 1 à 2 mois avant la fin.') });
    }
    return { big: [[tr('New rent', 'Nouveau loyer'), $$m(nr, 1), tr('per month', 'par mois')], [tr('Increase', 'Augmentation'), $$m(total, 1), $$p(pc)]], say, warn, parts };
  },
  how: [
    ['Base: rent × base percentage. The TAL sets it each year from the 3-year average of Quebec’s CPI: 3.1% for leases starting April 2, 2026 to April 1, 2027.', 'Base : loyer × pourcentage de base. Le TAL le fixe chaque année d’après la moyenne sur 3 ans de l’IPC du Québec : 3,1 % pour les baux qui débutent du 2 avril 2026 au 1er avril 2027.'],
    ['Taxes and insurance: only the part of the increase above the base counts. Building excess = this year − last year × (1 + base). This unit pays its share, divided by 12.', 'Taxes et assurances : seule la partie de la hausse au-delà de la base compte. Excédent de l’immeuble = cette année − année passée × (1 + base). Ce logement paie sa part, divisée par 12.'],
    ['Major work: (cost − grants) × 5% per year, shared between units unless the work was only in this unit.', 'Travaux majeurs : (coût − subventions) × 5 % par année, partagé entre les logements sauf si les travaux ne touchent qu’un logement.'],
    ['This method applies to notices given on or after January 1, 2026. Landlord and tenant can always agree on another amount.', 'Cette méthode s’applique aux avis donnés à partir du 1er janvier 2026. Le propriétaire et le locataire peuvent toujours s’entendre sur un autre montant.']
  ],
  src: [
    [['Québec.ca: rent adjustment in 2026', 'Québec.ca : le calcul de l’ajustement des loyers en 2026'], 'https://www.quebec.ca/nouvelles/actualites/details/le-calcul-de-lajustement-des-loyers-en-2026-68053'],
    [['Québec.ca: 2026 percentages', 'Québec.ca : pourcentages applicables 2026'], 'https://www.quebec.ca/nouvelles/actualites/details/pourcentages-applicables-2026-quelques-precisions-importantes-68210'],
    [['TAL: regulation changes', 'TAL : modifications réglementaires'], 'https://www.tal.gouv.qc.ca/sites/all/themes/rdl/assets/img/Modifications-reglementaires.pdf'],
    [['Tri-Logis worked example', 'Exemple chiffré de Tri-Logis'], 'https://trilogis.ca/guides/hausse-de-loyer-2026'],
    [['Éducaloi: rent increase', 'Éducaloi : augmentation de loyer'], 'https://educaloi.qc.ca/actualites-juridiques/augmentation-de-loyer-que-faut-il-verifier/']
  ]
});
