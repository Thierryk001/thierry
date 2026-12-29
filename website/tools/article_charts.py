# Charts for the articles. Plain HTML and SVG in the site's blue ink colours, readable on a phone, no scripts.
# Figures: author's calculations, checked December 28, 2026 (Montreal 2027 welcome tax brackets, 4.44% fixed, 3.95% variable).
import html

E = lambda t: html.escape(str(t), quote=True)


def money(L, n):
    s = f'{round(n):,}'
    return s.replace(',', ' ') + ' $' if L == 'fr' else '$' + s


def T(L, en, fr):
    return fr if L == 'fr' else en


def figure(title, inner, note=''):
    return (f'<figure class="chart"><figcaption>{E(title)}</figcaption>{inner}'
            + (f'<p class="cnote">{E(note)}</p>' if note else '') + '</figure>')


def bar(parts, top):
    """parts: [(value, class)]"""
    return '<span class="bar" aria-hidden="true">' + ''.join(f'<i class="{c}" style="width:{v / top * 100:.2f}%"></i>' for v, c in parts if v > 0) + '</span>'


def key(items):
    return '<p class="ckey">' + ''.join(f'<span><i class="{c}"></i>{E(t)}</span>' for c, t in items) + '</p>'


def refund(L):
    rows = [(400000, 4065, 4065), (500000, 5565, 5141), (600000, 7304, 5576), (800000, 11304, 4700), (1000000, 15304, 0)]
    out = ''
    for p, d, r in rows:
        left = d - r
        val = T(L, f'you pay {money(L, left)}', f'vous payez {money(L, left)}')
        out += f'<li><b>{money(L, p)}</b><span>{val}</span>{bar([(left, "a"), (r, "b")], 15304)}</li>'
    return figure(T(L, 'Welcome tax in Montreal for a first-time buyer, 2027', 'Taxe de bienvenue à Montréal pour un premier acheteur, 2027'),
                  key([('a', T(L, 'What you pay', 'Ce que vous payez')), ('b', T(L, 'What Quebec refunds', 'Ce que le Québec rembourse'))]) + f'<ul class="bars">{out}</ul>',
                  T(L, 'By price of the home. The price is used as the taxable amount.', 'Selon le prix de la propriété. Le prix sert de base au calcul.'))


def closing(L):
    rows = [(T(L, 'Welcome tax', 'Taxe de bienvenue'), 5565), (T(L, 'Notary (estimate)', 'Notaire (estimation)'), 2000),
            (T(L, 'Inspection (estimate)', 'Inspection (estimation)'), 700), (T(L, 'Appraisal and small fees (estimate)', 'Évaluation et petits frais (estimation)'), 500)]
    out = ''.join(f'<li><b>{E(n)}</b><span>{money(L, v)}</span>{bar([(v, "a")], 5565)}</li>' for n, v in rows)
    out += f'<li class="tot"><b>Total</b><span>{money(L, 8765)}</span></li>'
    return figure(T(L, 'A $500,000 home in Montreal, 2027, with 20% down', 'Propriété de 500 000 $ à Montréal, 2027, avec 20 % de mise de fonds'), f'<ul class="bars">{out}</ul>')


def stress(L):
    rows = [(80000, 399897, 330236), (100000, 518048, 427805), (150000, 813426, 671729), (200000, 1108804, 915654)]
    out = ''
    for inc, a, b in rows:
        out += (f'<li><b>{T(L, "Income of " + money(L, inc), "Revenu de " + money(L, inc))}</b>'
                f'<span class="two">{bar([(a, "b")], 1108804)}<em>{money(L, round(a, -3))}</em>{bar([(b, "a")], 1108804)}<em><strong>{money(L, round(b, -3))}</strong></em></span></li>')
    return figure(T(L, 'Largest possible loan, by household income', 'Prêt maximal selon le revenu du ménage'),
                  key([('b', T(L, 'Without the test', 'Sans le test')), ('a', T(L, 'With the test', 'Avec le test'))]) + f'<ul class="bars">{out}</ul>',
                  T(L, 'Rounded amounts. Rate of 4.44%, 25 years, no other debts.', 'Montants arrondis. Taux de 4,44 %, 25 ans, aucune autre dette.'))


def interest(L):
    rows = [(T(L, 'Fixed at 4.44%', 'Fixe à 4,44 %'), 82870, 'b'), (T(L, 'Variable, rates fall 1 point', 'Variable, baisse de 1 point'), 56095, 'a'),
            (T(L, 'Variable, no change', 'Variable, sans changement'), 74130, 'a'), (T(L, 'Variable, rates rise 1 point', 'Variable, hausse de 1 point'), 92396, 'a'),
            (T(L, 'Variable, rates rise 2 points', 'Variable, hausse de 2 points'), 108733, 'a')]
    out = ''.join(f'<li><b>{E(n)}</b><span>{money(L, v)}</span>{bar([(v, c)], 108733)}</li>' for n, v, c in rows)
    return figure(T(L, 'Interest paid over five years on $400,000', 'Intérêt payé en cinq ans sur 400 000 $'), f'<ul class="bars">{out}</ul>')


