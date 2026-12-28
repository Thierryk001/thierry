# The Blog page: articles sorted by topic. Each entry: short name and one line, in English and French.

GROUPS = [
 ('buying', ('Buying a home', 'Acheter une propriété'), ('Before you make an offer.', "Avant de faire une offre."), ['rentbuy', 'firstbuyer', 'closing']),
 ('mortgages', ('Mortgages', 'Hypothèque'), ('How much a bank lends, and at what rate.', 'Combien une banque prête, et à quel taux.'), ['stress', 'fixedvar']),
 ('protection', ('Documents and protection', 'Documents et protection'), ('What protects a buyer and a seller.', "Ce qui protège l'acheteur et le vendeur."), ['ds', 'certificate', 'defects', 'warranty']),
 ('market', ('Prices and the market', 'Prix et marché'), ('What a home is worth, and why.', 'Ce que vaut une propriété, et pourquoi.'), ['markets', 'assessment', 'values']),
 ('investing', ('Investing', 'Investir'), ('Building a rental portfolio.', 'Bâtir un parc locatif.'), ['brrrr']),
]

LIST = {
 'rentbuy': (('Rent or buy in Montreal', 'Who has more after 30 years, with the same budget.'), ('Louer ou acheter à Montréal', 'Qui a le plus après 30 ans, avec le même budget.')),
 'firstbuyer': (('First-time home buyer', 'The FHSA, your RRSP, tax credits and the welcome tax refund.'), ('Premier acheteur', "Le CELIAPP, le RAP, les crédits d'impôt et la taxe de bienvenue.")),
 'closing': (('Closing costs', 'What you pay on top of the price.'), ('Frais de clôture', "Ce que l'acheteur paie en plus du prix.")),
 'stress': (('The mortgage stress test', 'Why the bank lends less than you expect.'), ('Le test de résistance hypothécaire', 'Pourquoi la banque prête moins que prévu.')),
 'fixedvar': (('Fixed or variable rate', 'What each one costs if rates move.'), ('Taux fixe ou variable', 'Ce que coûte chacun si les taux bougent.')),
 'ds': (('Declarations by the seller', 'The form where the seller tells you what they know.'), ('Déclarations du vendeur', "Le formulaire où le vendeur dit ce qu'il sait.")),
 'certificate': (('Certificate of location', 'The document that shows the land, the building and any problems.'), ('Certificat de localisation', 'Le document qui montre le terrain, le bâtiment et les irrégularités.')),
 'defects': (('Hidden defects', 'What to do if you find a serious problem after the sale.'), ('Vices cachés', 'Quoi faire si vous découvrez un problème grave après la vente.')),
 'warranty': (('Sale without legal warranty', 'What the clause means, and what you give up.'), ('Vente sans garantie légale', 'Ce que la clause veut dire, et ce à quoi vous renoncez.')),
 'markets': (("Buyer's market or seller's market", 'The difference, and where Montreal stands.'), ('Marché acheteur ou vendeur', 'La différence, et où en est Montréal.')),
 'assessment': (('Asking price and municipal assessment', 'Why the two numbers are so different.'), ('Prix demandé et évaluation municipale', 'Pourquoi les deux chiffres sont si différents.')),
 'values': (('Quebec home values, 2017 to 2024', 'How much they rose, and where.'), ('Valeur des maisons, 2017 à 2024', 'De combien elle a augmenté, et où.')),
 'brrrr': (('The BRRRR strategy', 'Buy, renovate, rent, refinance, repeat, and the risks.'), ('La stratégie BRRRR', 'Acheter, rénover, louer, refinancer, répéter, et les risques.')),
}

# Calculators an article can link to: page in English, page in French, words. A link only shows when the page exists.
CALC = {
 'welcome': ('quebec-real-estate/montreal-welcome-tax-calculator.html', 'immobilier-quebec/calcul-taxe-de-bienvenue-montreal.html', 'Welcome tax calculator', 'Calcul de la taxe de bienvenue'),
 'afford': ('quebec-real-estate/how-much-house-can-i-afford-quebec.html', 'immobilier-quebec/combien-puis-je-payer-pour-une-maison-quebec.html', 'What can I afford?', 'Combien puis-je payer?'),
 'downplan': ('quebec-real-estate/down-payment-calculator-quebec-fhsa.html', 'immobilier-quebec/calcul-mise-de-fonds-quebec-celiapp.html', 'Down payment plan', 'Plan de mise de fonds'),
 'renew': ('quebec-real-estate/mortgage-renewal-and-penalty-calculator.html', 'immobilier-quebec/renouvellement-hypotheque-calcul-penalite.html', 'Renewal and penalty', 'Renouvellement et pénalité'),
 'plexscore': ('quebec-real-estate/plex-calculator-quebec-duplex-triplex.html', 'immobilier-quebec/calcul-rentabilite-plex-quebec.html', 'Is this plex a good deal?', 'Ce plex est-il une bonne affaire?'),
 'mortgage': ('mortgage-calculator.html', 'mortgage-calculator.html', 'Mortgage payment calculator', 'Calculateur hypothécaire'),
 'rental': ('rental-calculator.html', 'rental-calculator.html', 'Rental property calculator', 'Calculateur locatif'),
}
OLD_CALC = {'assessment': ['welcome'], 'brrrr': ['plexscore', 'rental']}
