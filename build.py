"""Builds the page from the tables in data/, and the small files that the embedded charts read.

  python3 build.py                 writes site/index.html, site/c/*.csv, sitemap, robots
  python3 build.py --preview FILE  writes one self-contained page to FILE, for checking before it goes live
"""
import base64, csv, datetime as dt, html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, 'data'); SITE = os.path.join(HERE, 'site')
CFG = json.load(open(os.path.join(HERE, 'config.json')))
URL = CFG['url']
SEG = {'price': ['CHF <200', 'CHF 200-500', 'CHF 500-3,000', 'CHF >3,000'],
       'material': ['Precious metals', 'Bimetallic', 'Steel', 'Other metals', 'Other materials'],
       'movement': ['Mechanical', 'Quartz']}
MK = ['USA', 'China', 'Hong Kong', 'Japan', 'United Kingdom', 'Singapore', 'France', 'UAE', 'Germany', 'Italy']
MONTHS = 'January February March April May June July August September October November December'.split()


def read(name):
    with open(os.path.join(DATA, name), newline='') as f: return list(csv.DictReader(f))


def month_name(ym): y, m = ym.split('-'); return f'{MONTHS[int(m) - 1]} {y}'
def day_name(d): d = dt.date.fromisoformat(d); return f'{d.day} {MONTHS[d.month - 1]} {d.year}'


state = json.load(open(os.path.join(DATA, 'state.json'))); latest = state['latest']; LY, LM = map(int, latest.split('-'))
due = [d for d, mon in state.get('schedule', []) if dt.datetime.strptime(mon, '%B %Y').strftime('%Y-%m') > latest]
next_due = min(due) if due else ''

# ---- shape the tables
start = 2013 * 12; end = LY * 12 + LM - 1; N = end - start + 1
wm = {}
for r in read('watches_monthly.csv'):
    i = int(r['year']) * 12 + int(r['month']) - 1 - start
    wm.setdefault(r['breakdown'], {}).setdefault(r['segment'], [None] * N)[i] = [float(r['value_mil_chf']), float(r['units_thousand'])]
mm = {}
for r in read('markets_monthly.csv'):
    if r['breakdown'] == 'market':
        i = int(r['year']) * 12 + int(r['month']) - 1 - start
        mm.setdefault(r['area'], [None] * N)[i] = float(r['value_mil_chf'])
for k, d in list(wm.items()) + [('markets', mm)]:
    for s, v in d.items():
        if None in v: raise SystemExit(f'{k} / {s}: a month is missing')
wy = {}
for r in read('watches_yearly.csv'):
    wy.setdefault(r['breakdown'], {}).setdefault(r['segment'], {})[int(r['year'])] = [float(r['value_mil_chf']), float(r['units_thousand'])]
my = {}
for r in read('markets_yearly.csv'): my.setdefault(r['area'], {})[int(r['year'])] = float(r['value_mil_chf'])
tot = [[int(r['year']), float(r['total_value_mil_chf']), float(r['watches_thousand']), float(r['watches_value_mil_chf'])] for r in read('totals_yearly.csv')]
for Y in range(2013, LY + (LM == 12)):   # any full year the federation has not added its own yearly row for yet
    a = (Y - 2013) * 12
    for k, d in wm.items():
        for s, v in d.items(): wy[k][s].setdefault(Y, [round(sum(x[j] for x in v[a:a + 12]), 1) for j in (0, 1)])
    for s, v in mm.items(): my.setdefault(s, {}).setdefault(Y, round(sum(v[a:a + 12]), 1))
    if Y not in [t[0] for t in tot]: tot.append([Y, my['World'][Y], wy['price']['All watches'][Y][1], wy['price']['All watches'][Y][0]])
px = {'cpi': {}, 'fx': {}}
for r in read('prices_monthly.csv'):
    for k, c in (('cpi', 'swiss_consumer_prices'), ('fx', 'francs_per_dollar')): px[k].setdefault(int(r['year']), []).append(float(r[c]))
cc = read('watches_by_country_customs.csv'); cc_last = list(cc[0])[-1]

