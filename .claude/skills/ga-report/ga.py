#!/usr/bin/env python3
"""Pull GA4 data for the games in this repo, as tab-separated tables.

Standard library only. Auth: an OAuth token from gcloud (never printed).

  ga.py check                      # auth, property and custom dimensions OK?
  ga.py games    [--days N]        # every game side by side
  ga.py pulse GAME [--days N]      # the full picture of one game, against the N days before
  ga.py events   [--days N]        # event counts by name
  ga.py retry    [--days N]        # Endless deaths, retries, retry rate (by app_version if registered)
  ga.py blocks   [--days N]        # run_end count by mode and floor (where runs end)
  ga.py daily    [--days N]        # Daily starts/ends by rule, shares
  ga.py users    [--days N]        # users, sessions, runs per session, by date
  ga.py raw --dims a,b --metrics x,y [--event NAME] [--days N] [--limit N]

Config (env vars or config.json next to this file):
  GA_PROPERTY_ID   numeric GA4 property id (Admin > Property details), not the G- id
  GA_QUOTA_PROJECT Google Cloud project with the Analytics Data API enabled
                   (default: gcloud's current project)
  GA_TOKEN_CMD     command that prints an access token
                   (default: gcloud auth application-default print-access-token)
"""

import argparse
import functools
import json
import os
import shlex
import subprocess
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
API = 'https://analyticsdata.googleapis.com/v1beta/properties/{pid}:{method}'

SITE = '/game/'  # the games live at <site>/game/<folder>/


def games():
    """What to ask of each game: folder name -> funnel, step and ask (see games.json)."""
    with open(os.path.join(HERE, 'games.json')) as f:
        return json.load(f)


def wanted_dims():
    """Event parameters that must be registered as custom dimensions (event scope) in GA4
    before they can be queried. Registration is not retroactive. GA allows 50 a property."""
    out = ['app_version']
    for g in games().values():
        for p in g.get('step', [])[1:] + [p for a in g['ask'] for p in a[2]]:
            if p not in out:
                out.append(p)
    return out


WANTED_METRICS = ['run_seconds']


def config():
    cfg = {}
    path = os.path.join(HERE, 'config.json')
    if os.path.exists(path):
        with open(path) as f:
            cfg = json.load(f)
    pid = os.environ.get('GA_PROPERTY_ID') or cfg.get('property_id')
    if not pid:
        sys.exit('No property id. Set GA_PROPERTY_ID or put {"property_id": "123..."} '
                 f'in {path}. Find it in GA4: Admin > Property details.')
    quota = os.environ.get('GA_QUOTA_PROJECT') or cfg.get('quota_project') or gcloud_project()
    token_cmd = os.environ.get('GA_TOKEN_CMD') or cfg.get('token_cmd') \
        or 'gcloud auth application-default print-access-token'
    return str(pid), quota, token_cmd


def gcloud_project():
    try:
        out = subprocess.run(['gcloud', 'config', 'get-value', 'project'],
                             capture_output=True, text=True, timeout=30).stdout.strip()
        return out or None
    except (OSError, subprocess.TimeoutExpired):
        return None


@functools.lru_cache(maxsize=1)
def token(cmd):
    r = subprocess.run(shlex.split(cmd), capture_output=True, text=True, timeout=60)
    if r.returncode != 0 or not r.stdout.strip():
        sys.exit('Could not get an access token. gcloud said:\n  ' + r.stderr.strip()[-600:]
                 + '\nSee Setup in SKILL.md.')
    return r.stdout.strip()


def call(method, body=None, http='POST'):
    pid, quota, token_cmd = config()
    url = API.format(pid=pid, method=method) if method != 'metadata' \
        else f'https://analyticsdata.googleapis.com/v1beta/properties/{pid}/metadata'
    headers = {'Authorization': f'Bearer {token(token_cmd)}', 'Content-Type': 'application/json'}
    if quota:
        headers['x-goog-user-project'] = quota
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=http)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as e:
        try:
            msg = json.load(e).get('error', {}).get('message', '')
        except ValueError:
            msg = ''
        hint = {
            401: 'Token rejected. Log in again (see `ga.py check`).',
            403: 'No access. Check the token has analytics.readonly scope, your Google account '
                 'can view the property, and the Analytics Data API is enabled on the quota project.',
            400: 'Bad request: often a custom dimension that is not registered yet (run `ga.py check`).',
        }.get(e.code, '')
        sys.exit(f'GA API error {e.code}: {msg}\n{hint}')


