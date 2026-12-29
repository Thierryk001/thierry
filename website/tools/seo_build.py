import re
# Search-engine additions used by tools/build.py:
#   breadcrumbs, FAQ blocks, author box, calls to action, structured data (schema.org),
#   location pages for each region and the larger municipalities, and the site search index.
# Figures on the location pages are computed exactly as on the interactive page (quebec-home-values.html).

import html, json, re, unicodedata
import town_facts
from seo_content import PAGE_FAQ, SYNONYMS, STOP

E = lambda t: html.escape(str(t), quote=True)
NB = ' '
PERSON_NAME = 'Thierry Knafo'


def norm(s):
    s = unicodedata.normalize('NFD', str(s))
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def slugify(s):
    return norm(s).replace(' ', '-')


def words(s):
    out = []
    for w in norm(s).split():
        if len(w) >= 2 and w not in STOP and w not in out:
            out.append(w)
    return out


def text_of(fragment):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', fragment, flags=re.S)
    t = re.sub(r'<[^>]+>', ' ', t)
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()


# ---------- number formats, the same as the interactive page ----------

def fmt(L, n):
    s = f'{round(n):,}'
    return (s.replace(',', NB) + NB + '$') if L == 'fr' else '$' + s


def num(L, n):
    s = f'{round(n):,}'
    return s.replace(',', NB) if L == 'fr' else s


def pc(L, v, d=1):
    s = ('+' if v >= 0 else '−') + f'{abs(v):.{d}f}'
    return (s.replace('.', ',') + NB + '%') if L == 'fr' else s + '%'


def ordn(L, n):
    if L == 'fr':
        return f'{n}{"er" if n == 1 else "e"}'
    suf = 'th' if 11 <= n % 100 <= 13 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')
    return f'{n}{suf}'


def T(L, en, fr):
    return fr if L == 'fr' else en


# ---------- shared blocks ----------

def crumbs_html(L, items):
    """items: [(label, href or None)], hrefs relative to the current page."""
    parts = []
    for i, (lab, href) in enumerate(items):
        last = i == len(items) - 1
        parts.append(f'<span aria-current="page">{E(lab)}</span>' if last or not href else f'<a href="{E(href)}">{E(lab)}</a>')
    return f'<nav class="crumbs" aria-label="{T(L, "Breadcrumb", "Fil d\'Ariane")}">' + '<span aria-hidden="true"> / </span>'.join(parts) + '</nav>'


def crumbs_ld(items_abs):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList',
            'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(items_abs)]}


def faq_html(L, pairs, typo):
    if not pairs:
        return ''
    q = ''.join(f'<h3>{E(typo(a))}</h3>\n<p>{E(typo(b))}</p>\n' for a, b in pairs)
    return f'<section class="faq page-faq">\n<h2>{T(L, "Frequently asked questions", "Questions fréquentes")}</h2>\n{q}</section>'


def faq_ld(L, pairs, typo):
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': T(L, 'en-CA', 'fr-CA'),
            'mainEntity': [{'@type': 'Question', 'name': typo(a), 'acceptedAnswer': {'@type': 'Answer', 'text': typo(b)}} for a, b in pairs]}


def person_ld(L, url):
    return {'@context': 'https://schema.org', '@type': 'Person', '@id': url('en', 'about.html') + '#person',
            'name': PERSON_NAME, 'url': url(L, 'about.html'),
            'jobTitle': T(L, 'Residential real estate brokerage student', 'Étudiant en courtage immobilier résidentiel'),
            'description': T(L, 'A residential real estate brokerage student in Montreal, Quebec, who shares official data on home values in a clear form. Not a licensed real estate broker.',
                             "Étudiant en courtage immobilier résidentiel à Montréal, au Québec, qui présente les données officielles sur la valeur des propriétés sous une forme claire. N'est pas courtier immobilier titulaire d'un permis."),
            'knowsAbout': T(L, ['Montreal real estate', 'Quebec real estate', 'Municipal assessment', 'Mortgage', 'Rental property'],
                            ['Immobilier à Montréal', 'Immobilier au Québec', 'Évaluation municipale', 'Prêt hypothécaire', 'Immeuble locatif']),
            'sameAs': ['https://www.instagram.com/thierryknafo/'],
            'address': {'@type': 'PostalAddress', 'addressLocality': T(L, 'Montreal', 'Montréal'), 'addressRegion': 'QC', 'addressCountry': 'CA'}}


def author_box(L, root):
    return (f'<aside class="author" aria-label="{T(L, "About the author", "À propos de l\'auteur")}">'
            f'<h2>{T(L, "About the author", "À propos de l\'auteur")}</h2>'
            f'<p>{T(L, "Written by a residential real estate student in Montreal who explains official data and rules in plain language. This content is for information only. The author is not a licensed real estate broker and does not offer brokerage services.", "Rédigé par un étudiant en courtage immobilier résidentiel à Montréal qui explique les données et les règles officielles en termes clairs. Ce contenu est fourni à titre informatif seulement. L\'auteur n\'est pas courtier immobilier titulaire d\'un permis et n\'offre aucun service de courtage.")}'
            f' <a href="{root}about.html">{T(L, "More about me", "En savoir plus")}</a></p></aside>')


