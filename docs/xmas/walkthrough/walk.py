# First walkthrough, 12/13 to 12/20. Run from the repo root: python3 -I docs/xmas/walkthrough/walk.py
import sys, json, subprocess, os
sys.dont_write_bytecode = True
sys.path.insert(0, 'docs/xmas/walkthrough'); from lib import *
from concurrent.futures import ThreadPoolExecutor
SHOTS = '/tmp/track-verify/walkthrough'; WEB = 'http://localhost:6260'
ad, al, bo = players()
X = '/xmas'
fails = []; n = 0
def ok(cond, what, detail=''):
    global n; n += 1
    print(('  pass  ' if cond else '  FAIL  ') + what + ('' if cond else f'   << {str(detail)[:400]}'))
    if not cond: fails.append(what)
def A(p): st, j = ad('GET', X + '/admin/' + p); assert st == 200, p; return j
words = {w['date']: w for w in A('words')['words']}
conns = {c['id']: c for c in A('connections')['puzzles']}
snows = {s['date']: s for s in A('snowflakes')['puzzles']}
star = A('tag-puzzles')['puzzles'][0]
step = next(c for c in A('game')['clues'] if c['kind'] == 'step')
myst = {m['id']: m for m in A('mysteries')['puzzles']}
gift = next(g for g in A('gifts')['gifts'] if g['status'] == 'under_tree' and g['publicId'])
right = next(t for t in star['tags'] if t['correct']); wrongs = [t for t in star['tags'] if not t['correct']]
known = {al.uid: set(), bo.uid: set()}

def strings(x):
    if isinstance(x, str): yield x
    elif isinstance(x, dict):
        for k, v in x.items():
            if k != 'taunts': yield from strings(v)
    elif isinstance(x, list):
        for v in x: yield from strings(v)
def get(p, path): return p('GET', X + path)
def sweep(p, today, label):
    """Read every player page; anything not yet earned must be absent."""
    k = known[p.uid]; got = {}
    paths = ['/game', '/words', '/connections', '/snowflakes', '/calendar', '/scans', '/presents', '/leaderboard', '/boards', '/phase', '/system']
    paths += [f'/words/{d}' for d in words] + [f'/connections/{i}' for i in conns] + [f'/snowflakes/{d}' for d in snows]
    paths += [f'/calendar/{d}' for d in words] + [f'/solved/{i}' for i in myst]
    bad = []
    for path in paths:
        st, j = get(p, path); got[path] = (st, j)
        if st >= 500: bad.append((path, st))
        s = set(strings(j)); blob = '\n'.join(s)
        def hidden(key, text, exact=False):
            if key not in k and text and ((text in s) if exact else (text in blob)): bad.append((path, key, text[:60]))
        for d, w in words.items():
            hidden(('word', d), w['unlock'])
            if path == f'/words/{d}': hidden(('word', d), w['word'], True)
        for i, c in conns.items():
            hidden(('conn', i), c['unlock'])
            if path == f'/connections/{i}':
                for g in c['groups']: hidden(('conn', i), g['name'], True)
        for d, sn in snows.items():
            hidden(('snow', d), sn['unlock'])
            if path == f'/snowflakes/{d}':
                for w in sn['words']: hidden(('snow', d), w, True)
        for i, m in myst.items(): hidden(('mystery', i), m['name'])
        hidden(('star',), right['message']); hidden(('star',), step['prompt']); hidden(('step',), step['text'])
        if path == '/game': hidden(('step',), step['answer'])
    for d in words:
        if d > today and got[f'/words/{d}'][0] != 404: bad.append((d, 'future password', got[f'/words/{d}'][0]))
    for i, c in conns.items():
        if c['releaseDate'] > today and got[f'/connections/{i}'][0] != 404: bad.append((i, 'future connections'))
    for d in snows:
        if d > today and got[f'/snowflakes/{d}'][0] != 404: bad.append((d, 'future snowflake'))
    for i in myst:
        if (got[f'/solved/{i}'][0] == 200) != (('mystery', i) in k): bad.append((f'/solved/{i}', got[f'/solved/{i}'][0]))
    ok(not bad, f'{p.name}: nothing hidden shows ({label}, {len(paths)} calls)', bad)
