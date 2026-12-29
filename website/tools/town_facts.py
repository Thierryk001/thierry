"""What is particular to one municipality, from the same open assessment-roll figures as the rest of the site.

Every sentence is a figure read from quebec-home-values-data.json. A line is left out when a town has no solid
figure for it (under 10 properties of a type, or no comparable municipality close by): nothing is filled in.
"""
import math
import re

MIN_KIND = 10     # an average is shown only for at least this many properties of a type, in 2017 and in 2024
NEAR_KM = 40      # outside an MRC, how far a municipality can be and still be called nearby


# ---------- French names: "Les Îles" takes "aux" and "des", every other name takes "à" and "de" ----------

def at(name):
    return 'aux ' + name[4:] if name.startswith('Les ') else 'à ' + name


def of(name):
    if name.startswith('Les '):
        return 'des ' + name[4:]
    return ("d'" if re.match(r"[AEIOUYÉÈÊÎÔ]", name) else 'de ') + name


def km(geo, a, b):
    (x1, y1), (x2, y2) = geo[a][:2], geo[b][:2]
    p = math.pi / 180
    h = math.sin((y2 - y1) * p / 2) ** 2 + math.cos(y1 * p) * math.cos(y2 * p) * math.sin((x2 - x1) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def nearby(r, rows, geo, count=5):
    """The closest municipalities of the same MRC, or of the same region where the MRC has too few or there is none."""
    for same in (['mrc'] if r['mrc'] != 'Hors MRC' else []) + ['region']:
        near = [(km(geo, r['code'], x['code']), x) for x in rows
                if x['code'] != r['code'] and not x['flag'] and x['code'] in geo and x['region'] == r['region'] and x[same] == r[same]]
        near = sorted(((d, x) for d, x in near if d <= NEAR_KM), key=lambda t: t[0])[:count]
        if len(near) >= 3:
            return [x for _, x in near]
    return []


def value_rank(r, ranked):
    """Position by average value among the ranked municipalities of the region: (rank, how many)."""
    peers = sorted((x for x in ranked if x['region'] == r['region']), key=lambda x: -x['a24'])
    return (peers.index(r) + 1, len(peers)) if r in peers and len(peers) > 1 else None


def solid(kind):
    n17, a17, n24, a24 = kind
    return n17 >= MIN_KIND and n24 >= MIN_KIND and a17 and a24


def standout(L, r, P, years, F):
    """The one thing that sets this town apart most: new houses, condos, small rental buildings, or the sharpest year."""
    num, pc = F['num'], F['pc']
    k24, x24, n17, n24 = P['k'][2], P['x'][2], r['n15'], r['n24']
    grown = (n24 / n17 - 1) * 100
    marks = []
    if grown >= 8 and n24 - n17 >= 100:
        marks.append((grown / 8, (f'The roll lists {num(L, n24)} houses in 2024, {num(L, n24 - n17)} more than in 2017 ({pc(L, grown)}).',
                                  f'Le rôle compte {num(L, n24)} maisons en 2024, soit {num(L, n24 - n17)} de plus qu\'en 2017 ({pc(L, grown)}).')))
    if k24 / n24 >= .3:
        share = round(k24 / n24 * 100)
        marks.append((k24 / n24 / .3, (f'The roll also lists {num(L, k24)} condo units, or {share} for every 100 houses.',
                                       f'Le rôle compte aussi {num(L, k24)} condos, soit {share} pour 100 maisons.')))
    if x24 / n24 >= .12:
        share = round(x24 / n24 * 100)
        marks.append((x24 / n24 / .12, (f'The roll also lists {num(L, x24)} buildings with 2 to 5 units, or {share} for every 100 houses.',
                                        f'Le rôle compte aussi {num(L, x24)} immeubles de 2 à 5 logements, soit {share} pour 100 maisons.')))
    if marks:
        return max(marks)[1][1 if L == 'fr' else 0]
    v = [h[1] for h in P['h']]
    rise, year = max(((v[i + 1] / v[i] - 1) * 100, years[i + 1]) for i in range(len(v) - 1))
    return (f'La plus forte hausse en une seule année a été de {pc(L, rise).lstrip("+")}, en {year}.' if L == 'fr'
            else f'The sharpest one-year rise was {pc(L, rise).lstrip("+")}, in {year}.')


def local_lines(L, r, P, years, ranked, near, F):
    """Two or three sentences that hold for this town only."""
    fmt, ordn = F['fmt'], F['ordn']
    name, out = r['name'], []
    pos = value_rank(r, ranked)
    if pos:
        k, n = pos
        if L == 'fr':
            here = at(name)[0].upper() + at(name)[1:]
            where = f'{n} municipalités classées dans la région administrative {r["region"]}'
            out.append(f'{here}, la valeur moyenne des maisons ' + (f'est la plus élevée des {where}.' if k == 1 else f'est la plus basse des {where}.' if k == n
                                                                    else f'occupe le {ordn(L, k)} rang parmi les {where}.'))
        else:
            where = f'of the {n} municipalities compared in the {r["region"]} region'
            out.append(f'The average house value in {name} is the highest {where}.' if k == 1 else f'The average house value in {name} is the lowest {where}.' if k == n
                       else f'The average house value in {name} is the {ordn(L, k)} highest {where}.' if k <= n / 2
                       else f'The average house value in {name} ranks {ordn(L, k)} {where}.')
    if near:
        lo, hi = min(near, key=lambda x: x['a24']), max(near, key=lambda x: x['a24'])
        out.append(f'À proximité, elle va de {fmt(L, lo["a24"])} {at(lo["name"])} à {fmt(L, hi["a24"])} {at(hi["name"])}.' if L == 'fr'
                   else f'Nearby, it runs from {fmt(L, lo["a24"])} in {lo["name"]} to {fmt(L, hi["a24"])} in {hi["name"]}.')
    out.append(standout(L, r, P, years, F))
    return ' '.join(out)


def kinds_table(L, r, P, F):
    """Houses, condos and buildings with 2 to 5 units: the same rows as in the interactive profile."""
    fmt, num, pc = F['fmt'], F['num'], F['pc']
    fr = L == 'fr'

    def row(label, unit, kind):
        n17, a17, n24, a24 = kind
        ok = solid(kind)
        return (f'<tr><td class="l">{label}<small>{unit}</small></td><td>{num(L, n24)}</td><td class="hide-s">{fmt(L, a17) if ok else "–"}</td>'
                f'<td>{fmt(L, a24) if ok else "–"}</td><td>{pc(L, (a24 / a17 - 1) * 100) if ok else "–"}</td></tr>')

    head = ('Type', 'Nombre, 2024', 'Moyenne, 2017', 'Moyenne, 2024', 'Variation') if fr else ('Type', 'Number, 2024', 'Average, 2017', 'Average, 2024', 'Change')
    body = (row('Maisons unifamiliales' if fr else 'Single-family houses', 'Excluant les condos' if fr else 'Excluding condos', (r['n15'], r['a15'], r['n24'], r['a24']))
            + row('Condos', 'Par unité' if fr else 'Per unit', P['k'])
            + row('Immeubles de 2 à 5 logements' if fr else 'Buildings with 2 to 5 units', 'Par immeuble' if fr else 'Per building', P['x']))
    note = ('Une moyenne n\'est affichée que s\'il y a au moins 10 propriétés de ce type en 2017 et en 2024.' if fr
            else 'An average is shown only where there are at least 10 properties of that type in 2017 and in 2024.')
    return (f'<div class="scroll"><table><thead><tr><th class="l">{head[0]}</th><th>{head[1]}</th><th class="hide-s">{head[2]}</th><th>{head[3]}</th><th>{head[4]}</th></tr></thead>'
            f'<tbody>{body}</tbody></table></div><p class="note">{note}</p>')


def near_table(L, r, near, link, F, E, kind):
    """This town beside the closest ones, highest average first."""
    fmt, pc = F['fmt'], F['pc']
    fr = L == 'fr'
    lines = ''
    for x in sorted([r] + near, key=lambda x: -x['a24']):
        name = f'<b>{E(x["name"])}</b>' if x is r else f'<a href="{link(x)}">{E(x["name"])}</a>'
        lines += f'<tr><td class="l">{name}<small>{E(kind(x))}</small></td><td>{fmt(L, x["a24"])}</td><td>{pc(L, x["pct"])}</td></tr>'
    head = ('Municipalité', 'Moyenne, 2024', 'Depuis 2017') if fr else ('Municipality', 'Average, 2024', 'Since 2017')
    if r['mrc'] != 'Hors MRC' and all(x['mrc'] == r['mrc'] for x in near):
        note = f'Les municipalités les plus proches dans la même MRC ({r["mrc"]}).' if fr else f'The closest municipalities in the same MRC ({r["mrc"]}).'
    else:
        note = f'Les municipalités les plus proches dans la région administrative {r["region"]}.' if fr else f'The closest municipalities in the {r["region"]} region.'
    note += ' Celles de moins de 100 maisons sont exclues.' if fr else ' Those with fewer than 100 houses are left out.'
    return (f'<div class="scroll"><table><thead><tr><th class="l">{head[0]}</th><th>{head[1]}</th><th>{head[2]}</th></tr></thead><tbody>{lines}</tbody></table></div>'
            f'<p class="note">{E(note)}</p>')


def kind_questions(L, r, P, F):
    """Questions on condos and small rental buildings, only where the averages are solid."""
    fmt, num, pc = F['fmt'], F['num'], F['pc']
    fr, name, out = L == 'fr', r['name'], []
    for kind, q_en, a_en, q_fr, a_fr in (
        (P['k'], f'What is the average condo value in {name}?', 'the average condo unit', f'Quelle est la valeur moyenne d\'un condo {at(name)}?', 'le condo moyen'),
        (P['x'], f'What is the average value of a duplex to fiveplex in {name}?', 'the average building with 2 to 5 units', f'Quelle est la valeur moyenne d\'un immeuble de 2 à 5 logements {at(name)}?', 'l\'immeuble moyen de 2 à 5 logements'),
    ):
        if not solid(kind):
            continue
        n17, a17, n24, a24 = kind
        ch = pc(L, (a24 / a17 - 1) * 100)
        if fr:
            out.append((q_fr, f'En 2024, {a_fr} {at(name)} était évalué à {fmt(L, a24)}, contre {fmt(L, a17)} en 2017 ({ch}). Le rôle en compte {num(L, n24)}. Il s\'agit d\'une valeur d\'évaluation, et non d\'un prix de vente.'))
        else:
            out.append((q_en, f'In 2024 {a_en} in {name} was assessed at {fmt(L, a24)}, against {fmt(L, a17)} in 2017 ({ch}). The roll lists {num(L, n24)}. This is an assessed value, not a sale price.'))
    return out


def boroughs_table(L, MTL, F, E):
    """Montréal only: its 19 boroughs, as on the interactive page."""
    fmt, pc = F['fmt'], F['pc']
    fr = L == 'fr'
    rows = ''.join(f'<tr><td class="l">{E(n)}</td><td>{fmt(L, a)}</td><td>{fmt(L, b)}</td><td>{pc(L, g)}</td></tr>'
                   for n, a, b, g, t in sorted((m for m in MTL if m[4] == 'B'), key=lambda m: -m[2]))
    note = ('La province présente Montréal comme une seule ville. Ici, les maisons de son rôle sont regroupées par arrondissement, avec la même méthode.' if fr
            else "The province reports Montréal as one city. Here the houses on its roll are grouped by borough, with the same method.")
    return (f'<div class="scroll"><table><thead><tr><th class="l">{"Arrondissement" if fr else "Borough"}</th><th>2017</th><th>2024</th><th>{"Variation" if fr else "Change"}</th></tr></thead>'
            f'<tbody>{rows}</tbody></table></div><p class="note">{note}</p>')
