# Builds the bilingual site from the English pages and the article data.
#   python3 tools/build.py
# It writes: articles/*.html, fr/*.html, fr/articles/*.html, assets/search-index.js, sitemap.xml, robots.txt,
# and the search-engine tags (title, description, canonical, hreflang, structured data) in every page.
# English pages are edited in place between <!--seo--> and <!--/seo-->; everything else in them is left alone.

import html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import articles_en, articles_fr, fr_pages, seo_build, seo_content, legal_content, calc_build

# The live address of the site, without a trailing slash. Change this one line once the domain is known.
BASE = 'https://thierryknafo.com'
PUBLISHED = '2026-12-11'
UPDATED = '2026-12-28'   # last change to the pages, for the sitemap
AUTHOR = 'Thierry Knafo'

PAGES = ['index.html', 'quebec-home-values.html', 'mortgage-calculator.html',
         'rental-calculator.html', 'articles.html', 'about.html', 'ask.html']

GONE = ['videos.html']   # taken off the site Dec 28, 2026 at his request; no video goes back unless he picks it (old page is in git history, commit 7992207)

SEO = {
 'index.html': (
  ('Thierry Knafo, Montreal Real Estate Student | Quebec Home Values',
   'Home values for every Quebec municipality and every Montreal borough from 2017 to 2024, with articles and calculators, presented by Thierry Knafo, a residential real estate student in Montreal.'),
  ('Thierry Knafo, étudiant en immobilier à Montréal | Valeur des maisons au Québec',
   "La valeur des maisons de chaque municipalité du Québec et de chaque arrondissement de Montréal de 2017 à 2024, avec des articles et des calculateurs, présentée par Thierry Knafo, étudiant en courtage immobilier résidentiel à Montréal.")),
 'quebec-home-values.html': (
  ('Home Values in Montreal and Every Quebec Municipality, 2017 to 2024 | Thierry Knafo',
   "Average single-family house values in every Quebec municipality from 2017 to 2024, with a table of Montreal's boroughs, based on the province's uniformized assessment-roll data. Search a city or town."),
  ('Valeur des maisons à Montréal et dans chaque municipalité du Québec, 2017 à 2024 | Thierry Knafo',
   "Valeur moyenne des maisons unifamiliales dans chaque municipalité du Québec de 2017 à 2024, avec un tableau des arrondissements de Montréal, selon les données uniformisées des rôles d'évaluation de la province. Recherchez une ville ou une municipalité.")),
 'mortgage-calculator.html': (
  ('Quebec Mortgage Calculator for Payments, Welcome Tax and Closing Costs',
   'Estimate a monthly mortgage payment in Montreal or anywhere in Quebec, the funds required at closing, the transfer duties (welcome tax), GST and QST on a new home, and the total cost of the loan.'),
  ('Calculateur hypothécaire au Québec pour les versements, les droits de mutation et les frais de clôture',
   "Estimez le versement hypothécaire mensuel à Montréal ou ailleurs au Québec, les fonds requis à la signature, les droits de mutation (taxe de bienvenue), la TPS et la TVQ sur une maison neuve, ainsi que le coût total du prêt.")),
 'rental-calculator.html': (
  ('Quebec Rental Property Calculator for Monthly Cash Flow | Thierry Knafo',
   'Estimate the monthly cash flow of a rental property in Quebec after vacancies, expenses and the mortgage, the funds required to purchase it, and the key ratios.'),
  ('Calculateur de flux de trésorerie mensuel pour immeuble locatif au Québec | Thierry Knafo',
   "Estimez le flux de trésorerie mensuel d'un immeuble locatif au Québec après l'inoccupation, les dépenses et l'hypothèque, les fonds requis pour l'acquérir et les principaux ratios.")),
 'articles.html': (
  ('Quebec Real Estate Articles: Buying, Mortgages, Prices | Thierry Knafo',
   'Clear articles on Quebec real estate, sorted by topic: buying a home, mortgages, documents and protection, prices and the market, and investing.'),
  ('Articles sur l\'immobilier au Québec : achat, hypothèque, prix | Thierry Knafo',
   "Des articles clairs sur l'immobilier au Québec, classés par sujet : acheter une propriété, hypothèque, documents et protection, prix et marché, et investir.")),
 'about.html': (
  ('About Thierry Knafo, Residential Real Estate Student',
   'Thierry Knafo is a residential real estate student in Montreal who shares clear, free information on property values, municipal assessments and how real estate works, and answers every question personally.'),
  ('À propos de Thierry Knafo, étudiant en courtage immobilier résidentiel',
   "Thierry Knafo est étudiant en courtage immobilier résidentiel à Montréal. Il partage gratuitement une information claire sur la valeur des propriétés, les évaluations municipales et le fonctionnement de l'immobilier, et répond personnellement à chaque question.")),
 'ask.html': (
  ('Ask a Real Estate Question | Thierry Knafo',
   'Submit a question about buying, selling or the value of a property in Montreal or anywhere in Quebec. Each question receives a personal answer in clear language.'),
  ('Poser une question sur l\'immobilier | Thierry Knafo',
   "Soumettez une question sur l'achat, la vente ou la valeur d'une propriété à Montréal ou ailleurs au Québec. Chaque question reçoit une réponse personnelle, en termes clairs.")),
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
           f'<meta property="og:type" content="{"article" if any(b.get("@type") == "Article" for b in ld or []) else "website"}">',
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

import articles_more_en, articles_more_fr, article_charts, article_groups   # the articles added December 28, 2026, their charts, and the topics

DATA = {'en': {**articles_en.A, **articles_more_en.A}, 'fr': {**articles_fr.A, **articles_more_fr.A}}
NEW = list(articles_more_en.A)                # written December 28, 2026; the others are from December 11
NEW_LIVE = None   # BEFORE PUBLISHING: the real day the seven new articles go live, as 'YYYY-MM-DD'. Until then no publish date is written.
EDITED = {k: '2026-12-28' for k in article_groups.LIST}   # real last change to each article's text, Toronto time; move one only when its text changes
MONTHS = ('January February March April May June July August September October November December'.split(),
          'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split())


def day_text(iso, fi):
    y, m, d = (int(x) for x in iso.split('-'))
    return f'{"1er" if d == 1 else d} {MONTHS[1][m - 1]} {y}' if fi else f'{MONTHS[0][m - 1]} {d}, {y}'

GROUPS = article_groups.GROUPS                # topics of the Blog page, in order
ORDER = [k for g in GROUPS for k in g[3]]
GROUP_OF = {k: g for g in GROUPS for k in g[3]}
assert sorted(ORDER) == sorted(DATA['en']) and len(set(ORDER)) == len(ORDER), 'every article belongs to one topic'
for k in ORDER:
    for L in 'en', 'fr':
        assert k in DATA[L], (L, k)


def strip_tags(t):
    return re.sub(r'<[^>]+>', '', t)


def fr_marks(t):
    """French spacing for numbers, guillemets and colons, in the text only: never inside a tag, where it would break a drawing."""
    return re.sub(r'>[^<]+', lambda m: fr_typo(m.group(0)).replace('« ', '«' + NBSP).replace(' »', NBSP + '»').replace(' : ', NBSP + ': '), t)


def article_body(L, k):
    """The article text with its links, charts and heading ids, before it is laid out."""
    a = DATA[L][k]
    faq = a.get('faq') or []
    body = a['body']
    assert ('{FAQ}' in body) == bool(faq), (L, k, 'questions and FAQ token do not match')
    body = body.replace('{FAQ}', f'<h2>{UI[L]["faq"]}</h2>\n' + '\n'.join(f'<h3>{q}</h3>\n<p>{ans}</p>' for q, ans in faq))
    body = re.sub(r'\{link:(\w+)\}', lambda m: DATA[L][m.group(1)]['slug'] + '.html', body)
    body = re.sub(r'\{page:([\w-]+)\}', lambda m: '../' + m.group(1) + '.html', body)
    body = re.sub(r'\{chart:(\w+)\}', lambda m: article_charts.CHARTS[m.group(1)](L), body)
    return seo_build.add_heading_ids(body)


def closed(head, inner, cls=''):
    return f'<details{cls}><summary>{head}</summary><div class="in">\n{inner.strip()}\n</div></details>'


def lay_out(L, k):
    """One layout for every article: the answer, the key points, the main sections, then the details in sections that open.
    Nothing is removed: closed sections stay in the page for search engines and for "find in page"."""
    a, body = DATA[L][k], article_body(L, k)
    T = lambda en, fr: fr if L == 'fr' else en
    body, _, tail = body.partition('<hr>')
    disc, src = re.match(r'\s*(<p class="disc">.*?</p>)?\s*(.*)', tail, flags=re.S).groups()
    keys = re.search(r'<div class="keys">.*?</div>', body, flags=re.S)
    if keys:
        body = body.replace(keys.group(0), '')
    parts = re.split(r'(?=<h2[\s>])', body)
    lead, parts = parts[0].strip(), parts[1:]
    lead = f'<p class="short">{a["short"]}</p>' if a.get('short') else re.sub(r'^<p( class="lead")?>', '<p class="short">', lead)
    top, more, faq = [], [], ''
    for n, part in enumerate(parts):
        head, inner = re.match(r'(<h2.*?</h2>)(.*)', part, flags=re.S).groups()
        if strip_tags(head) == UI[L]['faq']:
            qs = re.findall(r'(<h3.*?</h3>)(.*?)(?=<h3|$)', inner, flags=re.S)
            faq = f'<section class="faq">\n{head}\n' + '\n'.join(closed(q, x) for q, x in qs) + '\n</section>'
        elif 'data-more' in head or (k not in NEW and n > 0):      # older articles keep their first section open
            more.append(closed(head.replace(' data-more', ''), inner))
        else:
            top.append(part.strip())
    out = [lead]
    if keys:
        out.append(keys.group(0))
    out += top
    links = []
    for c in a.get('calc') or article_groups.OLD_CALC.get(k, []):
        en, fr, n_en, n_fr = article_groups.CALC[c]
        page = fr if L == 'fr' else en
        if os.path.exists(os.path.join(ROOT, 'fr/' * (L == 'fr') + page)):
            links.append(f'<a href="../{page}">{T(n_en, n_fr)}</a>')
    if links:
        out.append(f'<div class="try"><p>{T("Try it with your own numbers", "Essayez avec vos propres chiffres")}</p>{"".join(links)}</div>')
    if more:
        out.append(f'<section class="more"><p class="eyebrow">{T("More detail", "Plus de détails")}</p>\n' + '\n'.join(more) + '\n</section>')
    out.append(faq)
    if disc:
        out.append(disc)
    m = re.match(r'(<h2.*?</h2>)(.*)', src.strip(), flags=re.S)
    if m:
        out.append(closed(*m.groups(), cls=' class="srcs"'))
    return '\n'.join(x for x in out if x)


OPEN_JS = ('<script>(function(){function o(){var e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));'
           'for(var d=e&&e.closest("details");d;d=d.parentElement.closest("details"))d.open=true;if(e)e.scrollIntoView()}'
           'addEventListener("hashchange",o);if(location.hash)addEventListener("load",o);'
           'addEventListener("beforeprint",function(){document.querySelectorAll("details").forEach(function(d){d.open=true})})})()</script>')


def render_article(L, k):
    a = DATA[L][k]
    ui = UI[L]
    fi = 1 if L == 'fr' else 0
    up = '../../' if L == 'fr' else '../'   # from the article to the site root
    faq = a.get('faq') or []
    body = lay_out(L, k)
    group = GROUP_OF[k]
    live = NEW_LIVE if k in NEW else PUBLISHED
    day = day_text(EDITED[k], fi)
    checked = (('By Thierry Knafo, residential real estate student', 'Par Thierry Knafo, étudiant en courtage immobilier résidentiel')[fi] + '<br>'
               + (f'Last updated {day}, and checked against the sources below', f'Mis à jour le {day} et vérifié à partir des sources ci-dessous')[fi])
    rel = ''.join(f'<li><a href="{DATA[L][r]["slug"]}.html">{html.escape(article_groups.LIST[r][fi][0])}<small>{html.escape(article_groups.LIST[r][fi][1])}</small></a></li>' for r in a['related'])
    path = ('fr/' if L == 'fr' else '') + 'articles/' + a['slug'] + '.html'
    en_path = 'articles/' + DATA['en'][k]['slug'] + '.html'
    fr_path = 'articles/' + DATA['fr'][k]['slug'] + '.html'
    me = url(L, en_path if L == 'en' else fr_path)
    ld = [{
        '@context': 'https://schema.org', '@type': 'Article',
        'headline': strip_tags(a['title'])[:110], 'description': a['desc'],
        'inLanguage': ui['lang'], **({'datePublished': live} if live else {}), 'dateModified': EDITED[k], 'articleSection': group[1][fi],
        'author': {'@type': 'Person', 'name': AUTHOR, 'url': url(L, 'about.html'),
                   'jobTitle': 'Étudiant en courtage immobilier résidentiel' if L == 'fr' else 'Residential real estate student'},
        'mainEntityOfPage': {'@type': 'WebPage', '@id': me},
        'keywords': ', '.join(a['tags']),
    }]
    if faq:
        ld.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': ui['lang'],
                   'mainEntity': [{'@type': 'Question', 'name': strip_tags(q),
                                   'acceptedAnswer': {'@type': 'Answer', 'text': strip_tags(ans)}} for q, ans in faq]})
    home_l, blog_l = ('Accueil', 'Blogue') if L == 'fr' else ('Home', 'Blog')
    tt, short_name = strip_tags(a['title']), article_groups.LIST[k][fi][0]
    ld.append(seo_build.crumbs_ld([(home_l, url(L, 'index.html')), (blog_l, url(L, 'articles.html')), (tt, me)]))
    crumbs = seo_build.crumbs_html(L, [(home_l, '../index.html'), (blog_l, '../articles.html'), (short_name, None)])
    title, desc, h1 = a['seo'], a['desc'], a['title']
    if L == 'fr':
        body, rel, title, desc, h1 = fr_marks(body), fr_typo(rel), fr_typo(title), fr_typo(desc), fr_typo(h1).replace(' : ', NBSP + ': ')
    page = f'''<!doctype html>
<html lang="{'fr-CA' if L == 'fr' else 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preload" href="{up}assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}assets/site.css">
<link rel="stylesheet" href="{up}assets/chrome.css">
<link rel="stylesheet" href="{up}assets/article.css">
</head>
<body data-ink="facade">
<main class="page" id="main">
{crumbs}
<article class="prose art">
<div class="eyebrow">{html.escape(group[1][fi])}</div>
<h1>{h1}</h1>
<p class="checked">{checked}</p>
{body}
</article>
<aside class="related" aria-labelledby="rel-h">
<h2 id="rel-h">{ui['related']}</h2>
<ul>{rel}</ul>
</aside>
{seo_build.author_box(L, '../')}
<div style="margin-top:64px;padding-top:40px;border-top:1px solid var(--line)" data-signup="article"></div>
</main>
<script src="{up}assets/site.js"></script>
{OPEN_JS}
</body>
</html>
'''
    page = inject(page, head_block(L, en_path, fr_path, title, desc, ld, path))
    leftover = re.findall(r'\{(?:link|page|chart|FAQ)[^}]*\}|data-more', page)
    assert not leftover, (L, k, leftover)
    assert h1_count(page) == 1, (L, k)
    write(path, page)
    return path


