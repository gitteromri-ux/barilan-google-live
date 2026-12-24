var CAMP={'23824147633':{cid:'116641',name:'Coach certification searches',tag:'#116641'},'23842758672':{cid:'116770',name:'Longevity training searches',tag:'#116770'}};
var TARGETS=[['2026-12-24','2026-12-27','5 to 7'],['2026-12-28','2026-12-31','7 to 10'],['2027-01-01','2027-01-09','15'],['2027-01-10','2027-01-20','18']];
var START='2026-12-22';
var NAMES={"206090243274":{"name":"21 Wellness Certification Searches","cid":"116641"},"206090243474":{"name":"23 Nutrition Certification Searches","cid":"116641"},"206090242034":{"name":"05 Nutrition Coach Searches","cid":"116641"},"206090243234":{"name":"20 Become a Health Coach Searches","cid":"116641"},"206090242274":{"name":"08 Longevity Coach Searches","cid":"116641"},"206090243034":{"name":"18 Online Nutrition Coach Certification Searches","cid":"116641"},"206090243514":{"name":"24 Healthy Aging Certificate Searches","cid":"116641"},"206090240354":{"name":"L03 Longevity Instructor Course","cid":"116770"},"206090243714":{"name":"26 Public Health Certificate Searches","cid":"116641"},"206090242234":{"name":"07 Nurse Coach Searches","cid":"116641"},"206090240314":{"name":"L02 Become a Longevity Instructor","cid":"116770"},"206090241794":{"name":"02 Certified Health Coach Searches","cid":"116641"},"206090243194":{"name":"19 Specialty Health Coach Searches","cid":"116641"},"206090241994":{"name":"04 Health and Wellness Coach Searches","cid":"116641"},"206090241754":{"name":"01 Health Coach Searches","cid":"116641"},"206090242514":{"name":"11 Health Coaching Certificate Searches","cid":"116641"},"206090243954":{"name":"L23 Longevity Lifestyle Searches","cid":"116770"},"206090243674":{"name":"25 Specialty Wellness Coach Searches","cid":"116641"},"206090242714":{"name":"13 Health Coach Certification Cost Searches","cid":"116641"},"206090243754":{"name":"L21 Longevity Science Searches","cid":"116770"},"206090242314":{"name":"09 Sleep Coach Searches","cid":"116641"},"206090241834":{"name":"03 Wellness Coach Searches","cid":"116641"},"206090243434":{"name":"22 Health Coach Programs Searches","cid":"116641"},"206090242954":{"name":"16 Health Coach Certification Programs Searches","cid":"116641"},"206090243914":{"name":"L22 Longevity Training Searches","cid":"116770"}};
function n(v){var x=parseFloat(v);return isNaN(x)?0:x;}
function I(v){return Math.round(v).toLocaleString('en-US');}
function M(v){return '$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function li(a,b){return '<li><span>'+esc(a)+'</span><b>'+b+'</b></li>';}
function sum(rows,k){var t=0;for(var i=0;i<rows.length;i++)t+=n(rows[i][k]);return t;}
function target(d){for(var i=0;i<TARGETS.length;i++){if(d>=TARGETS[i][0]&&d<=TARGETS[i][1])return TARGETS[i][2];}return null;}
function NM(){return '<span style="color:#b45309;font-weight:600">not measured yet</span>';}
function when(t){return t?esc(String(t).replace('T',' ').slice(0,16)):'never';}
function stats(g,s,hasG,budget){
  var imp=sum(g,'impressions'),cl=sum(g,'clicks'),cost=sum(g,'cost_micros')/1e6,conv=sum(g,'conversions');
  var vis=sum(s,'visits'),op=sum(s,'opens'),ld=sum(s,'leads');
  var h='';
  if(budget!=null)h+=li('Daily budget',M(budget));
  h+=li('Spend',hasG?M(cost):NM());
  if(budget!=null&&hasG)h+=li('Share of daily budget used',budget?Math.round(cost/budget*100)+'%':'–');
  h+=li('Impressions',hasG?I(imp):NM());
  h+=li('Clicks',hasG?I(cl):NM());
  h+=li('CTR (clicks ÷ impressions)',hasG?(imp?(cl/imp*100).toFixed(2)+'%':'–'):NM());
  h+=li('CPC (spend ÷ clicks)',hasG?(cl?M(cost/cl):'–'):NM());
  h+=li('Visits to the page',I(vis));
  h+=li('Lead form opened',I(op));
  h+=li('Leads (form sent, site count)','<span style="color:#15803d">'+I(ld)+'</span>');
  h+=li('Leads recorded by Google',hasG?I(conv):NM());
  h+=li('CPL (spend ÷ leads)',hasG?(ld?M(cost/ld):'– (no lead yet)'):NM());
  return '<ul>'+h+'</ul>';
}
function dnice(d){var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];var p=String(d).split('-');return p.length<3?d:(+p[2])+' '+m[+p[1]-1];}
function hm(t){return t?esc(String(t).slice(11,16))+' on '+dnice(String(t).slice(0,10)):'never';}
function tile(k,v,s,cls){return '<div class="tile'+(cls?' '+cls:'')+'"><div class=k>'+k+'</div><div class=v>'+v+'</div>'+(s?'<div class=s>'+s+'</div>':'')+'</div>';}
function agg(g,s){return {imp:sum(g,'impressions'),cl:sum(g,'clicks'),cost:sum(g,'cost_micros')/1e6,conv:sum(g,'conversions'),vis:sum(s,'visits'),op:sum(s,'opens'),ld:sum(s,'leads')};}
function tiles(g,s,hasG,budget,tg,label){var a=agg(g,s);var nm='not measured yet';
  var h='<div class=tiles>';
  h+=tile('Leads '+label,I(a.ld),(tg?'Target '+tg+' a day · ':'')+'Google has recorded '+(hasG?I(a.conv):nm),'lead');
  h+=tile('Spend',hasG?M(a.cost):nm,budget&&hasG?Math.round(a.cost/budget*100)+'% of the '+M(budget)+' daily budget':(hasG?'all days together':''));
  h+=tile('Cost per lead',hasG?(a.ld?M(a.cost/a.ld):'–'):nm,a.ld?'spend ÷ leads':'no lead yet');
  h+=tile('Clicks',hasG?I(a.cl):nm,hasG?I(a.imp)+' impressions · CTR '+(a.imp?(a.cl/a.imp*100).toFixed(2)+'%':'–'):'');
  h+=tile('Cost per click',hasG?(a.cl?M(a.cost/a.cl):'–'):nm,'spend ÷ clicks');
  h+=tile('Visits to the page',I(a.vis),I(a.op)+' opened the lead form','wide');
  return h+'</div>';}
