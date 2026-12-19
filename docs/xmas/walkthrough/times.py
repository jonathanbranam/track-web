# The moments that matter: 6 AM, and sharing with the family from 12/23.
# First: copy.sh restore after-12-19 (made by walk.py). Run from the repo root.
import sys, json, time
sys.dont_write_bytecode = True
sys.path.insert(0, 'docs/xmas/walkthrough'); from lib import *
ad, al, bo = players(); X = '/xmas'; fails = []; n = 0
def ok(cond, what, detail=''):
    global n; n += 1
    print(('  pass  ' if cond else '  FAIL  ') + what + ('' if cond else f'   << {json.dumps(detail)[:500]}'))
    if not cond: fails.append(what)
def at(date, t):
    """The xmas day and time. A time before 06:00 is the next calendar morning."""
    st, j = ad('PUT', X + '/admin/dev/today', {'date': date, 'time': t}); assert st == 200, j
    print(f'\n== day {date}, {t}')
def get(p, path): return p('GET', X + path)
def A(p): return get(ad, '/admin/' + p)[1]
words = {w['date']: w for w in A('words')['words']}
conn = next(c for c in A('connections')['puzzles'] if c['releaseDate'] == '2026-12-20')
star = A('tag-puzzles')['puzzles'][0]; right = next(t for t in star['tags'] if t['correct']); wrong = next(t for t in star['tags'] if not t['correct'])
step = next(c for c in A('game')['clues'] if c['kind'] == 'step')
def sunday(p): return [get(p, u)[0] for u in ('/words/2026-12-20', f"/connections/{conn['id']}", '/snowflakes/2026-12-20')]
def today(p): return get(p, '/calendar')[1]['today']
def scan(p, t): return p('POST', X + f"/clue-tags/{t['publicId']}")[1]['result']
def strings(x):
    if isinstance(x, str): yield x
    elif isinstance(x, (dict, list)):
        for v in (x.values() if isinstance(x, dict) else x): yield from strings(v)
def has(p, text): return any(text in s for s in strings(get(p, '/game')[1]))
def solved(p): return [s['id'] for s in get(p, '/game')[1]['solved']]

print('-- The star opens at 6 AM on 12/19 (Bob has solved its Connections)')
at('2026-12-18', '05:59'); ok(scan(bo, wrong) == 'early', '5:59 AM 12/19: the stars are locked'); ok(today(bo) == '2026-12-18', 'the calendar still says 12/18')
at('2026-12-19', '06:00'); ok(scan(bo, wrong) == 'wrong', '6:00 AM 12/19: the stars are open'); ok(today(bo) == '2026-12-19', 'the calendar says 12/19')

print("\n-- Sunday's games open by themselves, with the clock running")
at('2026-12-19', '05:59'); t0 = time.time()
for p in (al, bo): ok(sunday(p) == [404] * 3, f"{p.name}: 5:59 AM 12/20, Sunday's games are closed", sunday(p))
ok(today(al) == '2026-12-19', 'the calendar still says 12/19')
seen = None
while time.time() - t0 < 65:
    if sunday(al) == [200] * 3: seen = time.time() - t0; break
    time.sleep(1)
ok(seen is not None and seen > 50, f'alice: they open within the minute, not before ({seen and round(seen)} s)', seen)
ok(sunday(bo) == [200] * 3 and today(al) == '2026-12-20', 'bob too, and the calendar says 12/20', (sunday(bo), today(al)))

w17 = words['2026-12-17']['unlock']; w20 = words['2026-12-20']['unlock']
share_from = A('game')['settings']['shareFrom']
if share_from == '2026-12-23':
    print('\n-- Sharing begins at 6 AM on 12/23, after 7 minutes')
    at('2026-12-22', '12:00'); ok(has(al, w17) and has(al, right['message']), 'Alice has both clues to share')
    ok(not has(bo, w17) and not has(bo, right['message']), "12/22: Bob has none of Alice's clues"); before = solved(bo)
    at('2026-12-22', '05:59'); ok(not has(bo, w17), '5:59 AM 12/23: still none')
    at('2026-12-23', '06:06'); ok(not has(bo, w17), '6:06 AM: still none')
    at('2026-12-23', '06:07'); ok(has(bo, w17), "6:07 AM: Alice's earlier clues reach Bob"); ok(has(bo, right['message']), "the star's message reaches Bob")
    g = get(bo, '/game')[1]
    ok(not any(c['id'] == step['id'] for c in g['clues']) and not has(bo, step['prompt']), "the question stays closed for Bob, who has not found the star himself (the spec's rule)", g['clues'])
    print('  note  puzzles Bob has solved before and after sharing:', before, solved(bo))
    at('2026-12-23', '12:00'); st, j = al('POST', X + '/words/2026-12-20/guesses', {'guess': words['2026-12-20']['word']}); ok(st in (200, 201) and j['puzzle']['solved'], 'alice: solves a password at noon on 12/23', j)
    ok(has(al, w20) and not has(bo, w20), 'Alice has its clue at once, Bob does not')
    at('2026-12-23', '12:06'); ok(not has(bo, w20), '12:06 PM: Bob still does not')
    at('2026-12-23', '12:08'); ok(has(bo, w20), '12:08 PM: Bob has it')
    w = get(bo, '/words/2026-12-20')[1]['puzzle']; ok(not w['solved'] and words['2026-12-20']['word'] not in json.dumps({k: v for k, v in w.items() if k != 'taunts'}), 'the password itself is not given away, and Bob can still play it', w)
else:
    print(f'\n-- Sharing is off (it starts {share_from})')
    ok(share_from > '2026-12-25', 'sharing starts after Christmas', share_from); ok(has(al, w17) and has(al, right['message']), 'Alice has clues that could be shared')
    for d in ('2026-12-23', '2026-12-24', '2026-12-25'):
        at(d, '12:00'); ok(not has(bo, w17) and not has(bo, right['message']), f"{d}: Bob has none of Alice's clues")
ad('DELETE', X + '/admin/dev/today')
print(f'\n{n - len(fails)} of {n} passed'); [print('FAILED:', f) for f in fails]