last12 = lambda a, j=0, back=0: sum((x[j] if isinstance(x, list) else x) for x in a[N - 12 - back:N - back])
W = wm['price']['All watches']
v12, v12p = last12(mm['World']), last12(mm['World'], back=12)
u12, u12p = last12(W, 1), last12(W, 1, 12)
p12 = last12(W, 0) * 1000 / u12
first = tot[0]; p0 = first[3] * 1000 / first[2]
best_v = max(sum(mm['World'][i - 12:i]) for i in range(12, N + 1))
best_u_y = max(tot, key=lambda t: t[2])
mv, mvp = mm['World'][-1], mm['World'][-13]; mu, mup = W[-1][1], W[-13][1]
pct = lambda a, b: 100 * (a / b - 1)
sgn = lambda x: f'{"+" if x > 0 else "−" if x < 0 else ""}{abs(x):.1f}%'
updown = lambda x: f'{"up" if x >= 0 else "down"} {abs(x):.1f}%'

# ---- the words and boxes at the top. Long comparisons use full calendar years; this year is compared with the same months of last year
FULL = LM == 12; LF = LY if FULL else LY - 1; tF = next(t for t in tot if t[0] == LF)
ytd = lambda a, y, j=0: sum((x[j] if isinstance(x, list) else x) for x in a[(y - 2013) * 12:(y - 2013) * 12 + LM])
span = 'January' if LM == 1 else f'January to {MONTHS[LM - 1]}'
uy, uyp, vy, vyp = ytd(W, LY, 1), ytd(W, LY - 1, 1), ytd(mm['World'], LY), ytd(mm['World'], LY - 1)
py, pyp = ytd(W, LY) * 1000 / uy, ytd(W, LY - 1) * 1000 / uyp
same = {y: ytd(W, y, 1) for y in range(2013, LY + 1)}; rank = sorted(same.values(), reverse=True).index(uy) + 1; top = max(same, key=same.get)
P4 = {s: (ytd(wm['price'][s], LY, 1), ytd(wm['price'][s], LY)) for s in SEG['price']}
hi_u, hi_v = (100 * P4['CHF >3,000'][j] / sum(x[j] for x in P4.values()) for j in (0, 1))
ordinal = lambda n: f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
headline = f'{tF[1] / first[1]:.1f} times the money, {abs(pct(tF[2], first[2])):.0f}% {"fewer" if tF[2] < first[2] else "more"} watches'
standfirst = (f'That is {LF} against 2000. Switzerland exported {first[2] / 1000:.1f} million watches back then and {tF[2] / 1000:.1f} million in {LF}, '
              f'while the value of its watch exports went from CHF {first[1] / 1000:.1f}bn to CHF {tF[1] / 1000:.1f}bn.')
