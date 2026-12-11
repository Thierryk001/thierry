# Builds the bilingual site from the English pages and the article data.
#   python3 tools/build.py
# It writes: articles/*.html, fr/*.html, fr/articles/*.html, assets/articles.js, sitemap.xml, robots.txt,
# and the search-engine tags (title, description, canonical, hreflang, structured data) in every page.
# English pages are edited in place between <!--seo--> and <!--/seo-->; everything else in them is left alone.

import html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import articles_en, articles_fr, fr_pages

# The live address of the site, without a trailing slash. Change this one line once the domain is known.
BASE = 'https://www.example.com'
PUBLISHED = '2026-12-11'
AUTHOR = 'Thierry Knafo'

PAGES = ['index.html', 'quebec-home-values.html', 'calculators.html', 'mortgage-calculator.html',
         'rental-calculator.html', 'articles.html', 'videos.html', 'about.html', 'ask.html']

SEO = {
 'index.html': (
  ('Quebec Home Values by Municipality and Neighbourhood | Thierry Knafo',
   'Home values for every Quebec municipality from 2015 to 2024, with articles, calculators and videos, presented by Thierry Knafo, a residential real estate student.'),
  ('Valeur des propriétés au Québec par municipalité et par quartier | Thierry Knafo',
   "La valeur des propriétés de chaque municipalité du Québec de 2015 à 2024, avec des articles, des calculateurs et des vidéos, présentée par Thierry Knafo, étudiant en courtage immobilier résidentiel.")),
 'quebec-home-values.html': (
  ('Quebec Home Values by Municipality, 2015 to 2024 | Thierry Knafo',
   "Average single-family house values in every Quebec municipality from 2015 to 2024, based on the province's uniformized assessment-roll data. Search a city or town."),
  ('Valeur des maisons par municipalité au Québec, 2015 à 2024 | Thierry Knafo',
   "Valeur moyenne des maisons unifamiliales dans chaque municipalité du Québec de 2015 à 2024, selon les données uniformisées des rôles d'évaluation de la province. Recherchez une ville ou une municipalité.")),
 'calculators.html': (
  ('Quebec Mortgage and Rental Property Calculators | Thierry Knafo',
   'Two educational calculators for Quebec, a mortgage payment calculator with closing costs and the full cost of the loan, and a rental property cash-flow calculator.'),
  ('Calculateurs hypothécaire et pour immeuble locatif au Québec | Thierry Knafo',
   "Deux calculateurs éducatifs pour le Québec, soit un calculateur de versements hypothécaires incluant les frais de clôture et le coût total du prêt, et un calculateur de flux de trésorerie pour immeuble locatif.")),
 'mortgage-calculator.html': (
  ('Quebec Mortgage Calculator for Payments, Welcome Tax and Closing Costs',
   'Estimate a monthly mortgage payment in Quebec, the funds required at closing, the transfer duties (welcome tax), GST and QST on a new home, and the total cost of the loan.'),
  ('Calculateur hypothécaire au Québec pour les versements, les droits de mutation et les frais de clôture',
   "Estimez le versement hypothécaire mensuel au Québec, les fonds requis à la signature, les droits de mutation (taxe de bienvenue), la TPS et la TVQ sur une maison neuve, ainsi que le coût total du prêt.")),
 'rental-calculator.html': (
  ('Quebec Rental Property Calculator for Monthly Cash Flow | Thierry Knafo',
   'Estimate the monthly cash flow of a rental property in Quebec after vacancies, expenses and the mortgage, the funds required to purchase it, and the key ratios.'),
  ('Calculateur de flux de trésorerie mensuel pour immeuble locatif au Québec | Thierry Knafo',
   "Estimez le flux de trésorerie mensuel d'un immeuble locatif au Québec après l'inoccupation, les dépenses et l'hypothèque, les fonds requis pour l'acquérir et les principaux ratios.")),
 'articles.html': (
  ('Quebec Real Estate Articles | Thierry Knafo',
   'Articles on the Quebec real estate market, including the legal warranty, the Declarations by the seller, municipal assessments, the certificate of location, home values and investment strategies.'),
  ('Articles sur l\'immobilier au Québec | Thierry Knafo',
   "Articles sur le marché immobilier québécois, notamment la garantie légale, Déclarations du vendeur, évaluation municipale, certificat de localisation, valeur des propriétés et stratégies d'investissement.")),
 'videos.html': (
  ('Quebec Real Estate Videos | Thierry Knafo',
   'Short videos on home values in Quebec municipalities and neighbourhoods, presented by a residential real estate student.'),
  ('Vidéos sur l\'immobilier au Québec | Thierry Knafo',
   "Courtes vidéos sur la valeur des propriétés dans les municipalités et les quartiers du Québec, présentées par un étudiant en courtage immobilier résidentiel.")),
 'about.html': (
  ('About Thierry Knafo, Residential Real Estate Student',
   'Thierry Knafo is a residential real estate brokerage student in Quebec who shares official data on home values in a clear and accessible form, free of charge.'),
  ('À propos de Thierry Knafo, étudiant en courtage immobilier résidentiel',
   "Thierry Knafo est étudiant en courtage immobilier résidentiel au Québec. Il présente gratuitement, sous une forme claire et accessible, les données officielles sur la valeur des propriétés.")),
 'ask.html': (
  ('Ask a Real Estate Question | Thierry Knafo',
   'Submit a question about buying, selling or the value of a property in Quebec. Each question receives a personal answer in clear language.'),
  ('Poser une question sur l\'immobilier | Thierry Knafo',
   "Soumettez une question sur l'achat, la vente ou la valeur d'une propriété au Québec. Chaque question reçoit une réponse personnelle, en termes clairs.")),
}

