#!/usr/bin/env python3
"""Pull GA4 data for the games in this repo, as tab-separated tables.

Standard library only. Auth: an OAuth token from gcloud (never printed).

  ga.py check                      # auth, property and custom dimensions OK?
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
import json
import os
import shlex
import subprocess
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
API = 'https://analyticsdata.googleapis.com/v1beta/properties/{pid}:{method}'

# Event parameters the games send that need registering as custom dimensions
# (event scope) in GA4 before they can be queried. Registration is not
# retroactive: data only appears from the day a dimension is registered.
WANTED_DIMS = ['game', 'mode', 'floor', 'rule', 'result', 'app_version', 'run_index', 'new_best']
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


def token(cmd):
    r = subprocess.run(shlex.split(cmd), capture_output=True, text=True, timeout=60)
    if r.returncode != 0 or not r.stdout.strip():
        sys.exit('Could not get an access token. Run:\n  gcloud auth application-default login '
                 '--scopes=https://www.googleapis.com/auth/analytics.readonly,'
                 'https://www.googleapis.com/auth/cloud-platform')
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
    for d in WANTED_DIMS:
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


def cmd_raw(a):
    show(*report(a.dims.split(','), a.metrics.split(','), a.days, event=a.event, limit=a.limit))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    for name, fn in [('check', cmd_check), ('events', cmd_events), ('retry', cmd_retry),
                     ('blocks', cmd_blocks), ('daily', cmd_daily), ('users', cmd_users),
                     ('raw', cmd_raw)]:
        s = sub.add_parser(name)
        s.add_argument('--days', type=int, default=30, help='look back this many days (default 30)')
        s.set_defaults(fn=fn)
        if name == 'raw':
            s.add_argument('--dims', required=True, help='e.g. date,eventName,customEvent:floor')
            s.add_argument('--metrics', required=True, help='e.g. eventCount,totalUsers')
            s.add_argument('--event', help='only these event names, comma separated')
            s.add_argument('--limit', type=int, default=1000)
    a = p.parse_args()
    a.fn(a)


if __name__ == '__main__':
    main()
