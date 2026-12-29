# Builds the calculator pages: the groups page (calculators.html), one page per group, the All tools page,
# and one page per calculator, in English and French. Called by build.py.
# Words: tools/calc_content.py. Rules and formulas: assets/calc/*.js (run once here in Node to write the example result into each page).
import html, json, os, re, subprocess
import seo_build
from calc_content import HUB, ALL, DIR, GROUPS, EXISTING, T
import calc_content2, calc_content3, calc_content4, calc_content5  # more pages, added to T

HERE = os.path.dirname(os.path.abspath(__file__))
E = lambda s: html.escape(s, quote=True)
CHECKED = {'en': 'December 28, 2026', 'fr': '28 décembre 2026'}
VER='7'   # raise it when the scripts or styles in assets/calc change, so browsers fetch the new ones

GKEY = {k: v for k, v in GROUPS}
GW = lambda g, L: dict(zip(('friendly', 'plain', 'slug', 'h1', 'title', 'desc', 'line'), GKEY[g][L]))


def tr(L, en, fr):
    return fr if L == 'fr' else en


# what a visitor needs first comes first in its section; anything not named here follows
FIRST = ['ready', 'afford', 'incomeneed', 'rentbuy', 'partners', 'downplan', 'welcome', 'cmhcins', 'newbuild', 'ftb', 'shelter', 'listing', 'offer', 'condocheck', 'divided',
         'rates', 'renew', 'quarter', 'nextrate', 'per100k', 'homevalue', 'netsheet', 'reno', 'buysell', 'holdsell', 'rent', 'leasedates', 'str', 'plexscore', 'househack', 'flip', 'mli', 'commercial', 'land',
         'gain', 'homeexempt', 'rentyear', 'repair', 'rentaltax', 'taxrate', 'split', 'corp', 'smith']
RANK = lambda i: FIRST.index(i) if i in FIRST else 99


def source(L, n, u):
    """Address and label of a source; French pages say when the page behind it is in English."""
    if L != 'fr':
        return u, n[0]
    u = u.replace('www150.statcan.gc.ca/t1/tbl1/en/', 'www150.statcan.gc.ca/t1/tbl1/fr/')
    english = re.search(r'/en/|/en$', u) and 'en anglais' not in n[1]
    return u, n[1] + (' (en anglais)' if english else '')


def items_of(g, L):
    """[(short name, address from the language root, one line)] for a group, existing pages first."""
    out = [(e[L][0], e['page'], e[L][1]) for e in EXISTING.values() if e['grp'] == g]
    out += [(t[L]['short'], DIR[L] + t[L]['slug'] + '.html', t[L]['line']) for _, t in sorted(T.items(), key=lambda x: RANK(x[0])) if t['grp'] == g]
    return out


def group_path(g, L):
    return DIR[L] + GW(g, L)['slug'] + '.html'


def cards(L, items, root):
    return '<ul class="kcards">' + ''.join(f'<li><a href="{root}{E(h)}"><b>{E(n)}</b><span>{E(l)}</span></a></li>' for n, h, l in items) + '</ul>'


# the Know your numbers page: the groups under four plain titles
SETS = [('Buying', 'Acheter', ('buying', 'cash', 'choosing', 'mortgage')), ('Selling and renting', 'Vendre et louer', ('selling', 'renting')),
        ('Investing and taxes', 'Investir et impôts', ('investing', 'taxes')), ('The market', 'Le marché', ('market',))]