def blog_topics(L):
    """The Blog page list: a line of topics, then each topic with its articles."""
    fi = 1 if L == 'fr' else 0
    E = html.escape
    out = '<ul class="topics">' + ''.join(f'<li><a href="#{g[0]}">{E(g[1][fi])}</a></li>' for g in GROUPS) + '</ul>\n'
    for gid, name, line, keys in GROUPS:
        li = ''
        for k in keys:
            a, (n, d) = DATA[L][k], article_groups.LIST[k][fi]
            words = seo_build.norm(' '.join([strip_tags(a['title']), n, d, a['summary'], *a['tags']]))
            li += f'<li data-k="{E(words)}"><a href="articles/{a["slug"]}.html"><b>{E(n)}</b>{E(fr_typo(d) if fi else d)}</a></li>\n'
        out += f'<section class="topic" id="{gid}"><div><h2>{E(name[fi])}</h2><p>{E(line[fi])}</p></div>\n<ul>{li}</ul></section>\n'
    return out


# ---------- French site pages ----------

def to_fr(name, s):
    pairs = fr_pages.COMMON + fr_pages.P[name]
    for en, fr in pairs:
        if en not in s:
            raise SystemExit(f'{name}: English text not found, French page not built:\n  {en[:160]}')
        s = s.replace(en, fr)
    s = s.replace(', assets/ink/', ', ../assets/ink/')   # every picture size, not only the first in the list
    s = s.replace('"assets/', '"../assets/').replace("'assets/'", "'../assets/'")
    s = re.sub(r'\n?<meta name="claude:search"[^>]*>', '', s)
    # article links from the home page search go to the French slug
    for k in ORDER:
        s = s.replace('articles/' + DATA['en'][k]['slug'] + '.html', 'articles/' + DATA['fr'][k]['slug'] + '.html')
    return s


