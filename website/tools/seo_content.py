# Search-engine content added by tools/build.py: page FAQs (with FAQPage data), breadcrumbs labels,
# calls to action, and the keyword groups the site search uses to connect related words in both languages.
# Every FAQ answer repeats a fact already stated on that page. Edit both languages together.

PAGE_FAQ = {
 'quebec-home-values.html': {
  'en': [
   ('Where do these Quebec home values come from?',
    "From the open data of the Ministère des Affaires municipales et de l'Habitation (MAMH): the assessment rolls of every Quebec municipality from 2017 to 2024 and the comparative factors of each roll, published under the CC BY 4.0 licence. The averages are the author's own calculations from these files."),
   ('Are these figures sale prices?',
    'No. They are assessed values, not sale prices. Assessments trail the market, so a price change can take a year or more to appear, and they do not value any one home.'),
   ('Which homes are counted?',
    'Every unit on the municipal assessment roll that is used as a single-family dwelling, contains one dwelling and is not a condominium unit, meaning detached, semi-detached and row houses. Condos and buildings with 2 to 5 dwellings are shown separately in each profile.'),
   ('Why are some municipalities left out of the ranking?',
    'Municipalities with fewer than 100 houses in 2017 or 2024 can swing sharply, and where the comparative factor is 2 or more, most of the value comes from the province\'s adjustment rather than the roll itself. Both are left out of the ranking by default.'),
   ('How are the Montréal boroughs measured?',
    "The province reports Montréal as one city. For the 19 boroughs, the houses on Montréal's assessment roll are grouped by borough and averaged with the same method as the rest of the page. The 14 other island cities have their own rolls."),
  ],
  'fr': [
   ('D\'où proviennent ces valeurs des maisons au Québec?',
    "Des données ouvertes du ministère des Affaires municipales et de l'Habitation (MAMH) : les rôles d'évaluation de toutes les municipalités du Québec de 2017 à 2024 et les facteurs comparatifs de chaque rôle, diffusés sous la licence CC BY 4.0. Les moyennes sont des calculs de l'auteur à partir de ces fichiers."),
   ('Ces données sont-elles des prix de vente?',
    "Non. Il s'agit de valeurs d'évaluation, et non de prix de vente. Les évaluations accusent un retard sur le marché; une variation de prix peut donc mettre un an ou plus à apparaître, et elles n'établissent pas la valeur d'une maison en particulier."),
   ('Quelles propriétés sont comptées?',
    "Toutes les unités d'évaluation inscrites au rôle municipal qui sont utilisées comme logement unifamilial, qui comptent un seul logement et qui ne sont pas des copropriétés, c'est-à-dire les maisons isolées, jumelées et en rangée. Les copropriétés et les immeubles de 2 à 5 logements sont présentés séparément dans chaque profil."),
   ('Pourquoi certaines municipalités sont-elles exclues du classement?',
    "Les municipalités de moins de 100 maisons en 2017 ou en 2024 peuvent connaître de fortes variations, et lorsque le facteur comparatif est de 2 ou plus, la majeure partie de la valeur provient de l'ajustement de la province plutôt que du rôle lui-même. Ces deux cas sont exclus du classement par défaut."),
   ('Comment les arrondissements de Montréal sont-ils mesurés?',
    "La province présente Montréal comme une seule ville. Pour les 19 arrondissements, les maisons du rôle d'évaluation de Montréal sont regroupées par arrondissement et la moyenne est calculée selon la même méthode que le reste de la page. Les 14 autres villes de l'île ont leur propre rôle."),
  ],
 },
 'mortgage-calculator.html': {
  'en': [
   ('How is a mortgage payment calculated in Quebec?',
    "Canada's Interest Act has fixed-rate mortgages state their rate compounded twice a year (semi-annually), not monthly. A 4.50% rate becomes a monthly rate of about 0.3715%, so payments come out slightly lower than an American calculator would show."),
   ('What is the minimum down payment?',
    'For a home you will live in with 1 or 2 units, 5% of the price up to $500,000, 5% of the first $500,000 plus 10% of the rest up to $1,499,999, and 20% of the price from $1,500,000. With 3 or 4 units and you living in one, the minimum is 10%.'),
   ('How is the welcome tax calculated?',
    "It is calculated on the highest of the price paid, the price written in the deed of sale, or the municipal assessment multiplied by the city's comparative factor. GST and QST are not included in the base. The municipality sends the invoice a few weeks after the sale."),
   ('What is the mortgage stress test?',
    'Even if your rate is lower, the lender checks that you could still afford the payment at the higher of 5.25% or your rate plus 2 points.'),
   ('Is the result a loan offer?',
    'No. Every result is an estimate to help you learn. Your lender, notary and accountant give you the real figures.'),
  ],
  'fr': [
   ('Comment le versement hypothécaire est-il calculé au Québec?',
    "Selon la Loi sur l'intérêt du Canada, le taux d'un prêt hypothécaire à taux fixe est composé deux fois par année (semestriellement), et non mensuellement. Un taux de 4,50 % correspond à un taux mensuel d'environ 0,3715 %; les versements sont donc légèrement inférieurs à ceux d'un calculateur américain."),
   ('Quelle est la mise de fonds minimale?',
    "Pour une propriété de 1 ou 2 logements que vous habiterez, 5 % du prix jusqu'à 500 000 $, 5 % des premiers 500 000 $ plus 10 % du reste jusqu'à 1 499 999 $, et 20 % du prix à partir de 1 500 000 $. Pour 3 ou 4 logements dont vous habitez un, le minimum est de 10 %."),
   ('Comment la taxe de bienvenue est-elle calculée?',
    "Elle est calculée sur le plus élevé des montants suivants : le prix payé, le prix inscrit dans l'acte de vente, ou l'évaluation municipale multipliée par le facteur comparatif de la ville. La TPS et la TVQ ne sont pas incluses dans la base. La municipalité envoie la facture quelques semaines après la vente."),
   ('Qu\'est-ce que le test de résistance hypothécaire?',
    'Même si votre taux est plus bas, le prêteur vérifie que vous pourriez assumer le versement au plus élevé de 5,25 % ou de votre taux plus 2 points.'),
   ('Le résultat est-il une offre de prêt?',
    'Non. Chaque résultat est une estimation à des fins d\'apprentissage. Votre prêteur, votre notaire et votre comptable vous fournissent les chiffres réels.'),
  ],
 },
 'rental-calculator.html': {
  'en': [
   ('How is the cash flow of a rental property calculated?',
    'Collected income is the rent plus other income, minus vacancy. Net operating income is collected income minus operating expenses. Cash flow is net operating income minus the mortgage payment.'),
   ('What is a cap rate?',
    'The cap rate is the yearly net operating income divided by the price. It compares buildings without looking at the financing.'),
   ('How much down payment does a plex need?',
    'If you live in a 2-unit property, the same as a house: 5% of the first $500,000 and 10% of the rest, with default insurance. If you live in a 3 or 4-unit property, at least 10% down. If you do not live in it, generally at least 20% down.'),
   ('Can I raise the rent when I buy a rental property in Quebec?',
    'The existing leases continue with you as the new landlord. To raise the rent, you send a notice at renewal. If the tenant refuses, the Tribunal administratif du logement (TAL) can set the increase, so plan with today\'s leases.'),
   ('Is the welcome tax paid on rental properties?',
    'Yes. You pay the welcome tax on rental properties too. In Montréal the rates go up with the price.'),
  ],
  'fr': [
   ('Comment le flux de trésorerie d\'un immeuble locatif est-il calculé?',
    "Les revenus perçus correspondent aux loyers plus les autres revenus, moins l'inoccupation. Le revenu net d'exploitation correspond aux revenus perçus moins les dépenses d'exploitation. Le flux de trésorerie correspond au revenu net d'exploitation moins le versement hypothécaire."),
   ('Qu\'est-ce que le taux de capitalisation?',
    "Le taux de capitalisation est le revenu net d'exploitation annuel divisé par le prix. Il permet de comparer des immeubles sans tenir compte du financement."),
   ('Quelle mise de fonds faut-il pour un plex?',
    "Si vous habitez une propriété de 2 logements, la même que pour une maison : 5 % des premiers 500 000 $ et 10 % du reste, avec assurance prêt hypothécaire. Si vous habitez une propriété de 3 ou 4 logements, au moins 10 %. Si vous ne l'habitez pas, généralement au moins 20 %."),
   ('Puis-je augmenter les loyers après l\'achat d\'un immeuble locatif au Québec?',
    "Les baux existants se poursuivent avec vous comme nouveau propriétaire. Pour augmenter le loyer, vous envoyez un avis au renouvellement. Si le locataire refuse, le Tribunal administratif du logement (TAL) peut fixer l'augmentation; prévoyez donc vos calculs selon les baux actuels."),
   ('La taxe de bienvenue s\'applique-t-elle aux immeubles locatifs?',
    'Oui. La taxe de bienvenue s\'applique aussi aux immeubles locatifs. À Montréal, les taux augmentent avec le prix.'),
  ],
 },
}