def report(dims, metrics, days, event=None, limit=1000, order_dim=None):
    body = {
        'dateRanges': [{'startDate': f'{days}daysAgo', 'endDate': 'today'}],
        'dimensions': [{'name': d} for d in dims],
        'metrics': [{'name': m} for m in metrics],
        'limit': limit,
        'keepEmptyRows': False,
    }
    if event:
        names = event.split(',')
        body['dimensionFilter'] = {'filter': {
            'fieldName': 'eventName',
            'inListFilter': {'values': names},
        }}
    if order_dim:
        body['orderBys'] = [{'dimension': {'dimensionName': order_dim, 'orderType': 'NUMERIC'}}]
    res = call('runReport', body)
    rows = [[v['value'] for v in r.get('dimensionValues', [])]
            + [v['value'] for v in r.get('metricValues', [])] for r in res.get('rows', [])]
    meta = res.get('metadata', {})
    if meta.get('subjectToThresholding'):
        print('# note: GA applied data thresholds (small user counts hidden). '
              'Turning off Google signals avoids this.', file=sys.stderr)
    return dims + metrics, rows


def show(header, rows):
    print('\t'.join(header))
    for r in rows:
        print('\t'.join(r))
    if not rows:
        print('# no rows', file=sys.stderr)


def registered():
    meta = call('metadata', http='GET')
    dims = {d['apiName'] for d in meta.get('dimensions', [])}
    mets = {m['apiName'] for m in meta.get('metrics', [])}
    return dims, mets


def has_dim(name, dims):
    return f'customEvent:{name}' in dims


def cmd_check(_):
    pid, quota, _cmd = config()
    print(f'property\t{pid}\nquota_project\t{quota or "(none)"}')
    dims, mets = registered()
    print('auth\tok')
    for d in wanted_dims():
        print(f'dimension\t{d}\t{"registered" if has_dim(d, dims) else "MISSING"}')
    for m in WANTED_METRICS:
        print(f'metric\t{m}\t{"registered" if f"customEvent:{m}" in mets else "MISSING"}')
    print('# Register missing ones in GA4: Admin > Custom definitions > Create custom dimension '
          '(scope: Event, parameter name as above). Data only counts from registration day.',
          file=sys.stderr)


def cmd_events(a):
    show(*report(['eventName'], ['eventCount', 'totalUsers'], a.days))


def cmd_retry(a):
    dims, _ = registered()
    split = [d for d in ('app_version', 'mode') if has_dim(d, dims)]
    header, rows = report([f'customEvent:{d}' for d in split] + ['eventName'], ['eventCount'],
                          a.days, event='run_end,retry')
    # Pivot: one row per (app_version, mode) with deaths, retries and rate.
    # retry has no mode param (only Endless can retry), so it joins on app_version.
    table = {}
    for r in rows:
        key = dict(zip(split, r[:len(split)]))
        name, count = r[len(split)], int(r[-1])
        ver = key.get('app_version', 'all')
        if name == 'run_end' and key.get('mode', 'endless') == 'endless':
            table.setdefault(ver, [0, 0])[0] += count
        elif name == 'retry':
            table.setdefault(ver, [0, 0])[1] += count
    out = []
    for ver, (deaths, retries) in sorted(table.items()):
        rate = f'{retries / deaths:.0%}' if deaths else '-'
        out.append([ver, str(deaths), str(retries), rate])
    show(['app_version', 'endless_deaths', 'retries', 'retry_rate'], out)
    if 'mode' not in split:
        print('# note: mode not registered, so deaths include Daily runs', file=sys.stderr)


def cmd_blocks(a):
    dims, _ = registered()
    want = [d for d in ('mode', 'floor') if has_dim(d, dims)]
    if 'floor' not in want:
        sys.exit('floor is not registered as a custom dimension (run `ga.py check`).')
    show(*report([f'customEvent:{d}' for d in want], ['eventCount'], a.days,
                 event='run_end', order_dim='customEvent:floor'))


def cmd_daily(a):
    dims, _ = registered()
    extra = ['customEvent:rule'] if has_dim('rule', dims) else []
    show(*report(['eventName'] + extra, ['eventCount', 'totalUsers'], a.days,
                 event='daily_start,daily_end,share_copy'))


def cmd_users(a):
    header, rows = report(['date'], ['activeUsers', 'newUsers', 'sessions'], a.days, order_dim='date')
    _, runs = report(['date', 'eventName'], ['eventCount'], a.days, event='run_start')
    by_date = {r[0]: int(r[2]) for r in runs}
    out = []
    for d, users, new, sessions in rows:
        n = by_date.get(d, 0)
        per = f'{n / int(sessions):.1f}' if int(sessions) else '-'
        out.append([d, users, new, sessions, str(n), per])
    show(['date', 'active_users', 'new_users', 'sessions', 'runs', 'runs_per_session'], out)


