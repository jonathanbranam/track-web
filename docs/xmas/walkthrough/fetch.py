"""Save one site's xmas content as JSON files. Only GET requests.

  python3 -I docs/xmas/walkthrough/fetch.py <name> <site address> <key file>

Files go to .agent-instance/walkthrough/content/<name>/ (not in git). The key is an
admin API key, best made with --read-only. It is read from the file and never printed.
"""
import json, os, re, shutil, sys, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

# Not `finale`: that GET can move the game night on. `finale/games` only reads.
AREAS = ['system', 'taunts', 'calendar', 'mysteries', 'tag-puzzles', 'clue-tags', 'connections', 'words',
         'snowflakes', 'game', 'finale/games', 'players', 'easier', 'type-code', 'gifts']
CONTENT = Path(__file__).resolve().parents[3] / '.agent-instance/walkthrough/content'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None  # the key must not follow a redirect to another address


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    name, site, key_file = sys.argv[1:]
    if not re.fullmatch(r'[A-Za-z0-9_-]+', name):
        sys.exit('name: letters, digits, _ and - only')
    url = urllib.parse.urlsplit(site)
    if url.scheme != 'https' and url.hostname not in ('localhost', '127.0.0.1'):
        sys.exit('use https, so the key is not sent in the clear')
    key = Path(key_file).read_text().strip()
    opener = urllib.request.build_opener(NoRedirect)
    got = {}
    for area in AREAS:
        req = urllib.request.Request(f'{site.rstrip("/")}/api/xmas/admin/{area}', headers={'Authorization': f'Bearer {key}'})
        try:
            with opener.open(req, timeout=30) as r:
                got[area] = json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f'{area}: refused with {e.code}. Nothing saved.')
        except (urllib.error.URLError, ValueError, OSError) as e:
            sys.exit(f'{area}: {e}. Nothing saved.')
    out = CONTENT / name
    os.umask(0o077)
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    for area, body in got.items():
        (out / f'{area.replace("/", "-")}.json').write_text(json.dumps(body, indent=1, sort_keys=True, ensure_ascii=False) + '\n')
    (out / 'fetched.json').write_text(json.dumps({'site': site, 'at': datetime.now(timezone.utc).isoformat(timespec='seconds')}) + '\n')
    print(f'{len(got)} areas saved in {out}')


main()
