"""Compare two sets of content saved by fetch.py.

  python3 -I docs/xmas/walkthrough/compare.py <name> <name>

Things are matched by date or name, not by ID, as IDs differ between databases.
What players have done is left out. Exits 1 if any content differs. Players, presents
and star tag IDs are expected to differ, so they are listed at the end and don't count.
"""
import json, sys
from pathlib import Path

CONTENT = Path(__file__).resolve().parents[3] / '.agent-instance/walkthrough/content'
# What players have done, and lists that only fill the admin pages' menus.
HISTORY = {'players', 'used', 'played', 'opens', 'status', 'progress', 'today', 'devToday', 'stage',
           'opensAfterOptions', 'clueOptions', 'solutionOptions', 'openingLabel'}


def load(name):
    d = CONTENT / name
    if not (d / 'fetched.json').exists():
        sys.exit(f'nothing saved as {name}: run fetch.py first')
    return {f.stem: json.loads(f.read_text()) for f in d.glob('*.json')}


def keyed(items, key):
    """A list as a dict by name, so order and IDs don't matter. Repeats get #2, #3."""
    out = {}
    for item in items:
        k, n = str(key(item)), 2
        while k in out:
            k, n = f'{key(item)} #{n}', n + 1
        out[k] = item
    return out


def strip(v, *drop):
    if isinstance(v, dict):
        return {k: strip(x, *drop) for k, x in v.items() if k not in HISTORY and k not in drop}
    return [strip(x, *drop) for x in v] if isinstance(v, list) else v


def content(s):
    """The content alone, with every ID replaced by the name of what it points to."""
    names = {(o['type'], o['id']): o['label'] for a in ('game', 'tag-puzzles') for o in s[a]['opensAfterOptions']}
    gifts = {g['id']: f"{g['recipient']}: {g['note']}" for g in s['gifts']['gifts']}
    steps = {c['id']: c['label'] for c in s['game']['clues']}

    puzzles = {m['id']: m['name'] for m in s['mysteries']['puzzles']}

    def ref(x):
        return x and names.get((x['type'], x['id']), f"UNKNOWN {x['type']} {x['id']}")

    def by_id(table, i):
        return None if i is None else table.get(i, f'UNKNOWN {i}')

    def story(m):
        return strip({**m, 'solution': m['solutionLabel'], 'clues': sorted(c['label'] for c in m['clues']),
                      'opening': {**m['opening'], 'after': by_id(puzzles, m['opening'].get('after'))}}, 'id', 'solutionLabel')

    def tag_puzzle(p):
        tags = keyed(p['tags'], lambda t: t['label'])
        return strip({**p, 'opensAfter': ref(p['opensAfter']), 'tags': tags},
                     'id', 'opensAfterLabel', 'publicId', 'url', 'written')

    def step(c):
        return strip({**c, 'opensAfter': ref(c['opensAfter']), 'requiresId': by_id(steps, c['requiresId']),
                      'giftId': by_id(gifts, c['giftId']), 'opensGiftId': by_id(gifts, c['opensGiftId']),
                      'publicId': c['publicId'] is not None},
                     'id', 'opensAfterLabel', 'boxId', 'opensBoxId', 'opensPaper')

    def daily(area, field):
        rest = {k: v for k, v in s[area].items() if k != field}
        items = keyed(s[area][field], lambda p: p.get('date') or p.get('releaseDate'))
        return strip({**rest, **items}, 'id')

    return {
        'Story puzzles': {k: story(m) for k, m in keyed(s['mysteries']['puzzles'], lambda m: m['name']).items()},
        'Star puzzles': {k: tag_puzzle(p) for k, p in keyed(s['tag-puzzles']['puzzles'], lambda p: p['name']).items()},
        'Typed steps and places': {k: step(c) for k, c in keyed(s['game']['clues'], lambda c: c['label']).items()},
        'Game settings': s['game']['settings'],
        'Passwords': daily('words', 'words'),
        'Connections': daily('connections', 'puzzles'),
        'Snowflake': daily('snowflakes', 'puzzles'),
        'System': strip(s['system']),
        "Rudy's taunts": s['taunts'],
        'Calendar': s['calendar'],
        'Game night': {k: strip(g, 'id') for k, g in
                       keyed(s['finale-games']['games'], lambda g: g.get('title') or g.get('name') or g['kind']).items()},
    }


MISSING = object()


def differences(a, b, path=()):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted({*a, *b}):
            yield from differences(a.get(k, MISSING), b.get(k, MISSING), (*path, k))
    elif a is MISSING or b is MISSING or a != b:
        yield path, a, b


def show(v):
    return '(not there)' if v is MISSING else json.dumps(v, ensure_ascii=False)


def aside(s):
    switches = {}
    for area, field in (('easier', 'easier'), ('type-code', 'typeCode')):
        for p in s[area]['players']:
            switches.setdefault(p['name'], {})[field] = p[field]
    gifts = [g for g in s['gifts']['gifts'] if not g.get('retired')]
    return {
        'players': ', '.join(n + ''.join(f' ({k})' for k, on in v.items() if on) for n, v in sorted(switches.items())) or 'none',
        'presents': f'{len(gifts)} in use',
        'star tags': ', '.join(f"{t['label'] or 'no label'}={t['publicId']}{'' if t['written'] else ' (not written)'}"
                               for t in sorted(s['clue-tags']['tags'], key=lambda t: t['label'] or '')) or 'none',
    }


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    a, b = sys.argv[1:]
    sa, sb = load(a), load(b)
    for n, s in ((a, sa), (b, sb)):
        print(f"{n}: {s['fetched']['site']} at {s['fetched']['at']}")
    ca, cb = content(sa), content(sb)
    total = 0
    for area in ca:
        found = list(differences(ca[area], cb[area]))
        total += len(found)
        print(f"\n{area}: {'same' if not found else f'{len(found)} different'}")
        for path, x, y in found:
            print(f"  {' > '.join(path)}\n    {a}: {show(x)}\n    {b}: {show(y)}")
    print(f'\n{total} differences in content.\n\nExpected to differ, not counted:')
    for n, s in ((a, sa), (b, sb)):
        for k, v in aside(s).items():
            print(f'  {n} {k}: {v}')
    sys.exit(1 if total else 0)


main()