def day(d):
    print(f'\n== {d}'); st, j = ad('PUT', X + '/admin/dev/today', {'date': d}); assert st == 200 and j['date'] == d
def solve_word(p, d):
    st, j = p('POST', X + f'/words/{d}/guesses', {'guess': words[d]['word']})
    ok(st in (200, 201) and j['puzzle']['solved'] and j['puzzle']['clue'] == words[d]['unlock'], f'{p.name}: password {d} solved, gives its clue', (st, j)); known[p.uid].add(('word', d))
def solve_conn(p, i):
    for g in conns[i]['groups']: st, j = p('POST', X + f'/connections/{i}/guesses', {'words': g['words']})
    ok(st == 201 and j['puzzle']['solved'] and j['puzzle']['clue'] == conns[i]['unlock'], f"{p.name}: Connections {conns[i]['releaseDate']} solved, gives its clue", (st, j)); known[p.uid].add(('conn', i))
def solve_snow(p, d):
    for w in snows[d]['words']: st, j = p('POST', X + f'/snowflakes/{d}/guesses', {'word': w})
    ok(st == 200 and j['puzzle']['solved'] and j['puzzle']['unlock'] == snows[d]['unlock'], f'{p.name}: Snowflake {d} solved, gives its clue', (st, j)); known[p.uid].add(('snow', d))
def game(p): return get(p, '/game')[1]
def rec(p): return {(r['source'], r['id']) for r in game(p)['received']}
def moved(p, i):
    """A solved puzzle: its earned clues are on its page and off the open list."""
    mine = {(c['source'], c['id']) for c in myst[i]['clues']}
    ok(any(s['id'] == i and s['name'] == myst[i]['name'] for s in game(p)['solved']), f"{p.name}: Puzzle {i} listed as solved", game(p)['solved'])
    ok(not (rec(p) & mine), f'{p.name}: Puzzle {i} clues left the clue list', rec(p) & mine)
    st, j = get(p, f'/solved/{i}'); blob = '\n'.join(strings(j))
    def text(c):
        s = c['source']
        if s == 'word': k, t = next((('word', d), w['unlock']) for d, w in words.items() if w['id'] == c['id'])
        elif s == 'connections': k, t = ('conn', c['id']), conns[c['id']]['unlock']
        elif s == 'snowflake': d = f"{str(c['id'])[:4]}-{str(c['id'])[4:6]}-{str(c['id'])[6:]}"; k, t = ('snow', d), snows[d]['unlock']
        else: k, t = ('star',), right['message']
        return k, t
    want = [text(c) for c in myst[i]['clues']]
    ok(st == 200 and all((t in blob) == (k in known[p.uid]) for k, t in want), f'{p.name}: Puzzle {i} page has exactly its earned clues', [(k, t in blob) for k, t in want])
def scan_star(p, t): return p('POST', X + f"/clue-tags/{t['publicId']}")
def browser(p, name, path):
    js = "async page => { await page.goto('%s'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(400); await page.screenshot({ path: '%s', fullPage: true }); return 'shot' }" % (WEB + path, f'{SHOTS}/{name}.png')
    out = subprocess.run(['playwright-cli', f'-s={p.name}', 'run-code', js], cwd=SHOTS, capture_output=True, text=True).stdout
    assert '"shot"' in out, out
def save(name): subprocess.run(['docs/xmas/walkthrough/copy.sh', 'save', name], check=True, capture_output=True)

def signin(p):
    def run(*a): return subprocess.run(['playwright-cli', f'-s={p.name}', *a], cwd=SHOTS, capture_output=True, text=True).stdout
    run('open', WEB + '/login'); run('resize', '390', '844')
    out = run('run-code', "async page => { await page.context().clearCookies(); await page.goto('%s/login'); await page.getByLabel('Email address').fill('%s@example.com'); await page.getByLabel('Password').fill('%s'); await page.getByRole('button', { name: 'Sign in' }).click(); await page.waitForURL(u => !u.pathname.includes('login')); return 'signed in' }" % (WEB, p.name, p.name))
    assert 'signed in' in out, out
