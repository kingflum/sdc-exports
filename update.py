"""Fetches the newest monthly tables from the Federation of the Swiss Watch Industry and merges them in.

  python3 update.py          fetch, check, merge; prints NEW when figures changed
  python3 update.py --local FOLDER   same, from PDF files already on disk (for testing)

Every table is checked before it is used: each row must add up to its own total.
If anything looks wrong the script stops with an error and nothing is changed.
"""
import csv, datetime as dt, json, os, re, subprocess, sys, tempfile, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, 'data')
PAGE = 'https://www.fhs.swiss/eng/statistics.html'
BASE = 'https://www.fhs.swiss/eng/statistics/pdf/'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; swiss-watch-exports-charts)'}
TABLES = {
    'histo_gp': ('price', ['All watches', 'CHF <200', 'CHF 200-500', 'CHF 500-3,000', 'CHF >3,000']),
    'histo_mat': ('material', ['All watches', 'Precious metals', 'Steel', 'Bimetallic', 'Other metals', 'Other materials']),
    'histo_elec-meca': ('movement', ['All watches', 'Quartz', 'Mechanical']),
}
MARKETS = ['World', 'Hong Kong', 'USA', 'China', 'Japan', 'Italy', 'Germany', 'Singapore', 'France', 'UAE', 'United Kingdom']
REGIONS = ['World', 'Europe', 'EU (excl. UK)', 'Eastern Europe', 'Other European countries', 'Africa', 'Asia', 'Middle East',
           'Far East', 'Other Asian countries', 'America', 'North America', 'South America', 'Oceania']
MON = {m: i for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split(), 1)}
NUM = re.compile(r"-?\d{1,3}(?:[,'’]\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?")


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def rows(text):
    """Yields (year, month or None, [numbers], [has a decimal point]) for each line of a table."""
    for line in text.splitlines():
        m = re.match(r'\s*([A-Za-z]{3,4})\.?\s+(\d{2})\s+(.*)$', line)
        if m and m.group(1).lower()[:3] in MON:
            key = (2000 + int(m.group(2)), MON[m.group(1).lower()[:3]]); rest = m.group(3)
        else:
            m = re.match(r'\s*((?:19|20)\d{2})\*?\s+(.*)$', line)
            if not m: continue
            key = (int(m.group(1)), None); rest = m.group(2)
        found = NUM.findall(rest)
        yield key[0], key[1], [float(re.sub(r"[,'’]", '', x)) for x in found], ['.' in x for x in found]


def parse_watches(text, kind, segs):
    out = {}
    for y, mth, n, _ in rows(text):
        if len(n) != 2 * len(segs): continue
        units, value = n[0::2], n[1::2]           # each pair is thousands of watches, then millions of francs
        if abs(sum(value[1:]) - value[0]) > max(1.0, .002 * value[0]) or abs(sum(units[1:]) - units[0]) > 4:
            raise SystemExit(f'{kind} {y}-{mth}: the parts do not add up to the total: {n}')
        for s, v, u in zip(segs, value, units): out[(kind, s, y, mth)] = (v, u)
    return out


def parse_markets(text):
    out = {}
    for y, mth, n, _ in rows(text):
        for kind, areas in (('market', MARKETS), ('region', REGIONS)):
            if len(n) == len(areas):
                if kind == 'market' and sum(n[1:]) > n[0] + 1: raise SystemExit(f'markets {y}-{mth}: parts exceed the total: {n}')
                for a, v in zip(areas, n): out[(kind, a, y, mth)] = (v,)
    return out


def load(name, keys):
    with open(os.path.join(DATA, name), newline='') as f:
        r = csv.DictReader(f); return {tuple(int(x[k]) if k in ('year', 'month') else x[k] for k in keys): x for x in r}, r.fieldnames