def cta_html(L, root, town=None):
    ask = T(L, f'Ask a question about {town}' if town else 'Ask a real estate question', f'Poser une question sur {town}' if town else 'Poser une question sur l\'immobilier')
    return (f'<section class="cta" aria-label="{T(L, "Next steps", "Prochaines étapes")}">'
            f'<h2>{T(L, "Keep going", "Pour aller plus loin")}</h2>'
            f'<div class="cta-row"><a class="gbtn solid" href="{root}quebec-home-values.html">{T(L, "Check your town", "Votre municipalité")}</a>'
            f'<a class="gbtn" href="{root}mortgage-calculator.html">{T(L, "Estimate a mortgage payment", "Estimer un versement hypothécaire")}</a>'
            f'<a class="gbtn" href="{root}ask.html">{E(ask)}</a></div></section>')


def related_html(L, items):
    """items: [(label, href, note)]"""
    if not items:
        return ''
    li = ''.join(f'<li><a href="{E(h)}">{E(t)}{f"<small>{E(n)}</small>" if n else ""}</a></li>' for t, h, n in items)
    return f'<aside class="related" aria-labelledby="rel2"><h2 id="rel2">{T(L, "Related", "À lire aussi")}</h2><ul>{li}</ul></aside>'


def add_heading_ids(body):
    used = set()

    def sub(m):
        tag, attrs, inner = m.group(1), m.group(2), m.group(3)
        if 'id=' in attrs:
            return m.group(0)
        base = slugify(text_of(inner))[:60].strip('-') or 'section'
        sid, i = base, 2
        while sid in used:
            sid, i = f'{base}-{i}', i + 1
        used.add(sid)
        return f'<{tag}{attrs} id="{sid}">{inner}</{tag}>'
    return re.sub(r'<(h2|h3)([^>]*)>(.*?)</\1>', sub, body, flags=re.S)


# ---------- location pages ----------

DES = {'en': {'M': 'Municipality', 'V': 'City', 'VL': 'Village', 'P': 'Parish', 'CT': 'Township', 'CU': 'United townships', 'GR': 'Regional government'},
       'fr': {'M': 'Municipalité', 'V': 'Ville', 'VL': 'Village', 'P': 'Paroisse', 'CT': 'Canton', 'CU': 'Cantons unis', 'GR': 'Gouvernement régional'}}
LOC_DIR = {'en': 'home-values', 'fr': 'valeur-maisons'}
MIN_HOUSES = 3000   # municipalities with at least this many houses in 2024 get their own page


def load_rows(D):
    rows = []
    for code, name, des, region, mrc, pop, n15, n24, a15, a24, f15, f24, m in D['d']:
        small, adj = min(n15, n24) < 100, max(f15, f24) >= 2
        rows.append(dict(code=code, name=name, des=des, region=region, mrc=mrc, pop=pop, n15=n15, n24=n24,
                         a15=a15, a24=a24, m=m, pct=(a24 / a15 - 1) * 100, add=a24 - a15,
                         flag='small' if small else ('adj' if adj else '')))
    ranked = sorted([r for r in rows if not r['flag']], key=lambda r: -r['pct'])
    cnt = {}
    for i, r in enumerate(ranked):
        r['rank'] = i + 1
        cnt[r['region']] = cnt.get(r['region'], 0) + 1
        r['rrank'] = cnt[r['region']]
    regs = {g[0]: dict(name=g[0], n15=g[1], n24=g[2], a15=g[3], a24=g[4], pct=(g[4] / g[3] - 1) * 100) for g in D['g']}
    return rows, ranked, regs


def town_slugs(rows):
    big = [r for r in rows if r['n24'] >= MIN_HOUSES]
    seen, out = {}, {}
    for r in big:
        s = slugify(r['name'])
        if s in seen:
            s = s + '-' + r['code']
        seen[s] = 1
        out[r['code']] = s
    return out



def fold(title, inner, extra=''):
    """A closed section under its own heading: the page opens on the key figures, the rest is a tap away."""
    return f'<details class="fold{(" " + extra) if extra else ""}"><summary><h2>{title}</h2></summary><div class="fold-in">{inner}</div></details>'


def fold_faq(L, pairs):
    html = faq_html(L, pairs, lambda x: x)
    return re.sub(r'<section class="faq page-faq">\n<h2>(.*?)</h2>\n(.*)</section>', lambda m: fold(m.group(1), m.group(2), 'faq'), html, flags=re.S)