# ---------- search-engine blocks for the site pages ----------

LABEL = {  # breadcrumb label of each page
 'quebec-home-values.html': ('Your neighbourhood', 'Votre quartier'), 'calculators.html': ('Calculators', 'Calculateurs'),
 'mortgage-calculator.html': ('Mortgage payment calculator', 'Calculateur hypothécaire'), 'rental-calculator.html': ('Rental property calculator', 'Calculateur locatif'),
 'articles.html': ('Blog', 'Blogue'), 'about.html': ('About me', 'À propos'), 'ask.html': ('Ask me', 'Questions'),
}
PAGE_ARTICLES = {'quebec-home-values.html': ['assessment', 'values'], 'mortgage-calculator.html': ['assessment', 'certificate', 'warranty'],
                 'rental-calculator.html': ['brrrr', 'values']}


def art_links(L, root, keys):
    t = fr_typo if L == 'fr' else (lambda x: x)
    return [(t(strip_tags(DATA[L][k]['title'])), root + 'articles/' + DATA[L][k]['slug'] + '.html', t(DATA[L][k]['summary'])) for k in keys]


def fill(s, name, content):
    a, b = f'<!--{name}-->', f'<!--/{name}-->'
    if a not in s:
        return s
    i, j = s.index(a) + len(a), s.index(b)
    return s[:i] + content + s[j:]