def merge(name, keys, new, cols, log, edition):
    old, fields = load(name, keys)
    for k, vals in new.items():
        row = dict(zip(keys, k)); row.update({c: f'{v:.1f}' for c, v in zip(cols, vals)})
        prev = old.get(k)
        if prev is None: log.append((edition, name, *k, 'new', '', row[cols[0]]))
        elif abs(float(prev[cols[0]]) - vals[0]) > .051: log.append((edition, name, *k, 'revised', prev[cols[0]], row[cols[0]]))
        elif len(vals) == 1 or abs(float(prev[cols[1]]) - vals[1]) < .51: continue
        old[k] = row
    with open(os.path.join(DATA, name), 'w', newline='') as f:
        w = csv.DictWriter(f, fields, lineterminator='\n'); w.writeheader()
        for k in sorted(old): w.writerow({c: old[k].get(c, '') for c in fields})


def overdue(state):
    """Fails loudly, when the next figures are a week past the federation's own date."""
    nxt = [d for d, mon in state.get('schedule', []) if dt.datetime.strptime(mon, '%B %Y').strftime('%Y-%m') > state.get('latest', '')]
    if nxt and dt.date.today() > dt.date.fromisoformat(min(nxt)) + dt.timedelta(days=7):
        raise SystemExit(f'New figures were due on {min(nxt)} and have not been found. Check the federation page.')


def prices():
    """Swiss consumer prices and the dollar rate, monthly since 2000, from the Swiss National Bank. Used only for the money switch."""
    def cube(name, want):
        out = {}
        for line in get(f'https://data.snb.ch/api/cube/{name}/data/csv/en').decode('utf-8-sig').splitlines():
            p = [x.strip('"') for x in line.split(';')]
            if len(p) == len(want) + 2 and p[1:-1] == want and p[-1] and p[0] >= '2000': out[p[0]] = float(p[-1])
        return out
    cpi, fx = cube('plkopr', ['LD2010100']), cube('devkum', ['M0', 'USD1'])
    both = sorted(set(cpi) & set(fx))
    if len(both) < 300 or both[0] != '2000-01' or not all(.5 < fx[k] < 2 for k in both): raise ValueError('the Swiss National Bank series look wrong')
    with open(os.path.join(DATA, 'prices_monthly.csv'), 'w', newline='') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['year', 'month', 'swiss_consumer_prices', 'francs_per_dollar'])
        for k in both: w.writerow([int(k[:4]), int(k[5:]), f'{cpi[k]:.4f}', f'{fx[k]:.5f}'])