def year_bars(L, years, vals, label):
    """One plain chart: the average for each year, the first and last years marked and labelled."""
    mx = max(v for v in vals if v) or 1
    cols = []
    for i, (y, v) in enumerate(zip(years, vals)):
        end = i in (0, len(years) - 1)
        cols.append(f'<div class="hb{" e" if end else ""}"><span class="hv">{(f"{round(v / 1000)} k$" if L == "fr" else f"${round(v / 1000)}K") if end and v else ""}</span>'
                    f'<i style="--h:{(v / mx) if v else 0:.3f}"></i><span class="hy">{y if end else "’" + str(y)[2:]}</span></div>')
    return f'<p class="hcap">{label}</p><div class="hbars" role="img" aria-label="{E(label)}, {years[0]}–{years[-1]}">{"".join(cols)}</div>'


LOC_CSS = '''<style>
.loc .kfig{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin:28px 0 8px;padding-top:20px;border-top:1px solid var(--ink)}
.loc .kfig b{display:block;font:600 clamp(26px,3vw,32px)/1.15 var(--serif);white-space:nowrap}
.loc .kfig span{font-size:15.5px;color:var(--mute)}
.loc .lead{font-size:18px;margin:20px 0 0}
.loc .scroll{overflow-x:auto;margin:12px 0 8px}
.loc table{border-collapse:collapse;width:100%;font-size:15.5px}
.loc th,.loc td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
.loc th{font-weight:600;color:var(--mute);border-bottom:1px solid var(--ink);font-size:15px}
.loc td.l,.loc th.l{text-align:left;white-space:normal}
.loc td.l small{display:block;color:var(--mute);font-size:14.5px}
.loc .note{font-size:15px;color:var(--mute)}
.loc h2{font-size:28px;margin:56px 0 12px}
.loc .gbtn{margin-top:8px}
.loc .kfig{margin-bottom:20px}
.loc .quiet{font-size:15px;color:var(--mute);margin:0 0 26px}
.loc .hcap{margin:6px 0 8px;font-size:15px;color:var(--mute)}
.loc .hbars{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;height:150px;align-items:end;margin:0 0 24px;max-width:560px}
.loc .hb{display:flex;flex-direction:column;justify-content:flex-end;height:100%;text-align:center}
/* the bar's share is taken from what is left once the two lines of text are set aside, so a label never squeezes its bar */
.loc .hb i{display:block;flex:none;height:calc((100% - 46px)*var(--h,0));background:#9aaad8;border-radius:2px 2px 0 0;min-height:2px}
.loc .hb.e i{background:var(--accent)}
.loc .hv{flex:none;font-size:13px;line-height:18px;color:var(--ink);white-space:nowrap;margin-bottom:4px}
.loc .hb:first-child .hv{align-self:flex-start}.loc .hb:last-child .hv{align-self:flex-end}
.loc .hy{flex:none;font-size:13px;line-height:18px;color:var(--mute);margin-top:6px}
.loc .fold h2{font-size:21px;margin:0}
.loc .fold-in .lead{margin-top:0}
.loc .lead.local{margin:0 0 26px}
.lcols>div{min-width:0}
@media(min-width:1000px){.lcols{display:grid;grid-template-columns:1fr 1fr;gap:0 72px;align-items:end;margin-top:8px}.loc .hbars{height:230px;max-width:none}.loc .quiet{margin-bottom:8px}}
@media(max-width:640px){.loc .kfig{grid-template-columns:1fr 1fr}.loc .hide-s{display:none}.loc th,.loc td{padding:8px 5px;font-size:15px}}
</style>'''