def page_extras(L, name, regs, reg_slug):
    """Breadcrumbs, FAQ, links and structured data for one site page. Returns (crumbs html, more html, ld list)."""
    fi = 1 if L == 'fr' else 0
    typo = fr_typo if L == 'fr' else (lambda x: x)
    home_l = ('Home', 'Accueil')[fi]
    ld, crumbs, more = [], '', ''
    if name == 'index.html':
        ld.append({'@context': 'https://schema.org', '@type': 'WebSite', 'name': AUTHOR, 'url': url(L, 'index.html'),
                   'inLanguage': UI[L]['lang'],
                   'potentialAction': {'@type': 'SearchAction', 'target': url(L, 'articles.html') + '?q={search_term_string}',
                                       'query-input': 'required name=search_term_string'}})
        ld.append(seo_build.person_ld(L, url))
        return crumbs, more, ld
    lab = LABEL[name][fi]
    crumbs = seo_build.crumbs_html(L, [(home_l, 'index.html'), (lab, None)])
    ld.append(seo_build.crumbs_ld([(home_l, url(L, 'index.html')), (lab, url(L, name))]))
    faq = [(typo(q), typo(a)) for q, a in (seo_content.PAGE_FAQ.get(name, {}).get(L) or [])]
    if name == 'quebec-home-values.html':
        more += seo_build.regions_block(L, regs, reg_slug)
        ld.append({'@context': 'https://schema.org', '@type': 'Dataset',
                   'name': ('Quebec single-family house values by municipality, 2017 to 2024', 'Valeur des maisons unifamiliales par municipalité au Québec, 2017 à 2024')[fi],
                   'description': ('Average uniformized assessed value of single-family houses in every Quebec municipality from 2017 to 2024, with Montréal boroughs.',
                                   'Valeur moyenne uniformisée des maisons unifamiliales dans chaque municipalité du Québec de 2017 à 2024, avec les arrondissements de Montréal.')[fi],
                   'url': url(L, name), 'temporalCoverage': '2017/2024', 'spatialCoverage': {'@type': 'Place', 'name': 'Québec, Canada'},
                   'isBasedOn': ['https://www.donneesquebec.ca/recherche/dataset/roles-d-evaluation-fonciere-du-quebec', 'https://www.donneesquebec.ca/recherche/dataset/richesse-fonciere-uniformisee'],
                   'creator': {'@type': 'Person', 'name': AUTHOR}})
    if name in ('mortgage-calculator.html', 'rental-calculator.html'):
        ld.append({'@context': 'https://schema.org', '@type': 'WebApplication', 'name': lab + (' calculator' if L == 'en' else ''),
                   'url': url(L, name), 'applicationCategory': 'FinanceApplication', 'operatingSystem': 'Any', 'inLanguage': UI[L]['lang'],
                   'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'CAD'}})
    if name == 'about.html':
        ld.append({'@context': 'https://schema.org', '@type': 'ProfilePage', 'url': url(L, name), 'mainEntity': seo_build.person_ld(L, url)})
    if faq:
        more += (seo_build.fold_faq if name in ('mortgage-calculator.html', 'rental-calculator.html') else lambda l, f: seo_build.faq_html(l, f, lambda x: x))(L, faq)
        ld.append(seo_build.faq_ld(L, faq, lambda x: x))
    if name in PAGE_ARTICLES:
        more += seo_build.related_html(L, art_links(L, '', PAGE_ARTICLES[name]))
    if name == 'articles.html':
        ld.append({'@context': 'https://schema.org', '@type': 'ItemList', 'name': lab, 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': strip_tags(DATA[L][k]['title']), 'url': url(L, 'articles/' + DATA[L][k]['slug'] + '.html')} for i, k in enumerate(ORDER)]})
    if name == 'quebec-home-values.html':
        # each part is a closed section under its own heading, so the page opens on the search alone
        rel = re.search(r'<aside class="related".*?</aside>', more, flags=re.S)
        if rel:
            more = more.replace(rel.group(0), '')
        more = re.sub(r'<section class="([^"]*)">\n?<h2>(.*?)</h2>', r'<details class="fold \1"><summary><h2>\2</h2></summary>', more)
        more = more.replace('</section>', '</details>') + '\n</div>' + (rel.group(0) if rel else '')   # closes .folds; related stays open
    elif name not in ('ask.html',):
        more += seo_build.cta_html(L, '')
    return crumbs, more, ld


def page_shell(L, here, title, desc, ld, body, en_path, fr_path):
    up = '../' * here.count('/')
    page = f'''<!doctype html>
<html lang="{'fr-CA' if L == 'fr' else 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preload" href="{up}assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}assets/site.css">
<link rel="stylesheet" href="{up}assets/chrome.css">
{seo_build.LOC_CSS}
</head>
<body>
<main class="page{' wide' if 'class="loc"' in body else ''}" id="main">
{body}
</main>
<script src="{up}assets/site.js"></script>
</body>
</html>
'''
    page = inject(page, head_block(L, en_path, fr_path, title, desc, ld, here))
    assert h1_count(page) == 1, here
    return page


def main():
    built = []
    for L in 'en', 'fr':
        for k in ORDER:
            built.append(render_article(L, k))

    # location pages: every region and the larger municipalities
    D = json.loads(read('quebec-home-values-data.json'))
    MTL = json.loads(re.search(r'const MTL=(\[.*?\]);', read('quebec-home-values.html')).group(1))
    loc_built, loc_pairs, regs, reg_slug, slugs, trows = seo_build.build_locations(D, MTL, dict(
        url=url, write=write, head_block=head_block, fr_typo=fr_typo, page_shell=page_shell, art_links=art_links))
    built += loc_built

    # privacy policy (Quebec Law 25); the contact address and providers come from the settings in assets/site.js
    fill_js = ('<script>addEventListener("DOMContentLoaded",()=>{const S=window.SITE||{},e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;"}[c]));'
               'if(S.contactEmail)document.querySelectorAll("[data-contact]").forEach(x=>x.innerHTML=`<a href="mailto:${e(S.contactEmail)}">${e(S.contactEmail)}</a>`);'
               '{const P=(document.documentElement.lang||"").startsWith("fr")&&S.dataProvidersFr||S.dataProviders;if(P)document.querySelectorAll("[data-providers]").forEach(x=>x.textContent=P)}})</script>')
    for L in 'en', 'fr':
        P = legal_content.PRIVACY[L]
        date = '29 décembre 2026' if L == 'fr' else 'December 29, 2026'   # last change to the policy itself
        assert PUBLISHED == '2026-12-11', 'update the date written in the privacy policy'
        home_l, lab = ('Accueil', 'Confidentialité') if L == 'fr' else ('Home', 'Privacy')
        here = ('fr/' if L == 'fr' else '') + 'privacy.html'
        body = (seo_build.crumbs_html(L, [(home_l, 'index.html'), (lab, None)]) + f'\n<article class="prose"><h1>{P["h1"]}</h1>\n'
                + P['body'].replace('{date}', date) + '</article>\n' + fill_js)
        ld = [seo_build.crumbs_ld([(home_l, url(L, 'index.html')), (lab, url(L, 'privacy.html'))])]
        write(here, page_shell(L, here, P['title'], P['desc'], ld, body, 'privacy.html', 'privacy.html'))
        built.append(here)
    loc_pairs.append(('privacy.html', 'privacy.html'))

    # the calculator pages: groups, All tools and one page per calculator
    k_built, k_pairs, k_search = calc_build.build(dict(url=url, write=write, page_shell=page_shell, fr_typo=fr_typo))
    built += k_built
    loc_pairs += [('calculators.html', 'calculators.html')] + k_pairs
    page_html = {}

    for name in PAGES:
        src = strip_seo(read(name))
        (t_en, d_en), (t_fr, d_fr) = SEO[name]
        fr_src = to_fr(name, src)
        c_en, m_en, ld_en = page_extras('en', name, regs, reg_slug)
        c_fr, m_fr, ld_fr = page_extras('fr', name, regs, reg_slug)
        src, fr_src = fill(fill(src, 'crumbs', c_en), 'more', m_en), fill(fill(fr_src, 'crumbs', c_fr), 'more', m_fr)
        src, fr_src = fill(src, 'topics', blog_topics('en')), fill(fr_src, 'topics', blog_topics('fr'))
        en = inject(src, head_block('en', name, name, t_en, d_en, ld_en, name))
        fr = inject(fr_src, head_block('fr', name, name, t_fr, d_fr, ld_fr, 'fr/' + name))
        page_html[name] = {'en': en, 'fr': fr}
        for nm, pg in (('en', en), ('fr', fr)):
            assert h1_count(pg) == 1, (nm, name, h1_count(pg))
        write(name, en)
        write('fr/' + name, fr)
        built += [name, 'fr/' + name]

    # pages taken off the site: their old address sends people to the home page
    for name in GONE:
        for p, lang in ((name, 'en'), ('fr/' + name, 'fr-CA')):
            write(p, f'<!DOCTYPE html>\n<html lang="{lang}"><head><meta charset="utf-8"><title>Thierry Knafo</title><meta name="robots" content="noindex">'
                     '<meta http-equiv="refresh" content="0; url=index.html"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
                     '<body><p><a href="index.html">Thierry Knafo</a></p></body></html>\n')

    # site search index used by the home page search
    idx = {}
    for L in 'en', 'fr':
        t = fr_typo if L == 'fr' else (lambda x: x)
        pages = []
        for name in PAGES:
            if name == 'index.html':
                continue
            (te, de), (tf, df) = SEO[name]
            h = page_html[name][L]
            h = re.sub(r'<head>.*?</head>', '', h, flags=re.S)
            # only the page's own content: not the breadcrumbs, related links, next steps or region list shared with other pages
            h = re.sub(r'<nav class="crumbs".*?</nav>|<aside class="related".*?</aside>|<section class="cta".*?</section>|<section class="band"><h2>(?:Browse by region|Parcourir par région).*?</section>', '', h, flags=re.S)
            pages.append((LABEL[name][1 if L == 'fr' else 0], name, ((tf + ' ' + df) if L == 'fr' else (te + ' ' + de)) + ' ' + seo_content.PAGE_KW.get(name, ''), h))
        pages += [(t(n), p, t(d), '<p>' + html.escape(t(x)) + '</p>') for n, p, d, x in k_search[L]]
        arts = []
        for k in ORDER:
            a = DATA[L][k]
            body = article_body(L, k).partition('<hr>')[0]
            arts.append((t(strip_tags(a['title'])), 'articles/' + a['slug'] + '.html', t(a['summary']), a['tags'], body))
        idx[L] = seo_build.search_index(L, pages, arts, regs, reg_slug, slugs, trows, MTL, t)
    write('assets/search-index.js', '/* Generated by tools/build.py: keywords of every page, article, region and borough, for the home page search. */\n'
          'window.SEARCH_INDEX_BY_LANG = ' + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ';\n')

    # sitemap with language alternates
    rows = []
    pairs = [(n, n) for n in PAGES] + [('articles/' + DATA['en'][k]['slug'] + '.html', 'articles/' + DATA['fr'][k]['slug'] + '.html') for k in ORDER] + loc_pairs
    for pe, pf in pairs:
        for L, p in (('en', pe), ('fr', pf)):
            rows.append(f'''  <url>
    <loc>{url(L, p)}</loc>
    <lastmod>{UPDATED}</lastmod>
    <xhtml:link rel="alternate" hreflang="en-CA" href="{url('en', pe)}"/>
    <xhtml:link rel="alternate" hreflang="fr-CA" href="{url('fr', pf)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{url('en', pe)}"/>
  </url>''')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(rows) + '\n</urlset>\n')
    write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: {BASE}/sitemap.xml\n')
    print(len(built), 'pages built;', len(rows), 'sitemap entries')
    if not NEW_LIVE:
        print('Before publishing: set NEW_LIVE to the real day the seven new articles go live')
    if 'example.com' in BASE:
        print('NOTE: BASE is still a placeholder; set the live domain in tools/build.py and run the build again.')


if __name__ == '__main__':
    main()
