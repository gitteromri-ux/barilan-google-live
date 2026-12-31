(function() {
  var chartDaily = null;
  var chartHourly = null;

  function fmtMoney(v) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtMoneyShort(v) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    return '$' + Math.round(Number(v)).toLocaleString('en-US');
  }
  function fmtInt(v) {
    return Math.round(Number(v || 0)).toLocaleString('en-US');
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmtDateLabel(iso) {
    var parts = iso.split('-');
    var d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return days[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + months[d.getUTCMonth()];
  }
  function fmtShortDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }
  function fmtUpdated(isoStr) {
    if (!isoStr) return 'Israel time';
    var p = isoStr.split('T');
    var tm = (p[1] || '').slice(0, 5);
    return fmtDateLabel(p[0]) + ' at ' + tm + ' Israel time';
  }

  window.renderBarIlanDash = function(data) {
    var c = data.combined;
    var days = c.days || [];
    var tot = c.totals || {};
    var todayRow = days.length ? days[days.length - 1] : { date: c.today, spend: 0, leads: 0, cpl: null, clicks: 0, visits: 0 };
    var yestRow = days.length >= 2 ? days[days.length - 2] : null;
    var maxLeads = 1;
    days.forEach(function(r) { if (r.leads > maxLeads) maxLeads = r.leads; });

    var statusEl = document.getElementById('hero-status');
    if (statusEl) {
      statusEl.innerHTML = '<span class="live-dot"></span><span>Updated ' + esc(fmtUpdated(c.updated)) + ' &middot; Auto-refreshes every 2 minutes</span>';
    }

    var h = '';

    // 1. TODAY LIVE
    h += '<div class="sec-head"><h2>Today live &middot; ' + esc(fmtDateLabel(todayRow.date)) + '</h2><span class="sec-note">Israel time (day in progress)</span></div>';
    h += '<div class="kpi-grid today-grid">';
    h += '<div class="kpi hero-green"><div class="lbl">Leads today</div><div class="val">' + fmtInt(todayRow.leads) + '</div><div class="sub">Cost per lead: ' + (todayRow.cpl ? fmtMoney(todayRow.cpl) : '—') + '</div></div>';
    h += '<div class="kpi"><div class="lbl">Spend today</div><div class="val">' + fmtMoney(todayRow.spend) + '</div><div class="sub">Combined spend</div></div>';
    h += '<div class="kpi"><div class="lbl">Clicks today</div><div class="val">' + fmtInt(todayRow.clicks) + '</div><div class="sub">Combined clicks</div></div>';
    h += '<div class="kpi"><div class="lbl">Page visits today</div><div class="val">' + fmtInt(todayRow.visits) + '</div><div class="sub">' + fmtInt(todayRow.form_opens || 0) + ' form opens</div></div>';
    h += '</div>';

    // 2. OVERALL & MOMENTUM
    h += '<div class="sec-head"><h2>Campaign totals &amp; pace</h2><span class="sec-note">22 Dec to ' + esc(fmtShortDate(todayRow.date)) + ' (Israel time)</span></div>';
    h += '<div class="kpi-grid four">';
    h += '<div class="kpi hero-navy"><div class="lbl">Total leads</div><div class="val">' + fmtInt(tot.leads) + '</div><div class="sub">Deduped, no tests</div></div>';
    h += '<div class="kpi"><div class="lbl">Total spend</div><div class="val">' + fmtMoney(tot.spend) + '</div><div class="sub">All campaigns combined</div></div>';
    h += '<div class="kpi"><div class="lbl">Average CPL</div><div class="val">' + (tot.cpl ? fmtMoney(tot.cpl) : '—') + '</div><div class="sub">' + fmtInt(tot.clicks) + ' total clicks</div></div>';
    if (yestRow) {
      h += '<div class="kpi"><div class="lbl">Yesterday (' + esc(fmtShortDate(yestRow.date)) + ')</div><div class="val" style="color:var(--green)">' + fmtInt(yestRow.leads) + ' leads</div><div class="sub">' + fmtMoney(yestRow.spend) + ' &middot; ' + (yestRow.cpl ? fmtMoney(yestRow.cpl) + '/lead' : '—') + '</div></div>';
    }
    h += '</div>';

    var pace = c.pace || { leads_per_day: 20, spend_per_day: 500 };
    h += '<div class="pace-bar">Target pace going forward: <b>' + pace.leads_per_day + ' leads a day</b> at about <b>$' + pace.spend_per_day + '/day</b> (~$' + Math.round(pace.spend_per_day / pace.leads_per_day) + ' per lead).' +
      (yestRow && yestRow.leads ? ' Yesterday delivered <b>' + yestRow.leads + ' leads</b> at <b>' + fmtMoney(yestRow.cpl) + '</b> per lead.' : '') +
      '</div>';

    // 3. DAILY BREAKDOWN
    h += '<div class="sec-head"><h2>Daily results</h2><span class="sec-note">Combined spend, leads, CPL, and clicks by day (Israel time)</span></div>';
    h += '<div class="card"><div class="day-list">';
    h += '<div class="day-head"><div>Date</div><div class="r">Spend</div><div>Leads</div><div class="r">Cost / lead</div><div class="r">Clicks</div></div>';

    days.forEach(function(r) {
      var pct = r.leads ? Math.max(5, Math.round((r.leads / maxLeads) * 100)) : 0;
      var recent = r.date >= '2026-12-29';
      var cplTxt = r.cpl ? fmtMoney(r.cpl) : '—';
      h += '<div class="day-row' + (recent ? ' highlight' : '') + '">';
      // Date
      h += '<div class="day-date">' + esc(fmtDateLabel(r.date)) + (r.is_today ? '<span class="day-live">(live)</span>' : '') + '</div>';
      // Mobile right-side leads count
      h += '<div class="day-leads-num mob-only' + (r.leads ? '' : ' zero') + '">' + fmtInt(r.leads) + (r.leads === 1 ? ' lead' : ' leads') + '</div>';
      // Desktop spend
      h += '<div class="day-cell-spend desk-only">' + fmtMoney(r.spend) + '</div>';
      // Desktop bar + leads
      h += '<div class="day-cell-bar desk-only"><div class="bar-track"><div class="bar-fill' + (recent ? '' : ' early') + '" style="width:' + pct + '%"></div></div><span style="min-width:28px;text-align:right;font-weight:800;color:' + (r.leads ? 'var(--green)' : '#94A3B8') + '">' + fmtInt(r.leads) + '</span></div>';
      // Desktop CPL
      h += '<div class="day-cell-cpl desk-only">' + cplTxt + '</div>';
      // Desktop clicks
      h += '<div class="day-cell-clicks desk-only">' + fmtInt(r.clicks) + '</div>';
      // Mobile meta line + bar
      h += '<div class="day-meta mob-only">' +
        '<span>Spend: <b>' + fmtMoney(r.spend) + '</b></span>' +
        '<span>CPL: <b>' + cplTxt + '</b></span>' +
        '<span>Clicks: <b>' + fmtInt(r.clicks) + '</b></span>' +
        (r.leads ? '<div class="bar-track"><div class="bar-fill' + (recent ? '' : ' early') + '" style="width:' + pct + '%"></div></div>' : '') +
        '</div>';
      h += '</div>';
    });
    h += '</div></div>';

    // 4. CHARTS
    h += '<div class="sec-head"><h2>Charts</h2><span class="sec-note">Daily trajectory &amp; today by hour (Israel time)</span></div>';
    h += '<div class="two-col">';
    h += '<div class="card"><div style="font-weight:700;color:var(--navy);margin-bottom:8px;font-size:14px">Daily leads vs spend</div><div class="chart-box"><canvas id="ch-daily"></canvas></div></div>';
    h += '<div class="card"><div style="font-weight:700;color:var(--navy);margin-bottom:8px;font-size:14px">Today by hour (Israel time)</div><div class="chart-box"><canvas id="ch-hourly"></canvas></div></div>';
    h += '</div>';

    // 5. GEOGRAPHY & RECENT LEADS
    var states = c.top_states || [];
    var recentLeads = c.recent_leads || [];
    h += '<div class="sec-head"><h2>Lead activity</h2><span class="sec-note">Locations &amp; latest submissions (Israel time)</span></div>';
    h += '<div class="two-col">';

    // Top states
    h += '<div class="card"><div style="font-weight:700;color:var(--navy);margin-bottom:8px;font-size:14px">Top states (all leads)</div>';
    if (states.length) {
      var mxSt = states[0].leads || 1;
      states.forEach(function(st) {
        var w = Math.max(6, Math.round((st.leads / mxSt) * 100));
        h += '<div class="state-row"><div class="state-name">' + esc(st.state) + '</div><div class="state-track"><div class="state-fill" style="width:' + w + '%"></div></div><div class="state-n">' + fmtInt(st.leads) + '</div></div>';
      });
    } else {
      h += '<div style="color:var(--muted);font-size:14px">No location data yet.</div>';
    }
    h += '</div>';

    // Recent leads
    h += '<div class="card"><div style="font-weight:700;color:var(--navy);margin-bottom:8px;font-size:14px">Latest leads (Israel time)</div>';
    if (recentLeads.length) {
      recentLeads.slice(0, 12).forEach(function(ld) {
        h += '<div class="lead-row"><span class="lead-time">' + esc(ld.t) + '</span><span class="lead-loc">' + esc(ld.st) + (ld.dev && ld.dev !== '—' ? ' &middot; ' + esc(ld.dev) : '') + '</span></div>';
      });
    } else {
      h += '<div style="color:var(--muted);font-size:14px">No leads recorded yet.</div>';
    }
    h += '</div>';

    h += '</div>';

    h += '<footer class="foot">All figures combine all active campaigns and exclude test visits and duplicate form submissions. Dates and hours are shown in Israel time.</footer>';

    document.getElementById('app').innerHTML = h;
    renderCharts(c);
  };

  function renderCharts(c) {
    if (typeof Chart === 'undefined') return;
    if (chartDaily) { chartDaily.destroy(); chartDaily = null; }
    if (chartHourly) { chartHourly.destroy(); chartHourly = null; }

    var days = c.days || [];
    var ctx1 = document.getElementById('ch-daily');
    if (ctx1) {
      chartDaily = new Chart(ctx1, {
        data: {
          labels: days.map(function(r) { return fmtShortDate(r.date) + (r.is_today ? '*' : ''); }),
          datasets: [
            {
              type: 'bar',
              label: 'Leads',
              data: days.map(function(r) { return r.leads; }),
              backgroundColor: days.map(function(r) { return r.date >= '2026-12-29' ? '#0F6B46' : '#8BB6EE'; }),
              borderRadius: 4,
              yAxisID: 'yLeads'
            },
            {
              type: 'line',
              label: 'Spend ($)',
              data: days.map(function(r) { return r.spend; }),
              borderColor: '#B58A4C',
              backgroundColor: '#B58A4C',
              borderWidth: 2.5,
              tension: 0.25,
              pointRadius: 3,
              yAxisID: 'ySpend'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } } },
          scales: {
            yLeads: { type: 'linear', position: 'left', beginAtZero: true, ticks: { precision: 0, color: '#0F6B46' }, grid: { color: '#F1EDE4' } },
            ySpend: { type: 'linear', position: 'right', beginAtZero: true, ticks: { color: '#8A6530', callback: function(v) { return '$' + v; } }, grid: { drawOnChartArea: false } },
            x: { ticks: { font: { size: 11 }, maxRotation: 0 } }
          }
        }
      });
    }

    var hrs = c.hourly_today || [];
    var ctx2 = document.getElementById('ch-hourly');
    if (ctx2) {
      chartHourly = new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: hrs.map(function(r) { return (r.h < 10 ? '0' : '') + r.h + ':00'; }),
          datasets: [
            {
              label: 'Page visits',
              data: hrs.map(function(r) { return r.visits; }),
              backgroundColor: '#CBD5E1',
              borderRadius: 3,
              yAxisID: 'yV'
            },
            {
              label: 'Leads',
              data: hrs.map(function(r) { return r.leads; }),
              backgroundColor: '#0F6B46',
              borderRadius: 3,
              yAxisID: 'yL'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } } },
          scales: {
            yV: { type: 'linear', position: 'left', beginAtZero: true, ticks: { precision: 0, color: '#64748B' }, grid: { color: '#F1EDE4' } },
            yL: { type: 'linear', position: 'right', beginAtZero: true, suggestedMax: 3, ticks: { precision: 0, color: '#0F6B46' }, grid: { drawOnChartArea: false } },
            x: { ticks: { font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } }
          }
        }
      });
    }
  }
})();