# Words that mean the same thing for a visitor. The search treats a match on any word of a group as a
# match on the others, in both languages. Accents are ignored; each word also matches longer words it begins.
SYNONYMS = [
 'mortgage hypotheque hypothecaire pret loan payment payments versement versements amortization amortissement',
 'rate rates taux interest interet',
 'welcome bienvenue mutation transfer duties droits',
 'rental rent rents locatif locatifs location loyer loyers tenant tenants locataire locataires landlord proprietaire',
 'plex duplex triplex quadruplex multiplex units logements',
 'investment investor invest investissement investisseur brrrr cashflow flux revenue revenus income',
 'condo condos condominium copropriete coproprietes divise',
 'house houses home homes maison maisons unifamiliale unifamiliales bungalow cottage',
 'value values valeur valeurs worth price prices prix',
 'assessment assessments evaluation evaluations role roll municipal municipale fonciere',
 'warranty garantie hidden cache caches defect defects vice vices',
 'certificate certificat location localisation surveyor arpenteur',
 'declarations declaration seller vendeur vendre selling sell vente',
 'buy buying buyer buyers acheter achat acheteur acheteurs',
 'inspection inspector inspecteur',
 'neighbourhood neighborhood quartier quartiers borough boroughs arrondissement arrondissements',
 'town towns city cities ville villes municipality municipalities municipalite municipalites',
 'notary notaire',
 'first premier premiere celiapp fhsa',
 'gst qst tps tvq tax taxes taxe',
 'calculator calculators calculateur calculateurs calculate calculer simulator',
 'video videos reels instagram',
 'question questions ask poser',
 'blog blogue article articles',
 'about propos student etudiant',
]