# ---- one game at a time. Filtering by page path works for every event, registered or not.

def span(days, back=0):
    """The last N full days, or the N before those. Today is left out: it is not over yet."""
    return {'startDate': f'{days * (back + 1)}daysAgo', 'endDate': f'{days * back + 1}daysAgo'}


def ask(game, dims, metrics, when, event=None, limit=25):
    parts = [{'filter': {'fieldName': 'pagePath', 'stringFilter':
              {'matchType': 'BEGINS_WITH', 'value': f'{SITE}{game}/'}}}]
    if event:
        parts.append({'filter': {'fieldName': 'eventName', 'stringFilter': {'value': event}}})
    res = call('runReport', {
        'dateRanges': [when], 'dimensions': [{'name': d} for d in dims],
        'metrics': [{'name': m} for m in metrics], 'limit': limit,
        'dimensionFilter': {'andGroup': {'expressions': parts}},
        'orderBys': [{'metric': {'metricName': metrics[0]}, 'desc': True}]})
    hidden = res.get('metadata', {}).get('subjectToThresholding', False)
    return [[v['value'] for v in r.get('dimensionValues', [])]
            + [float(v['value']) for v in r.get('metricValues', [])]
            for r in res.get('rows', [])], hidden


def likely(k, n):
    """A share as 'k/n = x% (lo-hi%)', where lo-hi is the 95% Wilson range."""
    if not n:
        return '-'
    k = min(k, n)
    p, z = k / n, 1.96
    mid, half = p + z * z / (2 * n), z * (p * (1 - p) / n + z * z / (4 * n * n)) ** .5
    lo, hi = ((mid + d * half) / (1 + z * z / n) for d in (-1, 1))
    return f'{k:.0f}/{n:.0f} = {p:.0%} ({max(lo, 0):.0%}-{min(hi, 1):.0%})'


def change(now, was):
    return 'new' if now and not was else '-' if not was else f'{(now - was) / was:+.0%}'


def size(n):
    return ('NOBODY YET' if not n else 'TOO FEW to judge, only look for bugs' if n < 20
            else 'HUNCHES only' if n < 100 else 'enough for big differences')


TOP = ['activeUsers', 'newUsers', 'sessions', 'userEngagementDuration']


def cmd_games(a):
    names = list(games())
    jobs = [(g, b) for g in names for b in (0, 1)]
    with ThreadPoolExecutor(4) as pool:
        got = list(pool.map(lambda j: ask(j[0], [], TOP, span(a.days, j[1]))[0], jobs))
    at = {j: (r[0] if r else [0] * 4) for j, r in zip(jobs, got)}
    rows = []
    for g in sorted(names, key=lambda g: -at[g, 0][0]):
        n, w = at[g, 0], at[g, 1]
        rows.append([g, f'{n[0]:.0f}', change(n[0], w[0]), f'{n[1]:.0f}', f'{n[2]:.0f}',
                     f'{n[3] / n[0] / 60:.1f}' if n[0] else '-', size(n[0])])
    print(f'# last {a.days} full days, against the {a.days} before')
    show(['game', 'players', 'change', 'new', 'sessions', 'minutes_each', 'sample'], rows)