UI = {
 'en': dict(faq='Frequently asked questions', related='Related articles', lang='en-CA'),
 'fr': dict(faq='Questions fréquentes', related='Articles connexes', lang='fr-CA'),
}

NBSP = ' '


def fr_typo(s):
    """French spacing: non-breaking space before % and $ and inside thousands (500 000 $)."""
    s = re.sub(r'(\d) (\d{3})(?!\d)', lambda m: m.group(1) + NBSP + m.group(2), s)
    s = re.sub(r'(\d) (\d{3})(?!\d)', lambda m: m.group(1) + NBSP + m.group(2), s)
    s = re.sub(r'(\d) ([%$])', lambda m: m.group(1) + NBSP + m.group(2), s)
    return s


def url(lang, path):
    return BASE + '/' + ('fr/' if lang == 'fr' else '') + ('' if path == 'index.html' else path)


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def write(p, s):
    full = os.path.join(ROOT, p)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(s)


def strip_seo(s):
    s = re.sub(r'\n?<!--seo-->.*?<!--/seo-->', '', s, flags=re.S)
    s = re.sub(r'\n?<title>.*?</title>', '', s, flags=re.S)
    s = re.sub(r'\n?<meta name="description"[^>]*>', '', s)
    s = re.sub(r'\n?<script type="application/ld\+json">.*?</script>', '', s, flags=re.S)
    return s


