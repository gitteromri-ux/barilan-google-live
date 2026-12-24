#!/usr/bin/env python3
"""Builds data.json for the Bar-Ilan Google live dashboard.
Google Ads numbers: public read-only CSV export of the feed sheet (filled by a script inside the Google Ads account).
Site numbers: PostHog query API (needs POSTHOG_KEY). If a source is unavailable, the last saved block is kept."""
import csv, io, json, os, re, sys, urllib.request, datetime
SHEET = '1x0yFDoAQf5MMpSLcAFbgM2QlX-U-db13__1SAEyho0k'
GIDS = {'meta': 1168179093, 'campaign_daily': 679243783, 'campaign_hourly': 1502561399, 'adgroup_daily': 1366079454,
        'search_terms_daily': 1933622797, 'keywords_daily': 1240807433, 'adgroups': 1299384187}
RENAME = {'segments_date': 'date', 'segments_hour': 'hour', 'campaign_id': 'campaign_id', 'campaign_name': 'campaign_name',
          'campaign_status': 'campaign_status', 'campaign_bidding_strategy_type': 'bid_strategy',
          'campaign_budget_amount_micros': 'budget_micros', 'ad_group_id': 'ad_group_id', 'ad_group_name': 'ad_group_name',
          'ad_group_status': 'ad_group_status', 'search_term_view_search_term': 'search_term',
          'ad_group_criterion_keyword_text': 'keyword', 'ad_group_criterion_keyword_match_type': 'match_type',
          'metrics_impressions': 'impressions', 'metrics_clicks': 'clicks', 'metrics_cost_micros': 'cost_micros',
          'metrics_conversions': 'conversions', 'metrics_search_impression_share': 'search_is'}
NUM = {'impressions', 'clicks', 'cost_micros', 'conversions', 'budget_micros', 'hour'}
def get(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {'User-Agent': 'barilan-dash'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')
def num(v):
    try:
        return float(str(v).replace(',', '').replace('%', '') or 0)
    except ValueError:
        return 0.0
def tab(name):
    txt = get('https://docs.google.com/spreadsheets/d/%s/export?format=csv&gid=%d' % (SHEET, GIDS[name]))
    rows = list(csv.reader(io.StringIO(txt)))
    if not rows:
        return []
    if name == 'meta':
        return rows
    head = [RENAME.get(re.sub('[^a-z0-9]+', '_', h.strip().lower()).strip('_'), re.sub('[^a-z0-9]+', '_', h.strip().lower()).strip('_')) for h in rows[0]]
    out = []
    for r in rows[1:]:
        if not any(c.strip() for c in r):
            continue
        d = {}
        for k, v in zip(head, r):
            d[k] = num(v) if k in NUM else v.strip()
        out.append(d)
    return out
def google():
    meta = {r[0]: r[1] for r in tab('meta') if len(r) > 1 and r[0]}
    if not meta.get('updated'):
        return None
    g = {'updated': meta.get('updated'), 'source': meta.get('source', 'Google Ads account script'), 'timezone': meta.get('timezone', 'Asia/Jerusalem')}
    for t in ['campaign_daily', 'campaign_hourly', 'adgroup_daily', 'search_terms_daily', 'keywords_daily', 'adgroups']:
        g[t] = tab(t)
    return g
def site_from_api(key, queries):
    out = {}
    for name, q in queries.items():
        body = json.dumps({'query': {'kind': 'HogQLQuery', 'query': q}}).encode()
        j = json.loads(get('https://us.posthog.com/api/projects/819927/query/', body, {'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'}))
        out[name] = {'columns': j['columns'], 'results': j['results']}
    return out
def to_dicts(block):
    return [dict(zip(block['columns'], [str(x) if x is not None else '' for x in row])) for row in block['results']]
def main():
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, 'data.json')
    old = json.load(open(path)) if os.path.exists(path) else {}
    queries = json.load(open(os.path.join(here, 'queries.json')))
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=2))).strftime('%Y-%m-%dT%H:%M:%S')
    data = {'site': old.get('site'), 'google': old.get('google')}
    raw = None
    if len(sys.argv) > 2 and sys.argv[1] == '--site-seed':
        raw = json.load(open(sys.argv[2]))
    elif os.environ.get('POSTHOG_KEY'):
        try:
            raw = site_from_api(os.environ['POSTHOG_KEY'], queries)
        except Exception as e:
            print('site source failed:', e)
    if raw:
        s = {k: to_dicts(v) for k, v in raw.items()}
        s['updated'] = now
        data['site'] = s
    try:
        g = google()
        if g:
            data['google'] = g
    except Exception as e:
        print('google source failed:', e)
    if json.dumps(data, sort_keys=True) != json.dumps({'site': old.get('site'), 'google': old.get('google')}, sort_keys=True):
        data['generated'] = now
        json.dump(data, open(path, 'w'), separators=(',', ':'))
        print('data.json updated', now)
    else:
        print('no change')
if __name__ == '__main__':
    main()
