"""Stop a publish when any page gives Google the wrong main address.

On December 14, 2026 an old copy went live in which every page named
www.example.com as its address. This reads the finished site and fails if a
page, the sitemap or robots.txt names any address other than its own.

Usage: python3 check_addresses.py <site folder>
"""
import pathlib
import re
import sys

BASE = 'https://thierryknafo.com'


def address(path):
    """The one address a file should give, e.g. fr/index.html -> BASE/fr/."""
    return f'{BASE}/' + re.sub(r'(^|/)index\.html$', r'\1', path)


def check(site):
    site = pathlib.Path(site)
    pages = {p.relative_to(site).as_posix(): p.read_text(encoding='utf-8')
             for p in site.rglob('*.html') if 'tools' not in p.relative_to(site).parts[:1]}
    problems, public = [], set()
    if not pages:
        problems.append('no pages found')
    known = {address(name) for name in pages}
    for name, text in sorted(pages.items()):
        if 'example.com' in text:
            problems.append(f'{name}: mentions example.com')
        if re.search(r'<meta name="robots" content="[^"]*noindex', text):
            continue
        public.add(address(name))
        main = re.findall(r'<link rel="canonical" href="([^"]*)"', text)
        if main != [address(name)]:
            problems.append(f'{name}: main address is {main or "missing"}')
        others = re.findall(r'<link rel="alternate" hreflang="[^"]*" href="([^"]*)"', text)
        if address(name) not in others:
            problems.append(f'{name}: its language list leaves out the page itself')
        problems += [f'{name}: language link to a missing page, {u}' for u in others if u not in known]
    listed = set(re.findall(r'<loc>([^<]*)</loc>', (site / 'sitemap.xml').read_text(encoding='utf-8')))
    problems += [f'sitemap.xml: lists a page that is missing or hidden, {u}' for u in sorted(listed - public)]
    problems += [f'sitemap.xml: leaves out {u}' for u in sorted(public - listed)]
    if f'Sitemap: {BASE}/sitemap.xml' not in (site / 'robots.txt').read_text(encoding='utf-8').splitlines():
        problems.append('robots.txt: does not point to the site map')
    return len(pages), problems


if __name__ == '__main__':
    count, found = check(sys.argv[1])
    for line in found[:20]:
        print(line)
    print(f'{count} pages checked, {len(found)} problems')
    sys.exit(1 if found else 0)