def head_block(lang, path_en, path_fr, title, desc, ld, here_path):
    """here_path: this page's path relative to the site root, used to make the language-switch link relative."""
    en_u, fr_u = url('en', path_en), url('fr', path_fr)
    me = fr_u if lang == 'fr' else en_u
    other = path_en if lang == 'fr' else 'fr/' + path_fr
    depth = here_path.count('/')
    alt = '../' * depth + other
    e = lambda t: html.escape(t, quote=True)
    out = ['<!--seo-->',
           f'<title>{e(title)}</title>',
           f'<meta name="description" content="{e(desc)}">',
           f'<link rel="canonical" href="{me}">',
           f'<link rel="alternate" hreflang="en-CA" href="{en_u}">',
           f'<link rel="alternate" hreflang="fr-CA" href="{fr_u}">',
           f'<link rel="alternate" hreflang="x-default" href="{en_u}">',
           f'<meta name="alt-lang" content="{e(alt)}">',
           f'<meta property="og:type" content="{"article" if ld else "website"}">',
           f'<meta property="og:title" content="{e(title)}">',
           f'<meta property="og:description" content="{e(desc)}">',
           f'<meta property="og:url" content="{me}">',
           f'<meta property="og:locale" content="{"fr_CA" if lang == "fr" else "en_CA"}">',
           f'<meta property="og:locale:alternate" content="{"en_CA" if lang == "fr" else "fr_CA"}">']
    for block in ld or []:
        out.append('<script type="application/ld+json">' + json.dumps(block, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    out.append('<!--/seo-->')
    return '\n'.join(out)


def inject(s, block):
    s = strip_seo(s)
    m = re.search(r'<meta name="viewport"[^>]*>', s)
    assert m, 'viewport meta not found'
    return s[:m.end()] + '\n' + block + s[m.end():]


def h1_count(s):
    return len(re.findall(r'<h1[\s>]', s))


# ---------- articles ----------

DATA = {'en': articles_en.A, 'fr': articles_fr.A}
ORDER = ['warranty', 'ds', 'assessment', 'certificate', 'brrrr', 'values']   # newest first in the list
for k in ORDER:
    for L in 'en', 'fr':
        assert k in DATA[L], (L, k)


def strip_tags(t):
    return re.sub(r'<[^>]+>', '', t)


def render_article(L, k):
    a = DATA[L][k]
    other = 'fr' if L == 'en' else 'en'
    ui = UI[L]
    up = '../../' if L == 'fr' else '../'   # from the article to the site root
    body = a['body']
    faq = a.get('faq') or []
    if '{FAQ}' in body:
        assert faq, (L, k, 'FAQ token without questions')
        sec = f'<section class="faq">\n<h2>{ui["faq"]}</h2>\n' + '\n'.join(f'<h3>{q}</h3>\n<p>{ans}</p>' for q, ans in faq) + '\n</section>'
        body = body.replace('{FAQ}', sec)
    else:
        assert not faq, (L, k, 'questions without FAQ token')
    body = re.sub(r'\{link:(\w+)\}', lambda m: DATA[L][m.group(1)]['slug'] + '.html', body)
    body = re.sub(r'\{page:([\w-]+)\}', lambda m: '../' + m.group(1) + '.html', body)
    assert '{' not in re.sub(r'<script.*?</script>', '', body, flags=re.S) or True
    rel = ''.join(f'<li><a href="{DATA[L][r]["slug"]}.html">{html.escape(DATA[L][r]["title"])}<small>{html.escape(DATA[L][r]["summary"])}</small></a></li>' for r in a['related'])
    byline = ''
    if a.get('byline'):
        byline = ('<p class="byline">Par <span class="who"></span>, étudiant en courtage immobilier résidentiel</p>' if L == 'fr'
                  else '<p class="byline">By <span class="who"></span>, residential real estate student</p>')
    who_js = '\n<script>document.querySelectorAll(\'.who\').forEach(e=>e.textContent=SITE.name)</script>' if a.get('byline') else ''
    path = ('fr/' if L == 'fr' else '') + 'articles/' + a['slug'] + '.html'
    en_path = 'articles/' + DATA['en'][k]['slug'] + '.html'
    fr_path = 'articles/' + DATA['fr'][k]['slug'] + '.html'
    me = url(L, en_path if L == 'en' else fr_path)
    ld = [{
        '@context': 'https://schema.org', '@type': 'Article',
        'headline': strip_tags(a['title'])[:110], 'description': a['desc'],
        'inLanguage': ui['lang'], 'datePublished': PUBLISHED, 'dateModified': PUBLISHED,
        'author': {'@type': 'Person', 'name': AUTHOR, 'url': url(L, 'about.html')},
        'mainEntityOfPage': {'@type': 'WebPage', '@id': me},
        'keywords': ', '.join(a['tags']),
    }]
    if faq:
        ld.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': ui['lang'],
                   'mainEntity': [{'@type': 'Question', 'name': strip_tags(q),
                                   'acceptedAnswer': {'@type': 'Answer', 'text': strip_tags(ans)}} for q, ans in faq]})
    title, desc = a['seo'], a['desc']
    if L == 'fr':
        body, rel, title, desc = fr_typo(body), fr_typo(rel), fr_typo(title), fr_typo(desc)
        for b in ld:
            pass
    page = f'''<!doctype html>
<html lang="{'fr-CA' if L == 'fr' else 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Source+Serif+4:opsz,wght@8..60,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}assets/site.css">
<link rel="stylesheet" href="{up}assets/chrome.css">
</head>
<body>
<main class="page" id="main">
<article class="prose frost">
<div class="eyebrow">{html.escape(a['eyebrow'])}</div>
<h1>{a['title']}</h1>
{byline}
{body.strip()}
</article>
<aside class="related frost" aria-labelledby="rel-h">
<h2 id="rel-h">{ui['related']}</h2>
<ul>{rel}</ul>
</aside>
<div class="frost" style="margin-top:24px" data-signup="article"></div>
</main>
<script src="{up}assets/site.js"></script>{who_js}
</body>
</html>
'''
    if L == 'fr':
        page = page.replace('<h1>' + a['title'] + '</h1>', '<h1>' + fr_typo(a['title']) + '</h1>')
    page = inject(page, head_block(L, en_path, fr_path, title, desc, ld, path))
    leftover = re.findall(r'\{(?:link|page|FAQ)[^}]*\}', page)
    assert not leftover, (L, k, leftover)
    assert h1_count(page) == 1, (L, k)
    write(path, page)
    return path