function line(g,s,hasG){var a=agg(g,s);return (hasG?M(a.cost)+' · '+I(a.cl)+(a.cl==1?' click · ':' clicks · '):'')+I(a.vis)+(a.vis==1?' visit · ':' visits · ')+I(a.ld)+(a.ld==1?' lead':' leads');}
function build(data,today){
  var g=data.google||{},s=data.site||{};
  var cd=g.campaign_daily||[],ad=g.adgroup_daily||[],st=g.search_terms_daily||[],ags=g.adgroups||[];
  var sd=s.daily||[],sa=s.adgroup||[],sk=s.keywords||[];
  var hasAd=ad.length>0,hasG=cd.length>0;
  var gDay=String(g.updated||'').slice(0,10);
  var h='<h1>Bar-Ilan Google campaigns</h1>';
  h+='<p class=m>Longevity Life Academy × Bar-Ilan · Google Search, United States · 30-day test, 22 Dec to 20 Jan · Israel time</p>';
  h+='<div class=upd><b>Leads and visits:</b> updated '+hm(s.updated)+'<br><b>Google spend and clicks:</b> updated '+hm(g.updated)+'<br>This page refreshes itself every 5 minutes.</div>';
  if(gDay&&gDay<today)h+='<div class=upd style="border-color:#b45309;color:#b45309;font-weight:600">Google spend and clicks stop at '+hm(g.updated)+'. Leads and visits are current.</div>';
  var tg=target(today);
  var budget=0;Object.keys(CAMP).forEach(function(id){var r=cd.filter(function(x){return x.campaign_id==id;});if(r.length)budget+=n(r[r.length-1].budget_micros)/1e6;});
  h+='<h2>Today · '+dnice(today)+'</h2>'+tiles(cd.filter(function(x){return x.date==today;}),sd.filter(function(x){return x.d==today;}),hasG,budget||null,tg,'today');
  h+='<h2>Since launch · 22 Dec</h2>'+tiles(cd,sd,hasG,null,null,'since launch');
  h+='<div class=ch><h4>Today by hour: visits to the page and leads</h4><div style="position:relative;height:225px;width:100%"><canvas id=c1></canvas></div></div>';
  h+='<div class=ch><h4>Day by day: spend and leads</h4><div style="position:relative;height:225px;width:100%"><canvas id=c2></canvas></div></div>';
  var L=s.leads||[];
  h+='<h2>Leads, newest first</h2><div class=card><ul>'+(L.length?L.map(function(x){return '<li style="display:block"><b style="text-align:left;display:block">'+esc(String(x.t).slice(11,16))+' on '+dnice(String(x.t).slice(0,10))+' · '+esc(x.st||'')+' · '+esc(x.dev||'')+'</b><span>Campaign #'+esc(x.cid)+' · keyword “'+esc(x.kw||'')+'”</span></li>';}).join(''):li('No lead yet','–'))+'</ul></div>';
  h+='<h2>The two campaigns</h2>';
  Object.keys(CAMP).forEach(function(id){var c=CAMP[id];var rows=cd.filter(function(x){return x.campaign_id==id;});var last=rows[rows.length-1]||{};
    var b=rows.length?n(last.budget_micros)/1e6:null;var sr=sd.filter(function(x){return x.cid==c.cid;});
    h+='<h3 style="margin-top:18px;font-size:17px">'+esc(c.name)+' · '+c.tag+'</h3><p class=m>'+(last.campaign_status?esc(String(last.campaign_status).replace('ENABLED','Running').replace('PAUSED','Paused')):'')+(last.bid_strategy?' · bidding: '+esc(String(last.bid_strategy).replace('TARGET_SPEND','Maximize clicks').replace('MAXIMIZE_CONVERSIONS','Maximize conversions')):'')+'</p>';
    h+=tiles(rows.filter(function(x){return x.date==today;}),sr.filter(function(x){return x.d==today;}),rows.length>0,b,null,'today');
    h+='<details class=ag><summary><span class=n>Since launch</span><span class=l>'+line(rows,sr,rows.length>0)+'</span></summary><div class=in>'+stats(rows,sr,rows.length>0,null)+'</div></details>';});
  var ids={},info={};
  Object.keys(NAMES).forEach(function(k){info[k]={name:NAMES[k].name,status:null,cid:NAMES[k].cid};});
  ags.forEach(function(x){info[x.ad_group_id]={name:x.ad_group_name,status:x.ad_group_status,camp:x.campaign_id};});
  ad.forEach(function(x){ids[x.ad_group_id]=1;if(!info[x.ad_group_id])info[x.ad_group_id]={name:x.ad_group_name,status:x.ad_group_status,camp:x.campaign_id};});
  sa.forEach(function(x){if(x.ag&&x.ag!='null'&&x.ag!='undefined'){ids[x.ag]=1;if(!info[x.ag])info[x.ag]={name:null,status:null,cid:x.cid};else if(!info[x.ag].cid)info[x.ag].cid=x.cid;}});
  var list=Object.keys(ids).map(function(id){var gr=ad.filter(function(x){return x.ad_group_id==id;}),sr=sa.filter(function(x){return x.ag==id;});
    return {id:id,g:gr,s:sr,cost:sum(gr,'cost_micros'),vis:sum(sr,'visits'),leads:sum(sr,'leads')};});
  list.sort(function(a,b){return (b.leads-a.leads)||(b.cost-a.cost)||(b.vis-a.vis);});
  function label(x){var f=info[x.id]||{};if(f.name)return f.name;var top=null;sk.forEach(function(r){if(r.ag==x.id&&r.kw&&(!top||n(r.visits)>n(top.visits)))top=r;});return top?'“'+top.kw+'” ad group':'Ad group '+x.id;}
  function camp(x){var f=info[x.id]||{};if(f.camp&&CAMP[f.camp])return CAMP[f.camp].tag;return f.cid?'#'+f.cid:'';}
  var quiet=list.filter(function(x){return !(x.cost>0||x.vis>0||x.leads>0);});list=list.filter(function(x){return x.cost>0||x.vis>0||x.leads>0;});
  h+='<h2>Ad groups · '+list.length+' with clicks or visits</h2><p class=m>Sorted by leads, then spend. Tap an ad group to open its numbers and the searches people typed.</p>';
  if(!hasAd)h+='<div class=upd style="border-color:#b45309;color:#b45309;font-weight:600">Google spend per ad group and search terms are not connected yet. Visits, form opens and leads are current.</div>';
  list.forEach(function(x){var f=info[x.id]||{};var paused=/paus/i.test(f.status||'');
    var gt=x.g.filter(function(r){return r.date==today;}),stt=x.s.filter(function(r){return r.d==today;});
    h+='<details class=ag id="g'+x.id+'"><summary><span class=n>'+esc(label(x))+(paused?' <span class=pz>paused</span>':'')+'</span><span class=l>'+camp(x)+'</span><span class=l><b>Today:</b> '+line(gt,stt,hasAd)+'</span><span class=l><b>Since launch:</b> '+line(x.g,x.s,hasAd)+'</span></summary><div class=in>';
    h+='<h4>Today</h4>'+stats(gt,stt,hasAd,null);
    h+='<h4>Since launch</h4>'+stats(x.g,x.s,hasAd,null);
    var terms={},tc=0;st.filter(function(r){return r.ad_group_id==x.id;}).forEach(function(r){var t=terms[r.search_term]||(terms[r.search_term]={c:0,i:0,m:0});t.c+=n(r.clicks);t.i+=n(r.impressions);t.m+=n(r.cost_micros);tc+=n(r.clicks);});
    var gc=sum(x.g,'clicks');
    var tl=Object.keys(terms).map(function(k){return {k:k,c:terms[k].c,i:terms[k].i,m:terms[k].m};}).sort(function(a,b){return (b.c-a.c)||(b.i-a.i);}).slice(0,15);
    h+='<h4>Searches people typed (from Google, since launch)</h4>'+(hasAd&&gc>tc?'<p class=m>Google reveals the searches behind '+I(tc)+' of '+I(gc)+' clicks.</p>':'')+'<ul>'+(tl.length?tl.map(function(t){return li(t.k,t.c?I(t.c)+(t.c==1?' click':' clicks')+' · '+M(t.m/1e6):'shown '+I(t.i)+'×, no click');}).join(''):li('Search terms',NM()))+'</ul>';
    var kw={};sk.filter(function(r){return r.ag==x.id;}).forEach(function(r){var k=(r.kw||'(none)')+(r.mt?' ['+({p:'phrase',e:'exact',b:'broad'}[r.mt]||r.mt)+']':'');kw[k]=(kw[k]||0)+n(r.visits);});
    var kl=Object.keys(kw).map(function(k){return {k:k,v:kw[k]};}).sort(function(a,b){return b.v-a.v;}).slice(0,12);
    h+='<h4>Our keywords that brought visits (measured on the page)</h4><ul>'+(kl.length?kl.map(function(t){return li(t.k,I(t.v)+(t.v==1?' visit':' visits'));}).join(''):li('No visit recorded','–'))+'</ul></div></details>';});
  if(quiet.length){h+='<details class=ag><summary><span class=n>'+quiet.length+' more ad groups: shown on Google, no click yet</span><span class=l>Tap to see how many times each was shown</span></summary><div class=in><ul>'+quiet.map(function(x){return li(label(x)+' · '+camp(x),'shown '+I(sum(x.g,'impressions'))+'×');}).join('')+'</ul></div></details>';}
  var tm=(s.time||[])[0],dv=s.devices||[],sts=s.states||[];
  if(tm){var tot=sum(dv,'n'),mob=0;dv.forEach(function(x){if(x.k=='Mobile')mob=n(x.n);});
    h+='<h2>Who visits</h2><div class=card><ul>'+li('On a phone',tot?Math.round(mob/tot*100)+'%':'–')+li('Average visit',I(n(tm.avg_s))+' seconds')+li('Stayed 30 seconds or more',I(n(tm.s30))+' of '+I(n(tm.n)))+li('Stayed 60 seconds or more',I(n(tm.s60))+' of '+I(n(tm.n)))+'</ul><h4 style="margin-top:8px">Top states</h4><ul>'+sts.filter(function(x){return x.k;}).slice(0,5).map(function(x){return li(x.k,I(n(x.n))+' visits');}).join('')+'</ul></div>';}
  h+='<p class=m>Sources: Google Ads account 252-682-6197 (campaigns #116641 and #116770) for spend, impressions, clicks and Google-recorded conversions. Page tracking for visits, form opens and leads; test visits are excluded and only visits that arrived from a Google ad are counted. A lead is a successfully sent request form.</p>';
  return h;
}
function charts(data,today){
  if(typeof Chart==='undefined')return;
  var s=data.site||{},g=data.google||{};
  var hrs=[],v=[],l=[];for(var i=0;i<24;i++){hrs.push(i+':00');v.push(0);l.push(0);}
  (s.hourly||[]).forEach(function(r){v[n(r.h)]=n(r.visits);l[n(r.h)]=n(r.leads);});
  new Chart(document.getElementById('c1'),{type:'bar',data:{labels:hrs,datasets:[{label:'Visits',data:v,backgroundColor:'#2563eb'},{label:'Leads',data:l,backgroundColor:'#16a34a'}]},options:{maintainAspectRatio:false,scales:{x:{ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:8}},y:{beginAtZero:true,ticks:{precision:0}}}}});
  var days={};(g.campaign_daily||[]).forEach(function(r){(days[r.date]=days[r.date]||{c:0,l:0}).c+=n(r.cost_micros)/1e6;});
  (s.daily||[]).forEach(function(r){(days[r.d]=days[r.d]||{c:0,l:0}).l+=n(r.leads);});
  var ks=Object.keys(days).sort();
  new Chart(document.getElementById('c2'),{data:{labels:ks.map(function(k){return dnice(k);}),datasets:[{type:'bar',label:'Spend $',data:ks.map(function(k){return Math.round(days[k].c*100)/100;}),backgroundColor:'#2563eb',yAxisID:'y'},{type:'line',label:'Leads',data:ks.map(function(k){return days[k].l;}),borderColor:'#16a34a',backgroundColor:'#16a34a',yAxisID:'y1'}]},options:{maintainAspectRatio:false,scales:{y:{beginAtZero:true,position:'left'},y1:{beginAtZero:true,position:'right',suggestedMax:3,ticks:{precision:0},grid:{drawOnChartArea:false}}}}});
}
if(typeof module!=='undefined')module.exports={build:build};