def cmd_pulse(a):
    G = games().get(a.game)
    if not G:
        sys.exit(f'Unknown game {a.game}. Known: {", ".join(games())}. Add new ones to games.json.')
    dims, _ = registered()
    now, was = span(a.days), span(a.days, 1)
    jobs = {
        'top': ([], TOP, now), 'top0': ([], TOP, was),
        'day': (['date'], ['activeUsers', 'newUsers', 'sessions'], now, None, 400),
        'src': (['sessionSourceMedium'], ['activeUsers', 'sessions'], now, None, 10),
        'dev': (['deviceCategory', 'operatingSystem'], ['activeUsers'], now, None, 8),
        'ret': (['newVsReturning'], ['activeUsers', 'sessions'], now),
        'ev': (['eventName'], ['totalUsers', 'eventCount'], now, None, 200),
        'ev0': (['eventName'], ['totalUsers', 'eventCount'], was, None, 200),
    }
    missing = []
    if has_dim('app_version', dims):
        jobs['ver'] = (['customEvent:app_version', 'eventName'], ['totalUsers', 'eventCount'], now, None, 400)
    else:
        missing.append(('app_version', 'Did a release help?'))
    if 'step' in G:
        ev, p = G['step']
        if has_dim(p, dims):
            jobs['step'] = ([f'customEvent:{p}'], ['totalUsers'], now, ev, 40)
        else:
            missing.append((p, 'What do new players reach, step by step?'))
    for n, (why, ev, ps) in enumerate(G['ask']):
        gone = [p for p in ps if not has_dim(p, dims)]
        if gone:
            missing += [(p, why) for p in gone]
        else:
            jobs[n] = ([f'customEvent:{p}' for p in ps], ['eventCount', 'totalUsers'], now, ev, 15)
    with ThreadPoolExecutor(5) as pool:
        got = dict(zip(jobs, pool.map(lambda j: ask(a.game, *j), jobs.values())))
    R = {k: v[0] for k, v in got.items()}
    top, top0 = (R[k][0] if R[k] else [0] * 4 for k in ('top', 'top0'))
    people = top[0]

    def table(title, header, rows):
        if rows:
            print(f'\n## {title}')
            show(header, rows)

    def whole(rows):
        return [[f'{c:.0f}' if isinstance(c, float) else c or '(none)' for c in r] for r in rows]

    print(f'# {a.game}: last {a.days} full days, against the {a.days} before\n'
          f'# sample: {people:.0f} players, {size(people)}')
    if any(h for _, h in got.values()):
        print('# GA hid some small counts (thresholding)')
    each, each0 = (t[3] / t[0] / 60 if t[0] else 0 for t in (top, top0))
    table('Audience', ['what', 'now', 'before', 'change'],
          [[w, f'{n:.0f}', f'{o:.0f}', change(n, o)] for w, n, o in
           zip(['players', 'new players', 'sessions'], top, top0)]
          + [['minutes each', f'{each:.1f}', f'{each0:.1f}', change(each, each0)]])
    table('By day', ['date', 'players', 'new', 'sessions'], whole(sorted(R['day'])[-31:]))
    table('New or returning', ['type', 'players', 'sessions'], whole(R['ret']))
    table('Where from', ['source', 'players', 'sessions'], whole(R['src']))
    table('Devices', ['device', 'system', 'players'], whole(R['dev']))
    ev, ev0 = ({r[0]: r[1:] for r in R[k]} for k in ('ev', 'ev0'))
    table('How many players ever do this (not a strict order)', ['event', 'players = share (likely range)', 'times each', 'players before'],
          [[e, likely(ev.get(e, [0])[0], people), f'{ev[e][1] / ev[e][0]:.1f}' if ev.get(e, [0])[0] else '-',
            f'{ev0.get(e, [0])[0]:.0f}'] for e in G['funnel']])
    if 'step' in R:
        first = max((r[1] for r in R['step']), default=0)
        table('First times, for players who began in this period', ['step', 'players = share of the top step'],
              [[r[0], likely(r[1], first)] for r in R['step']])
    if 'ver' in R:
        # Shares are of the players on that version who sent any event at all.
        by = {}
        for v, e, u, _ in R['ver']:
            by.setdefault(v, {})[e] = u
        by = {v: d for v, d in by.items() if v not in ('', '(not set)')}
        table('By version', ['version', 'players (at least)'] + G['funnel'],
              [[v, f'{max(d.values()):.0f}'] + [likely(d.get(e, 0), max(d.values())) for e in G['funnel']]
               for v, d in sorted(by.items())])
    for n, (why, e, ps) in enumerate(G['ask']):
        if n in R:
            table(f'{why} [{e}]', ps + ['times', 'players'], whole(R[n]))
    table('Everything else they did', ['event', 'players', 'times'],
          whole([[e, *c] for e, c in ev.items() if e not in G['funnel']])[:40])
    if missing:
        table('Cannot answer yet: register these in GA (data only counts from that day)', ['parameter', 'question'],
              [list(m) for m in dict.fromkeys(missing)])


def cmd_raw(a):
    show(*report(a.dims.split(','), a.metrics.split(','), a.days, event=a.event, limit=a.limit))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    for name, fn in [('check', cmd_check), ('events', cmd_events), ('retry', cmd_retry),
                     ('blocks', cmd_blocks), ('daily', cmd_daily), ('users', cmd_users),
                     ('games', cmd_games), ('pulse', cmd_pulse),
                     ('raw', cmd_raw)]:
        s = sub.add_parser(name)
        s.add_argument('--days', type=int, default=30, help='look back this many days (default 30)')
        s.set_defaults(fn=fn)
        if name == 'pulse':
            s.add_argument('game', help='folder name, e.g. climb-and-punishment')
        if name == 'raw':
            s.add_argument('--dims', required=True, help='e.g. date,eventName,customEvent:floor')
            s.add_argument('--metrics', required=True, help='e.g. eventCount,totalUsers')
            s.add_argument('--event', help='only these event names, comma separated')
            s.add_argument('--limit', type=int, default=1000)
    a = p.parse_args()
    a.fn(a)


if __name__ == '__main__':
    main()