du, dv = pct(uy, uyp), pct(vy, vyp); so_far = f'in {LY}' if FULL else 'in January' if LM == 1 else f'so far, {span}'; than = str(LY - 1) if FULL else f'the same month{"s" if LM > 1 else ""} of {LY - 1}'
lead = f'{LY} {"was" if FULL else "is"} ' + (f'ahead of {LY - 1}' if du > 0 and dv > 0 else f'behind {LY - 1}' if du < 0 and dv < 0 else 'mixed')
low = rank > len(same) / 2
points = [
    (lead, f'{uy / 1000:.1f} million watches {so_far}, {updown(du)} on {than}. By value it {"was" if FULL else "is"} CHF {vy / 1000:.1f}bn, {updown(dv)}.'),
    ('The number of watches is still low' if low else 'The number of watches is holding up',
     (f'It {"was" if FULL else "is"} the best of the last {len(same)} years.' if rank == 1 else f'It {"was" if FULL else "is"} only' if low else f'It {"was" if FULL else "is"}') + ('' if rank == 1 else f' the {ordinal(rank)} best {"year" if FULL else span} of the last {len(same)}, {abs(pct(uy, same[top])):.0f}% below {top}.')),
    ('Most of the money comes from a few expensive watches', f'The ones over CHF 3,000 are {hi_u:.0f}% of the watches and {hi_v:.0f}% of the money.'),
]
points_html = ''.join(f'<li><b>{html.escape(a)}.</b> {html.escape(c)}</li>' for a, c in points)
us, usp = mm['USA'][-1], mm['USA'][-13]; ex = pct(mv - us, mvp - usp); m_ex = f' ({updown(ex)} without the US)' if abs(ex - pct(mv, mvp)) >= 2 else ''
alone = (f'{month_name(latest)} alone', f'CHF {mv / 1000:.2f}bn', f'{updown(pct(mv, mvp))} on {month_name(f"{LY - 1}-{LM:02d}")}{m_ex}. Watches: {mu / 1000:.2f}m, {updown(pct(mu, mup))}')
label = str(LY) if FULL else f'{LY}, {span}'
sets = {
    'cal': [(f'Watches exported, {label}', f'{uy / 1000:.1f}m', f'{updown(du)} on {than}'),
            (f'Export value, {label}', f'CHF {vy / 1000:.1f}bn', f'{updown(dv)} on {than}. Includes parts and movements'),
            (f'Average export price, {label}', f'CHF {py:,.0f}', f'{updown(pct(py, pyp))} on {than}. Before the shop adds its margin'), alone],
    'l12': [('Watches exported, last 12 months', f'{u12 / 1000:.1f}m', f'{updown(pct(u12, u12p))} on the 12 months before'),
            ('Export value, last 12 months', f'CHF {v12 / 1000:.1f}bn', f'{updown(pct(v12, v12p))} on the 12 months before. Includes parts and movements'),
            ('Average export price, last 12 months', f'CHF {p12:,.0f}', f'CHF {p0:,.0f} in 2000. Before the shop adds its margin'), alone]}
box = lambda t: ''.join(f'<div class="tile"><span class="tl">{html.escape(a)}</span><span class="tv">{html.escape(x)}</span><span class="td">{html.escape(c)}</span></div>' for a, x, c in t)
tiles_html = f'<div class="tiles" data-basis="cal">{box(sets["cal"])}</div>' + ('' if FULL else f'<div class="tiles" data-basis="l12" hidden>{box(sets["l12"])}</div>')
columns_cal = 'Every column is a calendar year.' if FULL else f'Every column is a calendar year. The orange one is {LY} so far, and the darker part of the others is {span}, so you can compare like with like. Monthly figures start in 2013.'
columns_l12 = f'Every column is a calendar year, except the last one in orange, which covers the 12 months to {month_name(latest)}.'
columns_html = f'<p class="intro" data-basis="cal">{columns_cal}</p>' + ('' if FULL else f'<p class="intro" data-basis="l12" hidden>{columns_l12}</p>')

# ---- small files for the embedded charts: one per chart, always at the same address
os.makedirs(os.path.join(SITE, 'c'), exist_ok=True)


def feed(name, head, rows):
    with open(os.path.join(SITE, 'c', name + '.csv'), 'w', newline='') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(head); w.writerows(rows)


NAMES = {'CHF <200': 'Under CHF 200', 'CHF 200-500': 'CHF 200 to 500', 'CHF 500-3,000': 'CHF 500 to 3,000', 'CHF >3,000': 'Over CHF 3,000'}
roll = lambda a, i, j=None: sum((x if j is None else x[j]) for x in a[i - 11:i + 1])
# the last column: the 12 months to the latest month, which replaces the calendar year when that month is December
LAST = f'to {MONTHS[LM - 1][:3]} {LY}'; years = [t for t in tot if not (LM == 12 and t[0] == LY)]
month = lambda i: f'{(start + i) // 12}-{(start + i) % 12 + 1:02d}-01'
feed('value', ['Year', 'CHF billion'], [[t[0], round(t[1] / 1000, 2)] for t in years] + [[LAST, round(v12 / 1000, 2)]])
feed('watches', ['Year', 'Million watches'], [[t[0], round(t[2] / 1000, 2)] for t in years] + [[LAST, round(u12 / 1000, 2)]])
feed('average', ['Year', 'CHF'], [[t[0], round(t[3] * 1000 / t[2])] for t in years] + [[LAST, round(p12)]])
P = wm['price']
for name, j in (('share-watches', 1), ('share-value', 0)):
    sh = lambda s, i: 100 * roll(P[s], i, j) / roll(P['All watches'], i, j)
    feed(name, ['Month'] + [NAMES[s] for s in SEG['price']], [[month(i)] + [round(sh(s, i) - sh(s, 11), 2) for s in SEG['price']] for i in range(11, N)])
