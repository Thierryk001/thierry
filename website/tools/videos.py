# The videos shown on the Videos page, in order. To add one, put its cover (9:16) in assets/videos/ and add a line here,
# then run the build. Each cover links to the Reel on Instagram; nothing from Instagram loads on the site, so no cookies.
HANDLE = 'thierryknafo'
PROFILE = 'https://www.instagram.com/' + HANDLE + '/'

# (Reel address, cover file or None for a text cover, English title, French title)
VIDEOS = [
 ('https://www.instagram.com/reel/Dggl39bAc0n/', None,
  'The 3 Montréal areas where home values grew the most', 'Les 3 secteurs de Montréal où la valeur a le plus augmenté'),
 ('https://www.instagram.com/reel/Dhf5vi3qHPQ/', 'new-home-inspection.webp',
  'New home? Inspect it before you accept it', 'Maison neuve : l\'inspection avant la réception'),
 ('https://www.instagram.com/reel/Dhf5c9jqXZk/', 'five-percent-down.webp',
  'Why 5% down is not enough on a $600,000 home', 'Pourquoi 5 % de mise de fonds ne suffit pas à 600 000 $'),
 ('https://www.instagram.com/reel/DhdUkS4Khd4/', 'rental-deposit.webp',
  'Can a landlord ask for a deposit?', 'Un propriétaire peut-il exiger un dépôt?'),
 ('https://www.instagram.com/reel/DhazflJqxhc/', 'real-cost-of-buying.webp',
  'The full cost of buying a $500,000 home', 'Le coût complet d\'une maison de 500 000 $'),
 ('https://www.instagram.com/reel/DhazKCsqTJ2/', 'rent-increase-letter.webp',
  'Rent increase letter: your 3 choices', 'Avis d\'augmentation de loyer : vos 3 choix'),
 ('https://www.instagram.com/reel/Dhay3q6K6Wx/', 'divided-or-undivided.webp',
  'Divided or undivided condo?', 'Copropriété divise ou indivise?'),
 ('https://www.instagram.com/reel/DhS6-OpqIbE/', 'rent-or-buy.webp',
  'Is rent wasted money?', 'Louer, est-ce de l\'argent perdu?'),
 ('https://www.instagram.com/reel/DhR116mKo0f/', 'where-to-live.webp',
  'Where to live in Montréal', 'Où habiter à Montréal'),
 ('https://www.instagram.com/reel/DhdU4HxqYML/', 'unclaimed-deposit.webp',
  'Who gets a $5,000 deposit nobody claims?', 'À qui va un dépôt de 5 000 $ non réclamé?'),
 ('https://www.instagram.com/reel/Dha3HoVKO9O/', '30m-building.webp',
  'How $30M can buy a $100M building', 'Comment acheter un immeuble de 100 M$ avec 30 M$'),
]


def grid(L, typo):
    """The covers, as plain links, plus a last tile that goes to the profile."""
    fr = L == 'fr'
    up = '../' if fr else ''
    out = []
    for i, (link, cover, en, f) in enumerate(VIDEOS):
        t = typo(f) if fr else en
        if cover:
            pic = f'<img src="{up}assets/videos/{cover}" alt="" width="540" height="960"{"" if i < 4 else " loading=" + chr(34) + "lazy" + chr(34)}>'
        else:
            pic = ('<span class="vtext" aria-hidden="true"><b>' + ('+96' + (' %' if fr else '%')) + '</b><i>Kirkland</i><small>2015 ' + ('à' if fr else 'to') + ' 2024</small></span>')
        out.append(f'<a class="vid" href="{link}" rel="noopener"><span class="vpic">{pic}</span><span class="vt">{t}</span></a>')
    more = 'Plus de vidéos sur Instagram' if fr else 'More videos on Instagram'
    out.append(f'<a class="vid" href="{PROFILE}" rel="me noopener"><span class="vpic"><span class="vtext vmore" aria-hidden="true"><i>@{HANDLE}</i></span></span><span class="vt">{more}</span></a>')
    return '\n' + '\n'.join(out) + '\n'
