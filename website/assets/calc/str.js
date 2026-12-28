RT.add({
  id: 'str', sec: ['Rentals and landlords', 'Location et propriétaires'],
  name: ['Short-term rental check', 'Vérif location courte durée'],
  sub: ['Is an Airbnb-style rental legal here, and what does it really earn after fees, the permit and the summer-only season?', 'Une location de type Airbnb est-elle permise ici, et que rapporte-t-elle vraiment après les frais, le permis et la saison limitée à l’été?'],
  next: ['rent', 'rentaltax', 'partners'],
  g: [
    { t: ['Rules', 'Règles'], f: [
      { id: 'city', t: 's', d: 'mtl', p: 'city', l: ['Where', 'Où'], o: [['mtl', 'City of Montreal', 'Ville de Montréal'], ['other', 'Elsewhere in Quebec', 'Ailleurs au Québec']] },
      { id: 'boro', t: 's', d: 'ok', l: ['Borough', 'Arrondissement'], o: [['ok', 'Any other borough', 'Tout autre arrondissement'], ['no', 'Lachine, Saint-Laurent or Saint-Léonard', 'Lachine, Saint-Laurent ou Saint-Léonard']], sh: v => v.city === 'mtl' },
      { id: 'pr', t: 'c', d: true, l: ['It is my principal residence', 'C’est ma résidence principale'] },
      { id: 'tenant', t: 'c', d: false, l: ['I rent this home (I am a tenant)', 'Je suis locataire de ce logement'] },
      { id: 'okLease', t: 'c', d: false, l: ['My lease or landlord allows it in writing', 'Mon bail ou mon propriétaire le permet par écrit'], sh: v => v.tenant },
      { id: 'condo', t: 'c', d: false, l: ['It is a condo', 'C’est un condo'] },
      { id: 'okCondo', t: 'c', d: false, l: ['The declaration of co-ownership allows it', 'La déclaration de copropriété le permet'], sh: v => v.condo },
      { id: 'maxN', t: 'n', d: 92, st: 1, l: ['Nights allowed per year', 'Nuits permises par année'], h: ['Montreal: June 10 to September 10 only, 92 nights at most. Elsewhere, check your town.', 'Montréal : du 10 juin au 10 septembre seulement, 92 nuits au plus. Ailleurs, vérifiez auprès de votre ville.'] }
    ] },
    { t: ['Short-term numbers', 'Chiffres en courte durée'], f: [
      { id: 'nights', t: 'n', d: 30, st: 1, l: ['Nights you plan to rent', 'Nuits que vous prévoyez louer'] },
      { id: 'rate', t: 'n', d: 210, st: 5, l: ['Price per night ($)', 'Prix par nuit ($)'] },
      { id: 'stay', t: 'n', d: 4, st: 1, l: ['Average stay (nights)', 'Séjour moyen (nuits)'] },
      { id: 'clean', t: 'n', d: 80, st: 5, l: ['Cleaning cost per stay ($)', 'Ménage par séjour ($)'] },
      { id: 'fee', t: 'n', d: 3, st: .5, l: ['Platform fee charged to you (%)', 'Frais de plateforme à votre charge (%)'] },
      { id: 'other', t: 'n', d: 300, st: 25, l: ['Supplies, extra insurance, wear ($/year)', 'Fournitures, assurance, usure ($/an)'] },
      { id: 'taxRate', t: 'n', d: 36, st: .5, l: ['Your tax rate (%)', 'Votre taux d’imposition (%)'] }
    ] },
    { t: ['Compare with a regular lease', 'Comparer avec un bail ordinaire'], f: [
      { id: 'ltr', t: 'n', d: 1650, st: 25, l: ['Monthly rent from a 12-month tenant ($)', 'Loyer mensuel d’un bail de 12 mois ($)'], h: ['Only matters if this is not your home.', 'Compte seulement si ce n’est pas votre domicile.'] }
    ] }
  ],
  calc(v, tr) {
    const mtl = v.city === 'mtl', warn = [], say = [];
    let legal = true; const why = [];
    if (mtl) {
      if (!v.pr) { legal = false; why.push(tr('Montreal allows short-term rental of a principal residence only. A home you do not live in needs a tourist zoning that few streets have.', 'Montréal permet la location courte durée de la résidence principale seulement. Un logement où vous n’habitez pas exige un zonage touristique que peu de rues ont.')); }
      if (v.boro === 'no') { legal = false; why.push(tr('Lachine, Saint-Laurent and Saint-Léonard are not part of the program.', 'Lachine, Saint-Laurent et Saint-Léonard ne font pas partie du programme.')); }
    } else if (!v.pr) why.push(tr('Outside Montreal, a home that is not your principal residence needs zoning that allows tourist lodging. Check with the town before anything else.', 'Hors Montréal, un logement qui n’est pas votre résidence principale doit être dans un zonage qui permet l’hébergement touristique. Vérifiez auprès de la ville avant tout.'));
    if (v.tenant && !v.okLease) { legal = false; why.push(tr('A tenant needs the lease or the landlord’s written permission, and the OK of any co-tenant.', 'Un locataire a besoin du bail ou de la permission écrite du propriétaire, et de l’accord des colocataires au bail.')); }
    if (v.condo && !v.okCondo) { legal = false; why.push(tr('Many condo declarations ban short-term rental. Read it, or ask the syndicate for written permission.', 'Plusieurs déclarations de copropriété interdisent la location courte durée. Lisez-la ou demandez une autorisation écrite au syndicat.')); }
    const nights = Math.min(v.nights, Math.max(0, v.maxN));
    if (v.nights > v.maxN) warn.push(tr(`You planned ${v.nights} nights but only ${v.maxN} are allowed, so the numbers use ${v.maxN}.`, `Vous prévoyez ${v.nights} nuits mais seulement ${v.maxN} sont permises : les calculs en utilisent ${v.maxN}.`));
    const gross = nights * v.rate, stays = nights > 0 ? Math.ceil(nights / Math.max(1, v.stay)) : 0;
    const fees = gross * v.fee / 100, cleaning = stays * v.clean;
    const permit = mtl && nights > 0 ? 350 : 0;
    const net = gross - fees - cleaning - permit - (nights > 0 ? v.other : 0);
    const after = net * (1 - v.taxRate / 100);
    const lodging = gross * 0.035;
    const lt = v.ltr * 12;
    const be = nights > 0 ? (lt + permit + v.other + cleaning) / (nights * (1 - v.fee / 100)) : 0;
    if (!legal) say.push(tr('Not allowed as entered. Fix the points below first.', 'Pas permis tel qu’inscrit. Réglez d’abord les points ci-dessous.'));
    else say.push(tr(`Allowed as entered. ${nights} nights bring about ${$$m(net)} after fees and costs, ${$$m(after)} after tax.`, `Permis tel qu’inscrit. ${nights} nuits rapportent environ ${$$m(net)} après frais et coûts, ${$$m(after)} après impôt.`));
    if (!v.pr && v.ltr > 0) say.push(tr(`A 12-month tenant pays ${$$m(lt)} a year. To beat that in ${nights} nights you would need about ${$$m(be)} a night.`, `Un locataire de 12 mois paie ${$$m(lt)} par année. Pour faire mieux en ${nights} nuits, il faudrait environ ${$$m(be)} la nuit.`));
    if (gross > 30000) warn.push(tr('More than $30,000 of short-term rentals in four quarters means registering for GST and QST, since stays under a month are taxable.', 'Plus de 30 000 $ de location courte durée sur quatre trimestres oblige à s’inscrire à la TPS et à la TVQ, car les séjours de moins d’un mois sont taxables.'));
    warn.push(...why);
    if (mtl) warn.push(tr('Fines in Montreal: $1,000 for a first offence and $2,000 after, double for a company.', 'Amendes à Montréal : 1 000 $ pour une première infraction et 2 000 $ ensuite, le double pour une entreprise.'));
    return {
      big: [[tr('Legal here?', 'Permis ici?'), legal ? tr('Yes, with permit', 'Oui, avec permis') : tr('No', 'Non'), mtl ? tr('June 10 to Sept 10', '10 juin au 10 sept.') : '', legal ? 'good' : 'bad'],
        [tr('Net per year', 'Net par année'), $$m(net), tr('before tax', 'avant impôt'), net >= 0 ? '' : 'bad']],
      say, warn,
      parts: [{ h: tr('Short-term rental for the year', 'Location courte durée pour l’année'), rows: [
        [tr(`${nights} nights × ${$$m(v.rate)}`, `${nights} nuits × ${$$m(v.rate)}`), $$m(gross)],
        [tr('Platform fee', 'Frais de plateforme'), '−' + $$m(fees)],
        [tr(`Cleaning, ${stays} stays`, `Ménage, ${stays} séjours`), '−' + $$m(cleaning)],
        [tr('Montreal permit', 'Permis de Montréal'), '−' + $$m(permit)],
        [tr('Supplies and wear', 'Fournitures et usure'), '−' + $$m(nights > 0 ? v.other : 0)],
        [tr('Net before tax', 'Net avant impôt'), $$m(net), 'tot'],
        [tr('After tax', 'Après impôt'), $$m(after)]
      ] }, { h: tr('Paperwork before the first guest', 'Démarches avant le premier client'), list: [
        tr('Register with the CITQ (Quebec tourist lodging registry) and show the number on every listing.', 'S’enregistrer à la CITQ et afficher le numéro sur chaque annonce.'),
        ...(mtl ? [tr('Montreal permit: $350 each year, taxes included, with your latest tax notice, photo ID and CITQ certificate.', 'Permis de Montréal : 350 $ chaque année, taxes incluses, avec votre dernier avis de cotisation, une pièce d’identité et le certificat CITQ.')] : []),
        tr(`Lodging tax: 3.5% of the price per night, about ${$$m(lodging)} on these stays. Platforms usually collect it from guests.`, `Taxe sur l’hébergement : 3,5 % du prix par nuit, environ ${$$m(lodging)} pour ces séjours. Les plateformes la perçoivent en général auprès des clients.`),
        tr('Tell your home insurer: a regular home policy often does not cover paying guests.', 'Avisez votre assureur : une police habitation ordinaire ne couvre souvent pas les clients payants.')
      ] }]
    };
  },
  how: [
    ['Net = nights × price − platform fee − cleaning per stay − Montreal permit ($350, taxes included) − supplies.', 'Net = nuits × prix − frais de plateforme − ménage par séjour − permis de Montréal (350 $, taxes incluses) − fournitures.'],
    ['Break-even price per night = (12 months of regular rent + permit + supplies + cleaning) ÷ (nights × (1 − platform fee)).', 'Prix d’équilibre par nuit = (12 mois de loyer ordinaire + permis + fournitures + ménage) ÷ (nuits × (1 − frais de plateforme)).'],
    ['Montreal rules: principal residence only, June 10 to September 10, 31 days or less for each guest, permit renewed each year, all boroughs except Lachine, Saint-Laurent and Saint-Léonard.', 'Règles de Montréal : résidence principale seulement, du 10 juin au 10 septembre, 31 jours ou moins par client, permis renouvelé chaque année, tous les arrondissements sauf Lachine, Saint-Laurent et Saint-Léonard.']
  ],
  src: [
    [['Montréal: renting your principal residence to tourists', 'Montréal : louer sa résidence principale à des touristes'], 'https://montreal.ca/demarches/louer-sa-residence-principale-des-touristes'],
    [['Montréal: the new by-law', 'Montréal : le nouveau règlement'], 'https://montreal.ca/en/news/tourist-accommodation-what-you-need-to-know-about-new-law-86568'],
    [['Revenu Québec: 3.5% lodging tax', 'Revenu Québec : taxe sur l’hébergement de 3,5 %'], 'https://www.revenuquebec.ca/fr/entreprises/taxes/taxe-sur-lhebergement/calcul-et-perception-de-la-taxe-sur-lhebergement/facturation-de-35/'],
    [['Revenu Québec: short-term lodging', 'Revenu Québec : hébergement de courte durée'], 'https://www.revenuquebec.ca/fr/citoyens/votre-situation/hebergement-de-courte-duree/']
  ]
});
