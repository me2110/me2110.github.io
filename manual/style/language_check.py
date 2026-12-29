"""Check student-facing text against manual/style/ME2110_Language_and_Style_Guide.md. Adapted from the ME1670 checker.

  python3 manual/style/language_check.py <file> [<file> ...]

Reads .html, .md and .js. ERROR is a phrase the guide replaces, or a heading that does not name its topic. REVIEW is a word
that is often filler or vague, so read the sentence. Comments and styles are skipped. Exit code 1 means at least one ERROR.
It cannot judge meaning, so the read-through in the guide still applies."""
import html, re, sys

ERROR = [
    (r'\bstuff\b|\ba bunch\b|\ba lot of\b|\bsort of\b', 'name the part or give the quantity'),
    (r'(gets?|getting) (longer|shorter|bigger|smaller|weaker|stronger|faster|slower)', 'increases or decreases, with values'),
    (r'(teensy|sketch|program|library|robot|sensor) (knows?|wants?|thinks?|has no idea|sees?|does(n.t| not) (know|see))', 'say what it reads, stores or compares'),
    (r'fir(es?|ing) (the|a) solenoid', 'energize the solenoid'),
    (r'(freez|froz)\w*', 'blocks'),
    (r'lines? up\b|lined up\b', 'align'),
    (r'several things at once|side by side machines|machines side by side', 'non-blocking timing, parallel state machines'),
    (r'no matter (what|how)', 'state the condition'),
    (r'comes? from\?|where .{1,20} comes from', 'name the topic'),
    (r'needle valve', 'never shown in ME2110'),
    (r'(?<!the )(?<![\'">])#3 power switch', 'the #3 Power Switch'),
    (r'debounceInputs\(10\)', '15 ms window'),
    (r'\butiliz\w+', 'use'),
    (r'click here', 'name the control'),
    ('[\u2013\u2014]', 'no en or em dashes'),
]
REVIEW = [
    (r'\b(really|very|simply|basically|actually|easily|easy|obviously|quickly|nicely)\b', 'does it carry information?'),
    (r'\bjust\b', 'does it carry information?'),
    (r'\b(big|small|large|short|close|far|weak|strong|fast|slow)\b', 'can you give a value?'),
    (r'\b(things?|something|somehow|somewhere)\b', 'can you name it?'),
    (r'\bflickers?\b|\bjitters?\b', 'noise, or switches repeatedly?'),
    (r'\b(you|your)\b', 'imperative instead?'),
    (r'\bmiddle\b', 'midpoint, center or the terminal name?'),
    (r'\bgap\b', 'clearance, hysteresis band or leak path?'),
]
# headings name a topic: no question words, no pronoun in place of the subject
HEAD = re.compile(r"^(what|why|where|when|who|how|try|get|tell|let's)\b|\b(it|this|these)\b", re.I)
HEAD_OK = {'How a robot works'}


def lines_of(path):
    s = open(path, encoding='utf-8').read()
    blank = lambda m: '\n' * m.group(0).count('\n')
    s = re.sub(r'<style.*?</style>|<!--.*?-->', blank, s, flags=re.S)
    if path.endswith(('.html', '.js')):
        s = re.sub(r'/\*.*?\*/', blank, s, flags=re.S)
        s = re.sub(r'^\s*//.*$', '', s, flags=re.M)
    if path.endswith('.py'):
        s = re.sub(r'^\s*#.*$', '', s, flags=re.M)
        s = re.sub(r'\A\s*""".*?"""', blank, s, flags=re.S)
    s = re.sub(r'</?(b|strong|em|i|span|br)\b[^>]*>', ' ', s)
    return html.unescape(s).split('\n')


def check(path):
    out = []
    for n, l in enumerate(lines_of(path), 1):
        # code has no spaces around its words; text does
        for level, rules in (('ERROR', ERROR), ('REVIEW', REVIEW)):
            for rx, use in rules:
                flags = 0 if 'TYP' in rx else re.I
                for m in re.finditer(rx, l, flags):
                    a, b = max(0, m.start() - 35), m.end() + 35
                    ctx = l[a:b].strip()
                    if level == 'REVIEW' and not re.search(r"[a-z,'] ?" + re.escape(m.group(0)) + r'[ .,?]', ctx, re.I):
                        continue
                    out.append((level, n, m.group(0), use, ctx))
    raw = open(path, encoding='utf-8').read()
    for m in re.finditer(r'<h3[^>]*>(.*?)</h3>|data-t="([^"]*)"|<m-an[^>]* t="([^"]*)"', raw) if path.endswith('.html') else []:
        t = html.unescape(re.sub(r'<[^>]+>', '', next(x for x in m.groups() if x is not None)))
        if HEAD.search(t) and t not in HEAD_OK:
            out.append(('ERROR', raw.count('\n', 0, m.start()) + 1, t, 'a heading names its topic', t))
    return out


if __name__ == '__main__':
    bad = 0
    for p in sys.argv[1:] or sys.exit(__doc__):
        r = check(p)
        e = sum(x[0] == 'ERROR' for x in r)
        bad += e
        print(f'{p}: {e} error, {len(r) - e} review')
        for level, n, w, use, ctx in sorted(r, key=lambda x: (x[0], x[1])):
            print(f'  {level:6} line {n}: "{w}" > {use}\n         ...{ctx}...')
    sys.exit(1 if bad else 0)