def main():
    local = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == '--local' else None
    state_file = os.path.join(DATA, 'state.json')
    state = json.load(open(state_file)) if os.path.exists(state_file) else {}
    names = {}
    if local:
        for f in os.listdir(local):
            m = re.match(r'(histo_[a-z-]+)_(\d{6})_a\.pdf$', f)
            if m: names[m.group(1)] = f
    else:
        html = get(PAGE).decode('utf8', 'replace')
        for stem, code in re.findall(r'(histo_[a-z-]+)_(\d{6})_a\.pdf', html): names[stem] = f'{stem}_{code}_a.pdf'
        text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html))
        due = re.findall(r'(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4}) (\d\d)/(\d\d)/(\d{4})', text)
        if due: state['schedule'] = sorted({f'{y}-{m}-{d}': f'{mon} {yr}' for mon, yr, d, m, y in due}.items())
    missing = [t for t in list(TABLES) + ['histo_marches'] if t not in names]
    if missing: raise SystemExit(f'The federation page no longer links to: {missing}. The page has probably been redesigned.')
    codes = {re.search(r'\d{6}', n).group() for n in names.values() if n.split('_2')[0] in list(TABLES) + ['histo_marches']}
    if len(codes) != 1:
        print(f'The tables are from different months ({codes}); probably mid-update. Trying again next time.'); return overdue(state)
    code = codes.pop(); edition = f'20{code[:2]}-{code[2:4]}'
    w, mk = {}, {}
    with tempfile.TemporaryDirectory() as tmp:
        for stem, fname in names.items():
            if stem not in TABLES and stem != 'histo_marches': continue
            path = os.path.join(tmp, fname)
            open(path, 'wb').write(open(os.path.join(local, fname), 'rb').read() if local else get(BASE + fname))
            text = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, check=True).stdout.decode('utf8', 'replace')
            if stem == 'histo_marches': mk.update(parse_markets(text))
            else: w.update(parse_watches(text, *TABLES[stem]))
    y, m = map(int, edition.split('-'))
    for kind, segs in TABLES.values():
        if (kind, 'All watches', y, m) not in w: raise SystemExit(f'{kind}: {edition} is missing from the new table')
    if ('market', 'World', y, m) not in mk: raise SystemExit(f'markets: {edition} is missing from the new table')
    tot = {w[(k, 'All watches', y, m)] for k, _ in TABLES.values()}
    if max(t[0] for t in tot) - min(t[0] for t in tot) > .3: raise SystemExit(f'The three watch tables disagree on the total for {edition}: {tot}')

    log = []
    merge('watches_monthly.csv', ['breakdown', 'segment', 'year', 'month'], {k: v for k, v in w.items() if k[3]}, ['value_mil_chf', 'units_thousand'], log, edition)
    merge('watches_yearly.csv', ['breakdown', 'segment', 'year'], {k[:3]: v for k, v in w.items() if not k[3]}, ['value_mil_chf', 'units_thousand'], log, edition)
    merge('markets_monthly.csv', ['breakdown', 'area', 'year', 'month'], {k: v for k, v in mk.items() if k[3]}, ['value_mil_chf'], log, edition)
    merge('markets_yearly.csv', ['year', 'area'], {(k[2], k[1]): v for k, v in mk.items() if not k[3] and k[0] == 'market'}, ['value_mil_chf'], log, edition)
    # yearly totals follow from the tables above
    t, f = load('totals_yearly.csv', ['year'])
    for (kind, s, yr, mth), v in w.items():
        if kind == 'price' and s == 'All watches' and not mth and ('market', 'World', yr, None) in mk:
            r = t.setdefault((yr,), {'year': yr, 'watches_thousand': f'{v[1]:g}'})
            r['total_value_mil_chf'] = f"{mk[('market', 'World', yr, None)][0]:.1f}"; r['watches_value_mil_chf'] = f'{v[0]:.1f}'
            if abs(float(r['watches_thousand']) - v[1]) > .6: r['watches_thousand'] = f'{v[1]:g}'
    with open(os.path.join(DATA, 'totals_yearly.csv'), 'w', newline='') as o:
        wr = csv.DictWriter(o, f, lineterminator='\n'); wr.writeheader(); [wr.writerow(t[k]) for k in sorted(t)]
    path = os.path.join(DATA, 'changes.csv'); head = not os.path.exists(path)
    with open(path, 'a', newline='') as o:
        wr = csv.writer(o, lineterminator='\n')
        if head: wr.writerow(['federation_edition', 'table', 'what', 'change', 'was', 'now'])
        for e in log: wr.writerow([e[0], e[1], ' '.join(str(x) for x in e[2:-3] if x is not None), *e[-3:]])
    state['latest'] = edition
    if log or 'updated' not in state: state['updated'] = dt.date.today().isoformat()
    json.dump(state, open(state_file, 'w'), indent=1)
    print(f'NEW {edition}: {len(log)} figures added or revised' if log else f'No change. Latest month is {edition}.')
    overdue(state)


if __name__ == '__main__':
    try: prices()
    except (OSError, ValueError) as e: print('Kept the old inflation and dollar figures:', e)
    try: main()
    except OSError as e:   # site down or unreachable: leave everything as it was and try again at the next update
        print('Could not reach the federation site:', e)
        overdue(json.load(open(os.path.join(DATA, 'state.json'))))