def build(ctx):
    url, write, page_shell, fr_typo = ctx['url'], ctx['write'], ctx['page_shell'], ctx['fr_typo']
    built, pairs, search = [], [], {'en': [], 'fr': []}
    conf = {i: {'main': t['main'], 'js': t.get('js', [i + '.js'])} for i, t in T.items()}
    dump = json.loads(subprocess.run(['node', os.path.join(HERE, 'calc_dump.js')], input=json.dumps(conf), capture_output=True, text=True, check=True).stdout)
    order = [i for g, _ in GROUPS for i, t in T.items() if t['grp'] == g]
    assert len(order) == len(T), 'a calculator has no group'

    def css(root):
        return f'<link rel="stylesheet" href="{root}assets/calc/calc.css?v={VER}">'

    def out(L, path_en, path_fr, title, desc, ld, body, ink, wide=True):
        here = ('fr/' + path_fr) if L == 'fr' else path_en
        t = fr_typo if L == 'fr' else (lambda x: x)
        up = '../' * here.count('/')
        pg = page_shell(L, here, t(title), t(desc), ld, t(body), path_en, path_fr)
        pg = re.sub(r'<body[^>]*>', f'<body data-ink="{ink}">', pg)
        if wide:
            pg = pg.replace('<main class="page" id="main">', '<main class="page wide kwide" id="main">')
        pg = pg.replace('</head>', css(up) + '\n</head>')
        write(here, pg)
        built.append(here)

    def crumb(L, items):   # (label, href, absolute)
        return seo_build.crumbs_html(L, [(a, b) for a, b, _ in items]), seo_build.crumbs_ld([(a, c) for a, _, c in items])

    for L in ('en', 'fr'):
        hub, al = HUB[L], ALL[L]
        home = tr(L, 'Home', 'Accueil')

        # 1. the way in: a few groups, side by side
        ch, cl = crumb(L, [(home, 'index.html', url(L, 'index.html')), (hub['name'], None, url(L, 'calculators.html'))])
        body = ch + f'<header class="page-head khead"><h1>{E(hub["h1"])}</h1><p>{E(hub["lede"])}</p></header>\n'
        for name_en, name_fr, keys in SETS:
            li = ''.join(f'<li id="{g}"><a href="{group_path(g, L)}"><b>{E(GW(g, L)["friendly"])}</b>{E(GW(g, L)["line"])}</a></li>' for g in keys)
            body += f'<section class="topic"><div><h2>{E(tr(L, name_en, name_fr))}</h2></div>\n<ul>{li}</ul></section>\n'
        body += f'<p class="kfoot"><a class="gbtn" href="{al["slug"]}">{E(tr(L, "See everything on one page", "Tout voir sur une page"))}</a></p>\n{student(L)}'
        ld = [cl, itemlist(L, hub['name'], [(GW(g, L)['plain'], url(L, group_path(g, L))) for g, _ in GROUPS])]
        out(L, 'calculators.html', 'calculators.html', hub['title'], hub['desc'], ld, body, 'stone')
        search[L].append((hub['name'], 'calculators.html', hub['desc'], hub['lede']))

        # 2. All tools: every page, by section, filling the width
        ch, cl = crumb(L, [(home, 'index.html', url(L, 'index.html')), (hub['name'], 'calculators.html', url(L, 'calculators.html')), (al['name'], None, url(L, al['slug']))])
        body = ch + (f'<header class="page-head khead"><h1>{E(al["h1"])}</h1><p>{E(al["lede"])}</p>'
                     f'<label class="kfind"><span>{E(al["find"])}</span><input id="kfind" type="search" placeholder="{E(al["ph"])}" autocomplete="off"></label></header>\n<div class="ksections" id="ksections">')
        for g, _ in GROUPS:
            w = GW(g, L)
            body += (f'<section><h2><a href="{group_path(g, L)}">{E(w["friendly"])}</a></h2><p class="ksub">{E(w["plain"])}</p><ul>'
                     + ''.join(f'<li data-k="{E((n + " " + l + " " + (kw(h, L))).lower())}"><a href="{E(h)}">{E(n)}</a></li>' for n, h, l in items_of(g, L)) + '</ul></section>')
        body += f'</div>\n<p class="knone" id="knone" hidden>{E(al["none"])}</p>\n{student(L)}\n' + FIND_JS
        allitems = [(n, url(L, h)) for g, _ in GROUPS for n, h, _ in items_of(g, L)]
        out(L, ALL['en']['slug'], ALL['fr']['slug'], al['title'], al['desc'], [cl, itemlist(L, al['name'], allitems)], body, 'street')
        search[L].append((al['name'], al['slug'], al['desc'], al['lede']))

        # 3. one page per group
        for n, (g, _) in enumerate(GROUPS):
            w, its = GW(g, L), items_of(g, L)
            pe, pf = group_path(g, 'en'), group_path(g, 'fr')
            me = pf if L == 'fr' else pe
            ch, cl = crumb(L, [(home, '../index.html', url(L, 'index.html')), (hub['name'], '../calculators.html', url(L, 'calculators.html')), (w['plain'], None, url(L, me))])
            others = ''.join(f'<li><a href="../{group_path(o, L)}">{E(GW(o, L)["friendly"])}</a></li>' for o, _ in GROUPS if o != g)
            body = ch + (f'<header class="page-head khead"><div class="eyebrow">{E(w["friendly"])}</div><h1>{E(w["h1"])}</h1><p>{E(w["line"])}</p></header>\n' + cards(L, its, '../')
                         + f'\n<nav class="kothers" aria-label="{E(tr(L, "Other sections", "Autres sections"))}"><h2>{E(tr(L, "Other sections", "Autres sections"))}</h2><ul>{others}<li><a href="../{al["slug"]}">{E(al["name"])}</a></li></ul></nav>\n{student(L)}')
            out(L, pe, pf, w['title'], w['desc'], [cl, itemlist(L, w['plain'], [(a, url(L, b)) for a, b, _ in its])], body, ('facade', 'stone', 'street', 'clock', 'chateau')[n % 5])
            search[L].append((w['friendly'] + ': ' + w['plain'], me, w['desc'], w['line']))

        # 4. one page per calculator
        for i in order:
            t, c, d = T[i], T[i][L], dump[i]
            g = t['grp']; w = GW(g, L)
            pe, pf = DIR['en'] + t['en']['slug'] + '.html', DIR['fr'] + t['fr']['slug'] + '.html'
            me = pf if L == 'fr' else pe
            up = '../../' if L == 'fr' else '../'
            ch, cl = crumb(L, [(home, '../index.html', url(L, 'index.html')), (w['plain'], '../' + group_path(g, L), url(L, group_path(g, L))), (c['short'], None, url(L, me))])
            src = ''.join('<li><a href="%s" rel="noopener">%s</a></li>' % tuple(map(E, source(L, n, u))) for n, u in d['src'])
            how = ''.join(f'<li>{E(h)}</li>' for h in d[L]['how'])
            nxt = [T[x] for x in d['next'] if x in T][:3]
            rel = seo_build.related_html(L, [(x[L]['short'], '../' + DIR[L] + x[L]['slug'] + '.html', x[L]['line']) for x in nxt])
            js = ''.join(f'<script src="{up}assets/calc/{f}?v={VER}"></script>' for f in ['engine.js', 'lib.js'] + t.get('js', [i + '.js']))
            body = ch + f'''
<header class="page-head khead"><h1>{E(c["h1"])}</h1><p>{E(c["lede"])}</p></header>
<div class="ktool">
<form id="kform" autocomplete="off"><h2>{E(tr(L, "Your numbers", "Vos chiffres"))}</h2><p class="knote">{E(tr(L, "An example. Change any box.", "Un exemple. Changez n’importe quelle case."))}</p>
{d[L]["form"]}</form>
<section class="kresult" aria-labelledby="kr"><h2 id="kr">{E(tr(L, "The answer", "La réponse"))}</h2><div id="kres" aria-live="polite">{d[L]["result"]}</div>
<div class="kbtns"><button type="button" class="gbtn" id="kcopy">{E(tr(L, "Copy the answer", "Copier la réponse"))}</button><button type="button" class="gbtn" id="kreset">{E(tr(L, "Back to the example", "Revenir à l’exemple"))}</button><span id="kcopied" role="status"></span></div></section>
</div>
<div class="kinfo">
<details class="kmore"><summary>{E(tr(L, "How to use it", "Mode d’emploi"))}</summary><ol>{"".join(f"<li>{E(x)}</li>" for x in c["steps"])}</ol></details>
<details class="kmore"><summary>{E(tr(L, "What it means, in plain words", "Ce que ça veut dire, en mots simples"))}</summary>{"".join(f"<p>{E(p)}</p>" for p in c["about"])}</details>
{"".join(f"<details class='kmore'><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in c["faq"])}
<details class="kmore ksrc"><summary>{E(tr(L, "How it’s calculated, and the sources", "Le calcul et les sources"))}</summary><ul>{how}</ul><p>{E(tr(L, "Rules checked on ", "Règles vérifiées le "))}{CHECKED[L]}{E(tr(L, ":", " :"))}</p><ul>{src}</ul></details></div>
{student(L)}
{rel}
{js}<script>RT.mount({json.dumps(i)})</script>'''
            fq = [(fr_typo(q), fr_typo(a)) if L == 'fr' else (q, a) for q, a in c['faq']]
            ld = [cl, {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': c['h1'], 'url': url(L, me), 'description': c['desc'], 'applicationCategory': 'FinanceApplication',
                       'operatingSystem': 'Any', 'inLanguage': tr(L, 'en-CA', 'fr-CA'), 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'CAD'},
                       'author': {'@type': 'Person', 'name': 'Thierry Knafo', 'url': url(L, 'about.html')}},
                  seo_build.faq_ld(L, fq, lambda x: x)]
            out(L, pe, pf, c['title'], c['desc'], ld, body, ('stone', 'facade', 'street', 'clock', 'chateau')[order.index(i) % 5])
            search[L].append((c['h1'], me, c['desc'], ' '.join([c['short'], c['lede']] + c['about'] + [q + ' ' + a for q, a in c['faq']])))

    pairs += [(ALL['en']['slug'], ALL['fr']['slug'])]
    pairs += [(group_path(g, 'en'), group_path(g, 'fr')) for g, _ in GROUPS]
    pairs += [(DIR['en'] + T[i]['en']['slug'] + '.html', DIR['fr'] + T[i]['fr']['slug'] + '.html') for i in order]
    return built, pairs, search