def build_locations(D, MTL, ctx):
    """ctx: dict with write, url, head_block, fr_typo, page_shell. Returns (built paths, region list, town slugs, sitemap pairs)."""
    rows, ranked, regs = load_rows(D)
    slugs = town_slugs(rows)
    YRS, RS, QS = D['y'], D['rs'], D['qs']
    N15, N24, A15, A24 = D['q']
    qc_pct = (A24 / A15 - 1) * 100
    url, write, head_block, typo, shell = ctx['url'], ctx['write'], ctx['head_block'], ctx['fr_typo'], ctx['page_shell']
    reg_slug = {g: 'region-' + slugify(g) for g in regs}
    built, pairs = [], []
    F = dict(fmt=fmt, num=num, pc=pc, ordn=ordn)
    by_region = {}
    for r in rows:
        by_region.setdefault(r['region'], []).append(r)

    def page(L, rel, title, desc, ld, body):
        here = (('fr/' if L == 'fr' else '') + LOC_DIR[L] + '/' + rel)
        return here

    for L in ('en', 'fr'):
        ty = typo if L == 'fr' else (lambda x: x)
        Q = T(L, 'Quebec', 'Québec')
        up = '../'                      # from the location folder to the language root
        home_l = T(L, 'Home', 'Accueil')
        hub_l = T(L, 'Your neighbourhood', 'Votre quartier')
        for code, slug in slugs.items():
            r = next(x for x in rows if x['code'] == code)
            P = D['p'][code]
            reg = regs[r['region']]
            RL = (r['region'] + T(L, ' region', '')) if r['name'] == r['region'] else r['region']
            RLin = T(L, RL, f'la région {RL}' if r['name'] != r['region'] else f'la région {r["region"]}')
            mrc = T(L, 'Not in an MRC', 'Hors MRC') if r['mrc'] == 'Hors MRC' else r['mrc']
            vs_reg, vs_qc = (r['a24'] / reg['a24'] - 1) * 100, (r['a24'] / A24 - 1) * 100
            in_reg = sum(1 for x in ranked if x['region'] == r['region'])
            name = r['name']
            à = town_facts.at(name)          # French: "à Laval", "aux Îles-de-la-Madeleine"
            near = town_facts.nearby(r, rows, D['geo'])
            rel = slug + '.html'
            en_path, fr_path = 'home-values/' + rel, 'valeur-maisons/' + rel
            here = ('fr/' if L == 'fr' else '') + LOC_DIR[L] + '/' + rel
            title = T(L, f'Home Values in {name}, Quebec, 2017 to 2024 | Thierry Knafo',
                      f'Valeur des maisons {à}, Québec, 2017 à 2024 | Thierry Knafo')
            others_en = ', '.join(x['name'] for x in near[:3])
            desc = ty(T(L, f'Average house in {name}: {fmt(L, r["a24"])} in 2024, {pc(L, r["pct"])} since 2017. Condos and plexes, value by year' + (f', and how it compares with {others_en}.' if near else f', and how it compares with the {r["region"]} region.' if in_reg > 1 else ', and how it compares with the rest of Quebec.'),
                        f'Maison moyenne {à} : {fmt(L, r["a24"])} en 2024, {pc(L, r["pct"])} depuis 2017. Condos et plex, valeur par année' + (f', et comparaison avec {others_en}.' if near else f', et comparaison avec la région administrative {r["region"]}.' if in_reg > 1 else ', et comparaison avec le reste du Québec.')))
            rank_txt = (T(L, f'of {num(L, len(ranked))} in Quebec for growth since 2017', f'sur {num(L, len(ranked))} au Québec pour la croissance depuis 2017')
                        if r.get('rank') else T(L, 'Not ranked (limited or heavily adjusted data)', 'Non classée (données limitées ou fortement ajustées)'))
            say = T(L,
                    f'In 2024 the average single-family house in {name} was assessed at {fmt(L, r["a24"])}, {abs(vs_reg):.0f}% {"above" if vs_reg >= 0 else "below"} the {RL} average ({fmt(L, reg["a24"])}) and {abs(vs_qc):.0f}% {"above" if vs_qc >= 0 else "below"} the Quebec average ({fmt(L, A24)}). Since 2017 it changed {pc(L, r["pct"])}, against {pc(L, reg["pct"])} for the region and {pc(L, qc_pct)} for Quebec.',
                    f'En 2024, la maison unifamiliale moyenne {à} était évaluée à {fmt(L, r["a24"])}, soit {abs(vs_reg):.0f} % {"au-dessus" if vs_reg >= 0 else "au-dessous"} de la moyenne régionale ({RL}, {fmt(L, reg["a24"])}) et {abs(vs_qc):.0f} % {"au-dessus" if vs_qc >= 0 else "au-dessous"} de la moyenne québécoise ({fmt(L, A24)}). Depuis 2017, elle a varié de {pc(L, r["pct"])}, contre {pc(L, reg["pct"])} pour la région et {pc(L, qc_pct)} pour le Québec.')
            notes = []
            if r['flag'] == 'small':
                notes.append(T(L, 'Fewer than 100 houses in 2017 or 2024. With so few houses, a handful of sales or new homes can move the average a lot.',
                               'Moins de 100 maisons en 2017 ou en 2024. Avec si peu de maisons, quelques ventes ou constructions neuves peuvent faire varier fortement la moyenne.'))
            if r['flag'] == 'adj':
                notes.append(T(L, "Large adjustment. Most of the value comes from the province's adjustment rather than the roll itself, so treat the change with caution.",
                               "Ajustement important. La majeure partie de la valeur provient de l'ajustement de la province plutôt que du rôle lui-même; la variation doit donc être interprétée avec prudence."))
            if r['m']:
                notes.append(T(L, f'Before the merger, figures combine the municipalities that now form {name}.', f'Avant le regroupement, les données combinent les municipalités qui forment aujourd\'hui {name}.'))
            # yearly averages: the town, its region and Quebec (as on the interactive profile)
            yrows = ''.join(f'<tr><td class="l">{y}</td><td>{fmt(L, P["h"][i][1])}</td><td class="hide-s">{fmt(L, RS[r["region"]][i])}</td><td class="hide-s">{fmt(L, QS[i])}</td></tr>' for i, y in enumerate(YRS))
            ytable = (f'<div class="scroll"><table><thead><tr><th class="l">{T(L, "Year", "Année")}</th><th>{E(name)}</th><th class="hide-s">{E(RL)}</th><th class="hide-s">{Q}</th></tr></thead><tbody>{yrows}</tbody></table></div>')
            faq = [
                (T(L, f'What is the average house value in {name}?', f'Quelle est la valeur moyenne des maisons {à}?'),
                 T(L, f'In 2024 the average single-family house in {name} was assessed at {fmt(L, r["a24"])}, according to the author\'s calculations from the open assessment-roll data of the Ministère des Affaires municipales et de l\'Habitation. This is an assessed value, not a sale price.',
                   f'En 2024, la maison unifamiliale moyenne {à} était évaluée à {fmt(L, r["a24"])}, selon les calculs de l\'auteur à partir des données ouvertes des rôles d\'évaluation du ministère des Affaires municipales et de l\'Habitation. Il s\'agit d\'une valeur d\'évaluation, et non d\'un prix de vente.')),
                (T(L, f'How much have home values changed in {name} since 2017?', f'Comment la valeur des maisons a-t-elle évolué {à} depuis 2017?'),
                 T(L, f'The average assessed value went from {fmt(L, r["a15"])} in 2017 to {fmt(L, r["a24"])} in 2024, a change of {pc(L, r["pct"])}.',
                   f'La valeur moyenne d\'évaluation est passée de {fmt(L, r["a15"])} en 2017 à {fmt(L, r["a24"])} en 2024, soit une variation de {pc(L, r["pct"])}.')),
                (T(L, f'How does {name} compare with the rest of {RL}?', f'Comment {name} se compare{"nt-elles" if name.startswith("Les ") else "-t-elle"} au reste de {"leur" if name.startswith("Les ") else "la"} région ({RL})?'),
                 T(L, f'The 2024 average in {name} is {abs(vs_reg):.0f}% {"above" if vs_reg >= 0 else "below"} the {RL} average of {fmt(L, reg["a24"])}.' + (f' Its growth since 2017 ranks {ordn(L, r["rrank"])} of {in_reg} ranked municipalities in the region.' if r.get('rrank') else ''),
                   f'La moyenne 2024 {à} est {abs(vs_reg):.0f} % {"au-dessus" if vs_reg >= 0 else "au-dessous"} de la moyenne régionale ({RL}), qui est de {fmt(L, reg["a24"])}.' + (f' Sa croissance depuis 2017 se classe au {ordn(L, r["rrank"])} rang sur {in_reg} municipalités classées dans la région.' if r.get('rrank') else ''))),
            ]
            faq += town_facts.kind_questions(L, r, P, F)
            faq = [(ty(a), ty(b)) for a, b in faq]
            # internal links: the region page, other towns of the same MRC with a page, articles and tools
            same = [x for x in rows if x['mrc'] == r['mrc'] and x['code'] != code and x['code'] in slugs and r['mrc'] != 'Hors MRC']
            same = sorted(same, key=lambda x: -x['n24'])[:4]
            if len(same) < 4:
                same += sorted([x for x in by_region[r['region']] if x['code'] in slugs and x['code'] != code and x not in same], key=lambda x: -x['n24'])[:4 - len(same)]
            rel_items = [(T(L, f'Home values in {r["region"]}', f'{r["region"]} : valeur des maisons par municipalité'), reg_slug[r['region']] + '.html', T(L, 'Every municipality of the region', 'Toutes les municipalités de la région'))]
            rel_items += [(T(L, f'Home values in {x["name"]}', f'Valeur des maisons {town_facts.at(x["name"])}'), slugs[x['code']] + '.html', '') for x in same]
            rel_items += ctx['art_links'](L, '../' + ('' if L == 'en' else ''), ['assessment', 'values'])
            crumbs = [(home_l, up + 'index.html'), (hub_l, up + 'quebec-home-values.html'), (r['region'], reg_slug[r['region']] + '.html'), (name, None)]
            crumbs_abs = [(home_l, url(L, 'index.html')), (hub_l, url(L, 'quebec-home-values.html')), (r['region'], url(L, LOC_DIR[L] + '/' + reg_slug[r['region']] + '.html')), (name, url(L, LOC_DIR[L] + '/' + rel))]
            meta = f'{DES[L].get(r["des"], r["des"])} · {mrc} · {r["region"]} · ' + T(L, f'population {num(L, r["pop"])} (2024)', f'population de {num(L, r["pop"])} habitants (2024)')
            town_link = lambda x: (slugs[x['code']] + '.html') if x['code'] in slugs else up + 'quebec-home-values.html#m-' + x['code']
            nearfold = '' if not near else fold(T(L, f'{E(name)} and nearby municipalities', f'{E(name)} et les municipalités à proximité'),
                                                town_facts.near_table(L, r, near, town_link, F, E, lambda x: DES[L].get(x['des'], x['des']))) + '\n'
            boroughs = '' if code != '66023' else fold(T(L, 'Montréal by borough', 'Montréal par arrondissement'), town_facts.boroughs_table(L, MTL, F, E)) + '\n'
            body = f'''{crumbs_html(L, crumbs)}
<article class="loc">
<h1>{T(L, f"Home values in {E(name)}", f"Valeur des maisons {E(à)}")}</h1>
<p class="note">{E(meta)}</p>
<div class="lcols"><div>
<div class="kfig">
 <div><b>{fmt(L, r["a24"])}</b><span>{T(L, "Average house, 2024", "Maison moyenne, 2024")}</span></div>
 <div><b>{pc(L, r["pct"])}</b><span>{T(L, "Since 2017", "Depuis 2017")} ({fmt(L, r["a15"])} {T(L, "in 2017", "en 2017")})</span></div>
</div>
<p class="lead local">{E(ty(town_facts.local_lines(L, r, P, YRS, ranked, near, F)))}</p>
<p><a class="gbtn solid" href="{up}quebec-home-values.html#m-{code}">{T(L, f"See the full profile of {E(name)}", f"Voir le profil complet {E(town_facts.of(name))}")}</a></p>
</div><div>
{year_bars(L, YRS, [P["h"][i][1] if P["h"][i] else 0 for i in range(len(YRS))], T(L, "Average house value by year", "Valeur moyenne des maisons par année"))}
<p class="quiet">{T(L, "Assessed values from the municipal assessment rolls (MAMH), not sale prices.", "Valeurs tirées des rôles d'évaluation municipaux (MAMH), et non des prix de vente.")}</p>
</div></div>
<div class="folds">
<h2 class="fhead">{T(L, "More detail", "Plus de détails")}</h2>
{fold(T(L, "How it compares", "Comparaison"), f'<p class="lead">{E(ty(say))}</p><div class="kfig"><div><b>{fmt(L, reg["a24"])}</b><span>{T(L, f"{E(RL)} average, 2024", f"Moyenne régionale ({E(RL)}), 2024")}</span></div><div><b>{ordn(L, r["rank"]) if r.get("rank") else "–"}</b><span>{E(rank_txt)}</span></div></div>')}
{fold(T(L, f"Houses, condos and plexes in {E(name)}", f"Maisons, condos et plex {E(à)}"), town_facts.kinds_table(L, r, P, F))}
{boroughs}{nearfold}{fold(T(L, f"Average house value in {E(name)} by year", f"Valeur moyenne des maisons {E(à)} par année"), ytable + '<p class="note">' + T(L, 'A jump between two years often marks the year a new assessment roll took effect.', 'Un saut entre deux années marque souvent l\'entrée en vigueur d\'un nouveau rôle d\'évaluation.') + '</p>')}
{fold_faq(L, faq)}
{fold(T(L, "About these figures", "À propos de ces données"), "".join(f'<p class="note">{E(n)}</p>' for n in notes) + '<p class="note">' + T(L, "Assessed values of single-family houses (detached, semi-detached and row houses, excluding condos), uniformized by the province. Assessments trail the market and do not value any one home. Source: author's calculations from the open assessment-roll data of the Ministère des Affaires municipales et de l'Habitation (CC BY 4.0), 2017 to 2024.", "Valeurs d'évaluation des maisons unifamiliales (isolées, jumelées et en rangée, excluant les copropriétés), uniformisées par la province. Les évaluations accusent un retard sur le marché et n'établissent pas la valeur d'une maison en particulier. Source : calculs de l'auteur à partir des données ouvertes des rôles d'évaluation du ministère des Affaires municipales et de l'Habitation (CC BY 4.0), 2017 à 2024.") + '</p>')}
</div>
</article>
{related_html(L, rel_items)}'''
            ld = [crumbs_ld(crumbs_abs), faq_ld(L, faq, lambda x: x),
                  {'@context': 'https://schema.org', '@type': 'Place', 'name': name,
                   'address': {'@type': 'PostalAddress', 'addressLocality': name, 'addressRegion': 'QC', 'addressCountry': 'CA'},
                   'containedInPlace': {'@type': 'AdministrativeArea', 'name': r['region']}}]
            out = shell(L, here, title, desc, ld, body, en_path, fr_path)
            write(here, out)
            built.append(here)
            if L == 'en':
                pairs.append(('home-values/' + rel, 'valeur-maisons/' + rel))

        # region pages
        for g, rg in regs.items():
            rel = reg_slug[g] + '.html'
            here = ('fr/' if L == 'fr' else '') + LOC_DIR[L] + '/' + rel
            en_path, fr_path = 'home-values/' + rel, 'valeur-maisons/' + rel
            towns = sorted(by_region[g], key=lambda x: -x['n24'])
            in_reg = sum(1 for x in ranked if x['region'] == g)
            fastest = next((x for x in ranked if x['region'] == g and x['n24'] >= 1000 and x['n15'] >= 1000), None)
            title = T(L, f'Home Values in {g}, Quebec, by Municipality | Thierry Knafo', f'{g} : valeur des maisons par municipalité | Thierry Knafo')
            desc = ty(T(L, f'Average single-family house value in {g}: {fmt(L, rg["a24"])} in 2024, {pc(L, rg["pct"])} since 2017. Figures for all {len(towns)} municipalities of the region.',
                        f'{g} : valeur moyenne des maisons unifamiliales de {fmt(L, rg["a24"])} en 2024, {pc(L, rg["pct"])} depuis 2017. Données pour les {len(towns)} municipalités de la région.'))
            trs = ''.join(
                f'<tr><td class="l"><a href="{(slugs[x["code"]] + ".html") if x["code"] in slugs else up + "quebec-home-values.html#m-" + x["code"]}">{E(x["name"])}</a><small>{E(DES[L].get(x["des"], x["des"]))}</small></td>'
                f'<td class="hide-s">{num(L, x["n24"])}</td><td>{fmt(L, x["a15"])}</td><td>{fmt(L, x["a24"])}</td><td>{pc(L, x["pct"])}</td></tr>' for x in towns)
            faq = [
                (T(L, f'What is the average house value in {g}?', f'Quelle est la valeur moyenne des maisons dans la région administrative {g}?'),
                 T(L, f'In 2024 the average single-family house in {g} was assessed at {fmt(L, rg["a24"])}, counting all {num(L, rg["n24"])} houses of the region. This is an assessed value, not a sale price.',
                   f'En 2024, la maison unifamiliale moyenne dans la région administrative {g} était évaluée à {fmt(L, rg["a24"])}, en comptant les {num(L, rg["n24"])} maisons de la région. Il s\'agit d\'une valeur d\'évaluation, et non d\'un prix de vente.')),
                (T(L, f'How much have home values changed in {g} since 2017?', f'Comment la valeur des maisons a-t-elle évolué dans la région administrative {g} depuis 2017?'),
                 T(L, f'The regional average went from {fmt(L, rg["a15"])} in 2017 to {fmt(L, rg["a24"])} in 2024, a change of {pc(L, rg["pct"])}, against {pc(L, qc_pct)} for Quebec as a whole.',
                   f'La moyenne régionale est passée de {fmt(L, rg["a15"])} en 2017 à {fmt(L, rg["a24"])} en 2024, soit une variation de {pc(L, rg["pct"])}, contre {pc(L, qc_pct)} pour l\'ensemble du Québec.')),
            ]
            if fastest:
                faq.append((T(L, f'Which municipality in {g} grew the fastest?', f'Quelle municipalité de la région administrative {g} a connu la croissance la plus rapide?'),
                            T(L, f'Among municipalities with at least 1,000 single-family houses, {fastest["name"]} grew the most, {pc(L, fastest["pct"])} from 2017 to 2024.',
                              f'Parmi les municipalités comptant au moins 1 000 maisons unifamiliales, {fastest["name"]} a connu la plus forte croissance, soit {pc(L, fastest["pct"])} de 2017 à 2024.')))
            faq = [(ty(a), ty(b)) for a, b in faq]
            others = ''.join(f'<li><a href="{reg_slug[o]}.html">{E(o)}</a></li>' for o in sorted(regs, key=lambda s: norm(s)) if o != g)
            crumbs = [(home_l, up + 'index.html'), (hub_l, up + 'quebec-home-values.html'), (g, None)]
            crumbs_abs = [(home_l, url(L, 'index.html')), (hub_l, url(L, 'quebec-home-values.html')), (g, url(L, LOC_DIR[L] + '/' + rel))]
            body = f'''{crumbs_html(L, crumbs)}
<article class="loc">
<h1>{T(L, f"Home values in {E(g)}", f"{E(g)} : valeur des maisons")}</h1>
<div class="lcols"><div>
<div class="kfig">
 <div><b>{fmt(L, rg["a24"])}</b><span>{T(L, "Average house, 2024", "Maison moyenne, 2024")}</span></div>
 <div><b>{pc(L, rg["pct"])}</b><span>{T(L, "Since 2017", "Depuis 2017")} ({fmt(L, rg["a15"])} {T(L, "in 2017", "en 2017")})</span></div>
</div>
<p class="quiet">{T(L, f"{num(L, rg['n24'])} single-family houses in {num(L, len(towns))} municipalities. Assessed values from the municipal assessment rolls (MAMH), not sale prices.", f"{num(L, rg['n24'])} maisons unifamiliales dans {num(L, len(towns))} municipalités. Valeurs tirées des rôles d'évaluation municipaux (MAMH), et non des prix de vente.")}</p>
</div><div>
{year_bars(L, YRS, RS[g], T(L, "Average house value by year", "Valeur moyenne des maisons par année"))}
</div></div>
<div class="folds">
<h2 class="fhead">{T(L, "More detail", "Plus de détails")}</h2>
{fold(T(L, f"Every municipality in {E(g)}", f"Toutes les municipalités de la région administrative {E(g)}"), '<p class="note">' + T(L, "Sorted by number of single-family houses. Select a municipality for its figures.", "Triées selon le nombre de maisons unifamiliales. Sélectionnez une municipalité pour voir ses données.") + '</p><div class="scroll"><table><thead><tr><th class="l">' + T(L, "Municipality", "Municipalité") + '</th><th class="hide-s">' + T(L, "Houses", "Maisons") + '</th><th>2017</th><th>2024</th><th>' + T(L, "Change", "Variation") + '</th></tr></thead><tbody>' + trs + '</tbody></table></div>')}
{fold_faq(L, faq)}
{fold(T(L, "Other regions", "Autres régions"), f'<ul class="reglist">{others}</ul>')}
{fold(T(L, "About these figures", "À propos de ces données"), '<p class="note">' + T(L, "Assessed values, not sale prices. Municipalities with fewer than 100 houses or a large provincial adjustment can swing sharply. Source: author's calculations from the open assessment-roll data of the Ministère des Affaires municipales et de l'Habitation (CC BY 4.0), 2017 to 2024.", "Valeurs d'évaluation, et non prix de vente. Les municipalités de moins de 100 maisons ou dont l'ajustement provincial est important peuvent connaître de fortes variations. Source : calculs de l'auteur à partir des données ouvertes des rôles d'évaluation du ministère des Affaires municipales et de l'Habitation (CC BY 4.0), 2017 à 2024.") + '</p>')}
</div>
</article>'''
            ld = [crumbs_ld(crumbs_abs), faq_ld(L, faq, lambda x: x),
                  {'@context': 'https://schema.org', '@type': 'AdministrativeArea', 'name': g, 'containedInPlace': {'@type': 'State', 'name': 'Québec'}}]
            out = shell(L, here, title, desc, ld, body, en_path, fr_path)
            write(here, out)
            built.append(here)
            if L == 'en':
                pairs.append(('home-values/' + rel, 'valeur-maisons/' + rel))
    return built, pairs, sorted(regs, key=lambda s: norm(s)), reg_slug, slugs, rows