# Words ignored in a search query.
STOP = set('''a an and are at be by for from how i in is it my of on or the to what when where which who why with your you
au aux avec ce ces dans de des du en est et il je la le les leur ma mes mon ou par pour qu que qui quoi sa ses son sur un une vos votre comment'''.split())

# Extra search keywords for each page (both languages are searched in each language).
PAGE_KW = {
 'quebec-home-values.html': 'home values house prices assessment municipality town city neighbourhood borough region valeur maisons evaluation municipale quartier arrondissement region',
 'calculators.html': 'calculator mortgage rental calculateur hypothecaire locatif',
 'mortgage-calculator.html': 'mortgage payment welcome tax transfer duties closing costs notary down payment first-time buyer default insurance cmhc stress test gst qst new home hypotheque versement taxe de bienvenue droits de mutation frais de cloture notaire mise de fonds premier acheteur assurance pret test de resistance tps tvq maison neuve',
 'rental-calculator.html': 'rental property duplex triplex quadruplex plex investment cash flow cap rate rent tenant lease landlord tal immeuble locatif revenus flux de tresorerie taux de capitalisation loyer locataire bail proprietaire investissement',
 'articles.html': 'blog articles guides blogue',
 'videos.html': 'videos reels instagram',
 'about.html': 'about student who contact propos etudiant',
 'ask.html': 'ask question contact help poser question aide',
}
