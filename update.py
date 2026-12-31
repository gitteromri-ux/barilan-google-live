#!/usr/bin/env python3
"""Builds data.json for the Bar-Ilan live leads dashboard (combined spend, clicks, visits, leads in Israel time)."""
import csv, io, json, os, re, sys, urllib.request, urllib.parse, datetime
from zoneinfo import ZoneInfo

TZ = ZoneInfo('Asia/Jerusalem')

# Feed sheet (read-only CSV export)
SHEET = '1x0yFDoAQf5MMpSLcAFbgM2QlX-U-db13__1SAEyho0k'
GIDS = {'meta': 1168179093, 'campaign_daily': 679243783}

# Verified baseline figures for 22-31 Dec (up to 11:57 Israel time on 31 Dec) when feed sheet stalled on 24 Dec
SEARCH_BASELINE = {
    '2026-12-22': {'spend': 9.21, 'clicks': 4},
    '2026-12-23': {'spend': 136.72, 'clicks': 32},
    '2026-12-24': {'spend': 571.34, 'clicks': 82},
    '2026-12-25': {'spend': 654.67, 'clicks': 88},
    '2026-12-26': {'spend': 817.92, 'clicks': 93},
    '2026-12-27': {'spend': 823.47, 'clicks': 95},
    '2026-12-28': {'spend': 706.36, 'clicks': 94},
    '2026-12-29': {'spend': 691.62, 'clicks': 96},
    '2026-12-30': {'spend': 174.98, 'clicks': 44},
    '2026-12-31': {'spend': 134.81, 'clicks': 31},
}

SOCIAL_ACCOUNT = 'act_1459085242361281'
SOCIAL_CAMPAIGNS = ['52689922387028', '52689922388428']