os.makedirs(SHOTS, exist_ok=True)
with ThreadPoolExecutor() as pool: list(pool.map(signin, (al, bo)))
for p in (al, bo): st, _ = ad('POST', X + '/admin/dev/reset', {'who': p.uid, 'what': 'all'}); assert st == 200

day('2026-12-13'); sweep(al, '2026-12-13', 'fresh'); solve_word(al, '2026-12-13'); solve_conn(al, 2)
for g in ['house', 'mouse', 'bread', 'chair', 'table', 'plant']: st, j = bo('POST', X + '/words/2026-12-13/guesses', {'guess': g})
ok(j.get('puzzle', {}).get('over') and not j['puzzle']['solved'] and j['puzzle']['clue'] is None, 'bob: failed password gives no clue', (st, j)); sweep(bo, '2026-12-13', 'failed password')
st, j = bo('POST', X + '/words/2026-12-13/retry'); ok(st in (200, 201), 'bob: can try the failed password again', (st, j)); solve_word(bo, '2026-12-13')
for d in ['2026-12-14', '2026-12-15', '2026-12-16']: day(d); solve_word(al, d); solve_word(bo, d)
solve_conn(al, 3)
ok(len(rec(al)) >= 5 and not game(al)['solved'], 'alice: clues waiting, no puzzle solved yet', game(al)); sweep(al, '2026-12-16', 'before registering'); browser(al, '1216-alice-clues-before', '/hunt')
st, j = al('POST', X + '/scans', {'publicId': gift['publicId']}); ok(st == 201, 'alice: registers a present', (st, j)); known[al.uid].add(('mystery', 1)); moved(al, 1)
ok(not game(bo)['solved'], "bob: Alice's present solves nothing for Bob", game(bo)['solved']); sweep(bo, '2026-12-16', 'after Alice registers')
browser(al, '1216-alice-clues-after', '/hunt'); browser(al, '1216-alice-puzzle1', '/solved/1'); save('after-12-16')

day('2026-12-17'); solve_word(al, '2026-12-17'); sweep(al, '2026-12-17', 'done'); browser(al, '1217-alice-home', '/'); save('after-12-17')
day('2026-12-18'); solve_word(al, '2026-12-18'); solve_snow(al, '2026-12-18')
a, b = scan_star(al, right), scan_star(al, wrongs[0]); ok(a == b and a[1]['result'] == 'early', 'alice: a star the day before says the same locked message, right or wrong', (a, b)); sweep(al, '2026-12-18', 'early star'); save('after-12-18')

day('2026-12-19')
rs = [scan_star(al, t) for t in star['tags']]; ok(all(r == rs[0] for r in rs) and rs[0][1]['result'] == 'early', 'alice: before Connections all five stars say the same', rs)
sweep(al, '2026-12-19', 'before Connections'); browser(al, '1219-alice-star-locked', f"/c/{right['publicId']}")
solve_word(al, '2026-12-19'); solve_conn(al, 4); solve_snow(al, '2026-12-19')
ok(scan_star(bo, right)[1]['result'] == 'early', "bob: Alice's Connections does not open the stars for Bob", scan_star(bo, right)); sweep(al, '2026-12-19', 'star not scanned')
st, j = bo('POST', X + f"/game/clues/{step['id']}/answer", {'answer': 'matrix'}); ok(st == 404, 'bob: an answer sent before Puzzle 2 is refused', (st, j))
st, j = scan_star(al, right); ok(j.get('result') == 'right' and j.get('message') == right['message'], 'alice: the stripes star is right', (st, j)); known[al.uid] |= {('star',), ('mystery', 2)}; moved(al, 2)
g = game(al); ok(any(c['id'] == step['id'] and c['state'] != 'unlocked' for c in g['clues']), 'alice: the question opens at once', g['clues']); ok(('tag', star['id']) in rec(al), "alice: the star's message is kept as a clue", rec(al)); sweep(al, '2026-12-19', 'question open')
browser(al, '1219-alice-star-right', f"/c/{right['publicId']}"); browser(al, '1219-alice-clues', '/hunt'); browser(al, '1219-alice-puzzle2', '/solved/2')
# Bob: fails Connections, tries again, then wrong stars
gs = conns[4]['groups']
for k in range(4): st, j = bo('POST', X + '/connections/4/guesses', {'words': [gs[x]['words'][k] for x in range(4)]})
ok(j.get('puzzle', {}).get('failed') and j['puzzle']['clue'] is None, 'bob: four mistakes fail the Connections, with no clue', (st, j)); ok(scan_star(bo, right)[1]['result'] == 'early', 'bob: stars stay locked after a failed Connections')
st, j = bo('POST', X + '/connections/4/retry'); ok(st == 201, 'bob: can try the Connections again', (st, j)); solve_conn(bo, 4)
before = rec(bo)
for t in wrongs: st, j = scan_star(bo, t); ok(j.get('result') == 'wrong' and t['message'] in j['message'], f"bob: the {t['label']} star is wrong, with its own taunt", (st, j))
ok(rec(bo) == before and not game(bo)['clues'] and not game(bo)['solved'], 'bob: wrong stars open nothing and are not kept', game(bo)); sweep(bo, '2026-12-19', 'after wrong stars')
browser(bo, '1219-bob-star-wrong', f"/c/{wrongs[0]['publicId']}"); browser(bo, '1219-bob-clues', '/hunt'); save('after-12-19')