def scale(L):
    z = [('b', T(L, 'Under 8 months', 'Moins de 8 mois'), T(L, "Seller's market", 'Marché vendeur')),
         ('c', T(L, '8 to 10 months', 'De 8 à 10 mois'), T(L, 'Balanced market', 'Marché équilibré')),
         ('a', T(L, 'Over 10 months', 'Plus de 10 mois'), T(L, "Buyer's market", 'Marché acheteur'))]
    return figure(T(L, 'Months of inventory in Quebec', "Mois d'inventaire au Québec"),
                  '<ul class="zones">' + ''.join(f'<li><i class="{c}" aria-hidden="true"></i><b>{E(n)}</b><span>{E(m)}</span></li>' for c, m, n in z) + '</ul>')


def steps(L):
    s = T(L, [('Keep proof', 'Take photos and videos, and note the dates.'),
              ('Write to the seller', 'Do it soon. Six months is generally seen as reasonable.'),
              ('Let them see it', 'Give the seller a chance to come and look.'),
              ('Get an expert', 'Ask what caused it and if it was there before the sale.'),
              ('Send a formal demand letter', 'It is required before going to court.'),
              ('Settle or go to court', 'Within three years of finding the defect.')],
             [('Gardez des preuves', 'Prenez des photos et des vidéos, et notez les dates.'),
              ('Écrivez au vendeur', 'Faites-le rapidement. Un délai de six mois est généralement jugé raisonnable.'),
              ('Laissez-le voir le problème', 'Donnez au vendeur la chance de venir constater.'),
              ('Consultez un expert', "Demandez-lui quelle est la cause et si le problème existait avant la vente."),
              ('Envoyez une mise en demeure', "Elle est obligatoire avant d'aller devant le tribunal."),
              ('Entendez-vous ou allez devant le tribunal', 'Dans les trois ans suivant la découverte.')])
    return '<ol class="steps">' + ''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a, b in s) + '</ol>'


OWNER = [100000, 107800, 142066, 177871, 215288, 254397, 295283, 338032, 382737, 429495, 478409, 529587, 583142, 639195, 697870, 759302, 823629, 891000, 961569, 1035502, 1112969, 1194153, 1279247, 1368452, 1461981, 1560060, 1662925, 1770827, 1884029, 2002810, 2127463]
RENTER = [108765, 136979, 166398, 197082, 229090, 262487, 297341, 333721, 371703, 411365, 452791, 496067, 541286, 588544, 637944, 689593, 743605, 800099, 859203, 921048, 985775, 1053533, 1124477, 1198772, 1276593, 1358123, 1443555, 1533093, 1626955, 1725368, 1828572]


def networth(L):
    W, H, l, r, t, b = 360, 250, 6, 6, 34, 26
    top = 2200000
    X = lambda y: l + (W - l - r) * (y - 1) / 29
    Y = lambda v: t + (H - t - b) * (1 - v / top)
    path = lambda s: 'M' + ' L'.join(f'{X(i):.1f} {Y(s[i]):.1f}' for i in range(1, 31))
    grid = ''.join(f'<line x1="{l}" x2="{W - r}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" class="g"/>'
                   f'<text x="{l}" y="{Y(v) - 5:.1f}" class="m">{lab}</text>' for v, lab in
                   ((1000000, T(L, '$1 million', '1 million $')), (2000000, T(L, '$2 million', '2 millions $'))))
    xs = ''.join(f'<text x="{X(y):.1f}" y="{H - 7}" class="m" text-anchor="{a}">{T(L, "Year ", "Année ")}{y}</text>' for y, a in ((1, 'start'), (10, 'middle'), (20, 'middle'), (30, 'end')))
    lab = T(L, ('Owner: $2.13 million', 'Renter: $1.83 million'), ('Propriétaire : 2,13 millions $', 'Locataire : 1,83 million $'))
    alt = T(L, 'Line chart over 30 years. The renter is ahead for the first six years. The owner pulls ahead from year seven and finishes at about $2.13 million, against $1.83 million for the renter.',
            "Graphique sur 30 ans. Le locataire est en avance pendant les six premières années. Le propriétaire prend l'avance la septième année et termine à environ 2,13 millions de dollars, contre 1,83 million pour le locataire.")
    svg = (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{E(alt)}">{grid}<line x1="{l}" x2="{W - r}" y1="{Y(0):.1f}" y2="{Y(0):.1f}" class="ax"/>'
           f'<path d="{path(RENTER)}" class="lb"/><path d="{path(OWNER)}" class="la"/>'
           f'<circle cx="{X(30):.1f}" cy="{Y(OWNER[30]):.1f}" r="4.5" class="da"/><circle cx="{X(30):.1f}" cy="{Y(RENTER[30]):.1f}" r="4.5" class="db"/>'
           f'{xs}</svg>')
    return figure(T(L, 'What each person has, selling costs included', 'Ce que possède chaque personne, frais de vente compris'),
                  key([('a', lab[0]), ('b', lab[1])]) + svg,
                  T(L, 'Assumes home prices and rents rise 3% a year, investments earn 6% and the mortgage rate stays at 4.75%.',
                    'Hypothèses : prix et loyers en hausse de 3 % par année, placements à 6 %, taux hypothécaire de 4,75 % pendant 30 ans.'))


CHARTS = dict(refund=refund, closing=closing, stress=stress, interest=interest, scale=scale, steps=steps, networth=networth)