def regions_block(L, regs, reg_slug):
    li = ''.join(f'<li><a href="{LOC_DIR[L]}/{reg_slug[g]}.html">{E(g)}</a></li>' for g in regs)
    return (f'<section class="band"><h2>{T(L, "Browse by region", "Parcourir par région")}</h2>'
            f'<p class="sub">{T(L, "Every municipality of each administrative region, with its 2017 and 2024 averages.", "Toutes les municipalités de chaque région administrative, avec leurs moyennes 2017 et 2024.")}</p>'
            f'<ul class="reglist">{li}</ul></section>')


# ---------- site search index ----------

def search_index(L, pages, articles, regs, reg_slug, slugs, rows, MTL, typo):
    """pages: [(label, href, html)], articles: [(label, href, summary, tags, body_html)]. Hrefs relative to the language root."""
    out = []

    def secs(h):
        res = []
        parts = re.split(r'(<h[23][^>]*>.*?</h[23]>)', h, flags=re.S)
        cur_h, cur_id, buf = '', '', []
        for p in parts:
            m = re.match(r'<h[23]([^>]*)>(.*?)</h[23]>', p, flags=re.S)
            if m:
                if buf or cur_h:
                    res.append([cur_h, cur_id, ' '.join(words(cur_h + ' ' + ' '.join(buf)))])
                cur_h = text_of(m.group(2))
                idm = re.search(r'id="([^"]+)"', m.group(1))
                cur_id, buf = (idm.group(1) if idm else ''), []
            else:
                buf.append(text_of(p))
        if buf or cur_h:
            res.append([cur_h, cur_id, ' '.join(words(cur_h + ' ' + ' '.join(buf)))])
        return [s for s in res if s[2]]

    for label, href, kw, h in pages:
        out.append({'t': 'p', 'l': label, 'u': href, 'k': ' '.join(words(label + ' ' + kw)), 's': secs(h)})
    for label, href, summary, tags, body in articles:
        out.append({'t': 'a', 'l': label, 'u': href, 'd': summary, 'k': ' '.join(words(label + ' ' + ' '.join(tags))), 's': secs(body)})
    for g in regs:
        out.append({'t': 'r', 'l': g, 'u': LOC_DIR[L] + '/' + reg_slug[g] + '.html', 'k': ' '.join(words(g + ' ' + T(L, 'region', 'region')))})
    for n, a, b, g, t in MTL:
        out.append({'t': 'b', 'l': n, 'u': 'quebec-home-values.html#boroughs',
                    'd': T(L, 'Borough of Montréal' if t == 'B' else 'City on the island of Montréal', 'Arrondissement de Montréal' if t == 'B' else 'Ville de l\'île de Montréal'),
                    'k': ' '.join(words(n))})
    return {'entries': out, 'towns': {c: LOC_DIR[L] + '/' + s + '.html' for c, s in slugs.items()},
            'syn': [g.split() for g in SYNONYMS], 'stop': sorted(STOP)}