day('2026-12-20'); sweep(al, '2026-12-20', 'morning'); sweep(bo, '2026-12-20', 'morning'); browser(al, '1220-alice-home', '/')
for p in (al, bo): solve_word(p, '2026-12-20'); solve_conn(p, 6); solve_snow(p, '2026-12-20')
ok(not game(bo)['clues'], "bob: plays Sunday's games without the star and sees no question", game(bo)['clues']); sweep(bo, '2026-12-20', 'games done, no star')
browser(al, '1220-alice-question', '/hunt')
def answer(p, a): return p('POST', X + f"/game/clues/{step['id']}/answer", {'answer': a})
st, j = answer(al, 'The Matrix'); ok(st == 200 and j['correct'], "alice: 'The Matrix' is accepted", (st, j)); known[al.uid] |= {('step',), ('mystery', 3)}; moved(al, 3)
ok(step['text'] in '\n'.join(strings([game(al), get(al, '/solved/3')[1]])), "alice: gets ELF's Agent Smith message"); ok(not any(s['id'] == 3 for s in game(bo)['solved']), "bob: Alice's answer solves nothing for Bob"); sweep(al, '2026-12-20', 'all done'); sweep(bo, '2026-12-20', 'after Alice finishes')
st, j = scan_star(bo, right); ok(j.get('result') == 'right', 'bob: finds the star late', (st, j)); known[bo.uid] |= {('star',), ('mystery', 2)}; moved(bo, 2)
st, j = answer(bo, 'terminator'); ok(st == 200 and j['correct'] is False, 'bob: a wrong answer is refused', (st, j)); sweep(bo, '2026-12-20', 'wrong answer')
browser(bo, '1220-bob-question', '/hunt')
out = subprocess.run(['playwright-cli', '-s=bob', 'run-code', "async page => { const b = page.getByRole('textbox'); await b.fill('Matrix'); await b.press('Enter'); await page.getByText('Answer: the matrix').waitFor({ timeout: 5000 }); return 'accepted' }"], cwd=SHOTS, capture_output=True, text=True).stdout
ok('"accepted"' in out, "bob: 'Matrix', typed in the browser, is accepted", out); known[bo.uid] |= {('step',), ('mystery', 3)}; moved(bo, 3); sweep(bo, '2026-12-20', 'all done')
browser(al, '1220-alice-clues-done', '/hunt'); browser(al, '1220-alice-puzzle3', '/solved/3'); browser(al, '1220-alice-sunday', '/day/2026-12-20'); browser(bo, '1220-bob-home', '/'); save('after-12-20')
print(f'\n{n - len(fails)} of {n} passed'); [print('FAILED:', f) for f in fails]