def kw(h, L):
    for t in T.values():
        if h.endswith('/' + t[L]['slug'] + '.html'):
            return t[L]['h1'] + ' ' + t[L]['title'].split('|')[0]
    return ''


def itemlist(L, name, items):
    return {'@context': 'https://schema.org', '@type': 'ItemList', 'name': name, 'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'name': n, 'url': u} for k, (n, u) in enumerate(items)]}


def student(L):
    return '<p class="kstudent">' + E(tr(L, 'General information to help you learn, not advice. I’m a residential real estate student, not a licensed broker. What you type stays on your device and isn’t saved.',
                                           'Information générale pour apprendre, et non des conseils. Je suis étudiant en courtage immobilier résidentiel, pas courtier titulaire d’un permis. Ce que vous tapez reste sur votre appareil et n’est pas enregistré.')) + '</p>'


FIND_JS = '''<script>(()=>{const q=document.getElementById('kfind'),n=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[’']/g,' '),
L=[...document.querySelectorAll('#ksections li')].map(e=>[e,n(e.dataset.k+' '+e.textContent)]);
q.addEventListener('input',()=>{const w=n(q.value).split(/\\s+/).filter(Boolean);let c=0;L.forEach(([e,k])=>{const ok=w.every(x=>k.includes(x));e.hidden=!ok;c+=ok});
document.querySelectorAll('#ksections section').forEach(s=>s.hidden=![...s.querySelectorAll('li')].some(e=>!e.hidden));document.getElementById('knone').hidden=c>0})})()</script>'''