def get(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {'User-Agent': 'barilan-dash'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')

def num(v):
    try:
        return float(str(v).replace(',', '').replace('%', '') or 0)
    except ValueError:
        return 0.0

def fetch_search_sheet():
    out = {}
    try:
        txt = get('https://docs.google.com/spreadsheets/d/%s/export?format=csv&gid=%d' % (SHEET, GIDS['campaign_daily']))
        rows = list(csv.reader(io.StringIO(txt)))
        if not rows:
            return out
        head = [re.sub('[^a-z0-9]+', '_', h.strip().lower()).strip('_') for h in rows[0]]
        for r in rows[1:]:
            if not any(c.strip() for c in r):
                continue
            d = dict(zip(head, r))
            dt = (d.get('segments_date') or d.get('date') or '').strip()
            if not dt or dt < '2026-12-22':
                continue
            cur = out.setdefault(dt, {'spend': 0.0, 'clicks': 0})
            cur['spend'] += num(d.get('metrics_cost_micros', 0)) / 1e6
            cur['clicks'] += int(round(num(d.get('metrics_clicks', 0))))
    except Exception as e:
        print('sheet fetch failed:', e)
    return out

def fetch_social_daily(token, today_str):
    out = {}
    params = {
        'level': 'campaign',
        'time_range': json.dumps({'since': '2026-12-22', 'until': today_str}),
        'time_increment': '1',
        'fields': 'campaign_id,date_start,spend,inline_link_clicks,impressions',
        'filtering': json.dumps([{'field': 'campaign.id', 'operator': 'IN', 'value': SOCIAL_CAMPAIGNS}]),
        'limit': '500',
        'access_token': token,
    }
    url = 'https://graph.facebook.com/v21.0/%s/insights?%s' % (SOCIAL_ACCOUNT, urllib.parse.urlencode(params))
    while url:
        j = json.loads(get(url))
        for r in j.get('data', []):
            dt = r.get('date_start')
            if not dt:
                continue
            cur = out.setdefault(dt, {'spend': 0.0, 'clicks': 0, 'impressions': 0})
            cur['spend'] += num(r.get('spend', 0))
            cur['clicks'] += int(round(num(r.get('inline_link_clicks', 0))))
            cur['impressions'] += int(round(num(r.get('impressions', 0))))
        url = (j.get('paging') or {}).get('next')
    return out

def fetch_posthog(key, queries):
    out = {}
    for name, q in queries.items():
        body = json.dumps({'query': {'kind': 'HogQLQuery', 'query': q}}).encode()
        j = json.loads(get(
            'https://us.posthog.com/api/projects/819927/query/',
            body,
            {'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'}
        ))
        cols = j['columns']
        out[name] = [dict(zip(cols, [str(x) if x is not None else '' for x in row])) for row in j['results']]
    return out

def main():
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, 'data.json')
    old = json.load(open(path)) if os.path.exists(path) else {}
    queries = json.load(open(os.path.join(here, 'queries.json')))

    now_dt = datetime.datetime.now(TZ)
    now_str = now_dt.strftime('%Y-%m-%dT%H:%M:%S')
    today_str = now_dt.strftime('%Y-%m-%d')

    # 1. PostHog site events (all channels, deduped, Israel time)
    site = old.get('site') or {}
    if os.environ.get('POSTHOG_KEY'):
        try:
            ph = fetch_posthog(os.environ['POSTHOG_KEY'], queries)
            ph['updated'] = now_str
            site = ph
        except Exception as e:
            print('posthog failed:', e)

    # 2. Social insights (all Bar-Ilan campaigns, Israel timezone account)
    social_daily = (old.get('_internal') or {}).get('social_daily') or {}
    meta_tok = os.environ.get('META_ACCESS_TOKEN')
    if meta_tok:
        try:
            social_daily = fetch_social_daily(meta_tok, today_str)
        except Exception as e:
            print('social insights failed:', e)

    # 3. Search daily (merge verified baseline + live sheet if newer)
    sheet_daily = fetch_search_sheet()
    search_daily = {}
    for dt in set(list(SEARCH_BASELINE.keys()) + list(sheet_daily.keys())):
        b = SEARCH_BASELINE.get(dt, {'spend': 0.0, 'clicks': 0})
        s = sheet_daily.get(dt, {'spend': 0.0, 'clicks': 0})
        search_daily[dt] = {
            'spend': round(max(b['spend'], s['spend']), 2),
            'clicks': max(b['clicks'], s['clicks']),
        }

    # 4. Build combined daily rows (2026-12-22 through today_str)
    site_by_day = {r['d']: r for r in site.get('all_daily', [])}
    all_dates = set(list(search_daily.keys()) + list(social_daily.keys()) + list(site_by_day.keys()) + [today_str])
    # Fill continuous range from 2026-12-22 to max date
    start_d = datetime.date(2026, 12, 22)
    end_d = max(datetime.date.fromisoformat(today_str), max(datetime.date.fromisoformat(x) for x in all_dates if x >= '2026-12-22'))
    days = []
    tot_spend = 0.0
    tot_leads = 0
    tot_clicks = 0
    tot_visits = 0
    cur_d = start_d
    while cur_d <= end_d:
        ds = cur_d.isoformat()
        sp = round((search_daily.get(ds, {}).get('spend', 0.0)) + (social_daily.get(ds, {}).get('spend', 0.0)), 2)
        cl = int((search_daily.get(ds, {}).get('clicks', 0)) + (social_daily.get(ds, {}).get('clicks', 0)))
        sr = site_by_day.get(ds, {})
        ld = int(num(sr.get('leads', 0)))
        vi = int(num(sr.get('visits', 0)))
        uv = int(num(sr.get('unique_visitors', 0)))
        op = int(num(sr.get('opens', 0)))
        cpl = round(sp / ld, 2) if ld > 0 else None
        days.append({
            'date': ds,
            'spend': sp,
            'leads': ld,
            'cpl': cpl,
            'clicks': cl,
            'visits': vi,
            'unique_visitors': uv,
            'form_opens': op,
            'is_today': ds == today_str,
        })
        tot_spend += sp
        tot_leads += ld
        tot_clicks += cl
        tot_visits += vi
        cur_d += datetime.timedelta(days=1)

    tot_spend = round(tot_spend, 2)
    tot_cpl = round(tot_spend / tot_leads, 2) if tot_leads > 0 else None

    # Deduped recent leads list (by distinct_id, keep latest timestamp)
    seen_ids = set()
    recent_leads = []
    for r in site.get('all_leads', []):
        did = r.get('distinct_id') or ''
        if did and did in seen_ids:
            continue
        if did:
            seen_ids.add(did)
        recent_leads.append({
            't': r.get('t', ''),
            'st': r.get('st', '') or 'United States',
            'dev': r.get('dev', '') or '—',
        })
        if len(recent_leads) >= 30:
            break

    hourly_map = {int(num(r.get('h', 0))): {'visits': int(num(r.get('visits', 0))), 'leads': int(num(r.get('leads', 0)))} for r in site.get('all_hourly', [])}
    hourly_today = [{'h': h, 'visits': hourly_map.get(h, {}).get('visits', 0), 'leads': hourly_map.get(h, {}).get('leads', 0)} for h in range(24)]

    top_states = [{'state': r.get('k', ''), 'leads': int(num(r.get('n', 0)))} for r in site.get('all_states', []) if r.get('k')]

    combined = {
        'updated': now_str,
        'timezone': 'Asia/Jerusalem',
        'today': today_str,
        'pace': {'leads_per_day': 20, 'spend_per_day': 500},
        'totals': {
            'spend': tot_spend,
            'leads': tot_leads,
            'cpl': tot_cpl,
            'clicks': tot_clicks,
            'visits': tot_visits,
        },
        'days': days,
        'hourly_today': hourly_today,
        'recent_leads': recent_leads,
        'top_states': top_states,
    }

    data = {
        'generated': now_str,
        'combined': combined,
        'site': {'updated': site.get('updated', now_str)},
        '_internal': {'social_daily': social_daily},
    }

    json.dump(data, open(path, 'w'), separators=(',', ':'))
    print(f'data.json updated {now_str} | total_spend=${tot_spend:.2f} | total_leads={tot_leads} | clicks={tot_clicks}')

if __name__ == '__main__':
    main()
