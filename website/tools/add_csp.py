"""Give every page of the finished site its list of allowed sources (a content security policy).

The browser then refuses anything that isn't on the list: a script added to a page,
a script from another site, a form or a request that sends data somewhere else.
GitHub Pages can't send security headers, so the list goes in each page as a <meta>.

It runs on the copy that is about to be published, never on the source pages, so the
list always matches what each page really contains.

It stops the publish when a page holds something the list would block, because that page
would break for visitors. An outside script, frame, picture or font can also set cookies:
tell Thierry, and update the privacy policy, before allowing one here.

Usage: python3 add_csp.py <site folder>
"""
import base64
import hashlib
import pathlib
import re
import sys
from html.parser import HTMLParser

SIGNUP = 'https://80a2a42c.sibforms.com'   # Brevo, the only outside address the pages send anything to

RULES = [
    ('default-src', "'none'"),
    ('script-src', "'self'"),               # plus the fingerprint of each script written in the page
    ('style-src', "'self' 'unsafe-inline'"),
    ('img-src', "'self' data:"),
    ('font-src', "'self'"),
    ('connect-src', f"'self' {SIGNUP}"),
    ('form-action', "'self'"),
    ('base-uri', "'none'"),
]
CHARSET = re.compile(r'<meta charset="utf-8">', re.I)
DATA_TYPES = {'application/ld+json', 'application/json'}
LOADS = {'script': 'src', 'img': 'src', 'iframe': 'src', 'source': 'src', 'video': 'src', 'audio': 'src',
         'embed': 'src', 'object': 'data', 'form': 'action'}


class Page(HTMLParser):
    """Collects the scripts written in a page, and anything the rules would block."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.scripts, self.problems, self._open = [], [], None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for name, value in attrs:
            if name.startswith('on'):
                self.problems.append(f'<{tag}> has an {name}="..." attribute; put it in a script instead')
            if name in ('href', 'src', 'action') and re.match(r'\s*javascript:', value or '', re.I):
                self.problems.append(f'<{tag}> has a javascript: address')
        url = a.get(LOADS.get(tag, ''), '') or (a.get('href', '') if tag == 'link' and a.get('rel') in ('stylesheet', 'preload', 'icon') else '')
        if re.match(r'(https?:)?//', url or ''):
            self.problems.append(f'<{tag}> loads from another site: {url}')
        if tag in ('iframe', 'embed', 'object', 'video', 'audio', 'base'):
            self.problems.append(f'<{tag}> is not on the list of allowed things')
        if tag == 'script' and 'src' not in a and (a.get('type') or '') not in DATA_TYPES:
            self._open = []

    handle_startendtag = handle_starttag

    def handle_data(self, data):
        if self._open is not None:
            self._open.append(data)

    def handle_endtag(self, tag):
        if tag == 'script' and self._open is not None:
            self.scripts.append(''.join(self._open))
            self._open = None


def policy(scripts):
    prints = sorted({"'sha256-" + base64.b64encode(hashlib.sha256(s.encode('utf-8')).digest()).decode() + "'" for s in scripts})
    return '; '.join(f'{name} ' + ' '.join([value] + (prints if name == 'script-src' else [])) for name, value in RULES)


def add(text):
    """The page with its policy, and the list of problems found."""
    page = Page()
    page.feed(text)
    page.close()
    problems = page.problems
    if 'http-equiv="Content-Security-Policy"' in text:
        return text, problems + ['already has a policy']
    if len(CHARSET.findall(text[:400])) != 1:
        return text, problems + ['no <meta charset="utf-8"> near the top']
    return CHARSET.sub(lambda m: f'{m[0]}\n<meta http-equiv="Content-Security-Policy" content="{policy(page.scripts)}">', text, count=1), problems


def main(site):
    pages = sorted(p for p in pathlib.Path(site).rglob('*.html'))
    done, found = {}, []
    for p in pages:
        done[p], problems = add(p.read_text(encoding='utf-8'))
        found += [f'{p.relative_to(site).as_posix()}: {x}' for x in problems]
    if not pages:
        found.append('no pages found')
    for line in found[:20]:
        print(line)
    print(f'{len(pages)} pages, {len(found)} problems')
    if found:
        return 1
    for p, text in done.items():
        p.write_text(text, encoding='utf-8', newline='\n')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