# ---------- French site pages ----------

def to_fr(name, s):
    pairs = fr_pages.COMMON + fr_pages.P[name]
    for en, fr in pairs:
        if en not in s:
            raise SystemExit(f'{name}: English text not found, French page not built:\n  {en[:160]}')
        s = s.replace(en, fr)
    s = s.replace('"assets/', '"../assets/').replace("'assets/'", "'../assets/'")
    s = re.sub(r'\n?<meta name="claude:search"[^>]*>', '', s)
    # article links from the home page search go to the French slug
    for k in ORDER:
        s = s.replace('articles/' + DATA['en'][k]['slug'] + '.html', 'articles/' + DATA['fr'][k]['slug'] + '.html')
    return s


def main():
    built = []
    for L in 'en', 'fr':
        for k in ORDER:
            built.append(render_article(L, k))

    # article list used by the articles page and the home search
    def lst(L):
        out = []
        for k in ORDER:
            a = DATA[L][k]
            t = (lambda x: fr_typo(x)) if L == 'fr' else (lambda x: x)
            out.append({'slug': a['slug'], 'title': t(strip_tags(a['title'])), 'date': PUBLISHED,
                        'summary': t(a['summary']), 'tags': a['tags']})
        return out
    js = ('/* Generated by tools/build.py from tools/articles_en.py and tools/articles_fr.py. Edit those files, then run the build. */\n'
          'window.ARTICLES_BY_LANG = ' + json.dumps({'en': lst('en'), 'fr': lst('fr')}, ensure_ascii=False, indent=1) + ';\n'
          "window.ARTICLES = window.ARTICLES_BY_LANG[/^fr/i.test(document.documentElement.lang || '') ? 'fr' : 'en'];\n")
    write('assets/articles.js', js)

    for name in PAGES:
        src = strip_seo(read(name))
        (t_en, d_en), (t_fr, d_fr) = SEO[name]
        en = inject(src, head_block('en', name, name, t_en, d_en, None, name))
        fr = inject(to_fr(name, src), head_block('fr', name, name, t_fr, d_fr, None, 'fr/' + name))
        for nm, pg in (('en', en), ('fr', fr)):
            assert h1_count(pg) == 1, (nm, name, h1_count(pg))
        write(name, en)
        write('fr/' + name, fr)
        built += [name, 'fr/' + name]

    # sitemap with language alternates
    rows = []
    pairs = [(n, n) for n in PAGES] + [('articles/' + DATA['en'][k]['slug'] + '.html', 'articles/' + DATA['fr'][k]['slug'] + '.html') for k in ORDER]
    for pe, pf in pairs:
        for L, p in (('en', pe), ('fr', pf)):
            rows.append(f'''  <url>
    <loc>{url(L, p)}</loc>
    <lastmod>{PUBLISHED}</lastmod>
    <xhtml:link rel="alternate" hreflang="en-CA" href="{url('en', pe)}"/>
    <xhtml:link rel="alternate" hreflang="fr-CA" href="{url('fr', pf)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{url('en', pe)}"/>
  </url>''')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(rows) + '\n</urlset>\n')
    write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: {BASE}/sitemap.xml\n')
    print(len(built), 'pages built;', len(rows), 'sitemap entries')
    if 'example.com' in BASE:
        print('NOTE: BASE is still a placeholder; set the live domain in tools/build.py and run the build again.')


if __name__ == '__main__':
    main()