big = ['USA', 'China', 'Hong Kong', 'Japan', 'United Kingdom']
ms = lambda a, i: 100 * roll(mm[a], i) / roll(mm['World'], i)
feed('share-markets', ['Month'] + big, [[month(i)] + [round(ms(a, i) - ms(a, 11), 2) for a in big] for i in range(11, N)])

page = open(os.path.join(HERE, 'template.html'), encoding='utf8').read().replace('__CHARTS__', open(os.path.join(HERE, 'charts.js'), encoding='utf8').read())
D = {'latest': latest, 'start': 2013, 'n': N, 'seg': SEG, 'mk': MK, 'tot': tot, 'wm': wm, 'wy': wy, 'mm': mm, 'my': my, 'px': px, 'cc': [list(r.values()) for r in cc], 'ccHead': list(cc[0]), 'long': [[int(r['year']), float(r['watches_and_movements_million'])] for r in read('long_run.csv')], 'url': URL, 'note': CFG.get('market_note', '')}
jsonld = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': 'Swiss watch exports in charts', 'url': URL, 'dateModified': state['updated'],
          'description': 'Swiss watch exports by value and number of watches: by price, metal, movement and market. Yearly since 2000, monthly since January 2013.',
          'publisher': {'@type': 'Organization', 'name': 'ScrewDownCrown', 'url': 'https://www.screwdowncrown.com'}}
sub = {'__TITLE__': f'Swiss Watch Exports to {month_name(latest)}: Every Chart · SDC', '__DESC__': html.escape(f'Swiss watch exports in charts, updated every month: value, number of watches, price, metal, movement and market since 2000. Latest: {month_name(latest)}.'),
       '__URL__': URL, '__LATEST__': month_name(latest), '__COLUMNS__': columns_html, '__POINTS__': points_html, '__UPDATED__': day_name(state['updated']), '__NEXT__': f' · next figures due {day_name(next_due)}' if next_due else '',
       '__HEADLINE__': headline, '__STANDFIRST__': html.escape(standfirst), '__TILES__': tiles_html, '__CREDIT__': CFG.get('credit_html', ''),
       '__CCLAST__': html.escape(cc_last), '__JSONLD__': json.dumps(jsonld), '__ANALYTICS__': CFG.get('analytics_html', ''), '__DATA__': base64.b64encode(json.dumps(D, separators=(',', ':')).encode()).decode()}
for k, v in sub.items(): page = page.replace(k, v)
if len(sys.argv) > 2 and sys.argv[1] == '--preview':
    b64 = lambda p, t: f'data:{t};base64,' + base64.b64encode(open(os.path.join(SITE, p), 'rb').read()).decode()
    page = page.replace('/brand/sdc-exports.svg', b64('brand/sdc-exports.svg', 'image/svg+xml')).replace('href="/brand/favicon.svg"', f'href="{b64("brand/favicon.svg", "image/svg+xml")}"')
    open(sys.argv[2], 'w', encoding='utf8').write(page)
else:
    open(os.path.join(SITE, 'index.html'), 'w', encoding='utf8').write(page)
    open(os.path.join(SITE, 'sitemap.xml'), 'w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{URL}</loc><lastmod>{state["updated"]}</lastmod></url></urlset>\n')
    bots = 'GPTBot CCBot Google-Extended ClaudeBot anthropic-ai Bytespider meta-externalagent Applebot-Extended cohere-ai'.split()
    open(os.path.join(SITE, 'robots.txt'), 'w').write(''.join(f'User-agent: {b}\nDisallow: /\n\n' for b in bots) + f'User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n')
print(headline); print(standfirst); [print(' *', *t) for t in points]; [print(' |', *t) for v in sets.values() for t in v]; print('next due', next_due)
