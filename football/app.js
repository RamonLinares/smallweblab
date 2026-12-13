'use strict';
const S=window.Stats, M=window.JornadaModel, main=document.querySelector('main');
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const club=i=>esc(S.clubs[i]);
const season=y=>String(y)+'–'+String(+y+1).slice(-2);
const iso=d=>String(d).replace(/^(\d{4})(\d\d)(\d\d)$/,'$1-$2-$3');
const date=d=>new Date(iso(d)+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const fmt=n=>n.toLocaleString('en-GB'), pct=(n,d=1)=>(n*100).toFixed(d)+'%';
const pick=p=>p.indexOf(Math.max(...p));
const color=['home','draw','away'],names=['Home win','Draw','Away win'],signs='1X2';
const leagues=['All divisions','Primera','Segunda'],idFor=d=>Object.keys(S.teams).map(Number).filter(i=>S.teams[i].division===leagues[d]).sort((a,b)=>S.clubs[a].localeCompare(S.clubs[b],'es'));
let div=1, home=4, away=9, year=2026, view='predict', round=0, team=-1,stage=0,locationFilter='All',cutoff=0;
let study=0,studyPage=0,testLeague=0,minConfidence=0,testModel=0,testFilter='All',testPage=0;
let archive, matches, byId, active=0, messageTimer, dialogTicket=0;
const loaded={};
function load(name){
  if(loaded[name])return loaded[name];
  loaded[name]=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=name+'.js';script.onload=resolve;
    script.onerror=()=>{delete loaded[name];reject(new Error('Could not load '+name+'. Please try again.'));};
    document.head.appendChild(script);
  });
  return loaded[name];
}
async function loadArchive(){
  await load('history');
  if(matches)return;
  archive={};matches=[];byId={};
  for(const [key,items] of Object.entries(S.history)){
    const [d,y]=key.split('-').map(Number);
    archive[key]=items.map(([number,j,dt,h,a,hg,ag,g,s,end])=>{
      const id=d+'-'+number,m={key,id,d,y,j,dt,h,a,hg,ag,g,s,end:end||dt,result:hg===ag?1:hg>ag?0:2};
      matches.push(m);byId[id]=m;return m;
    });
  }
  matches.sort((a,b)=>b.end-a.end||b.dt-a.dt);
}
function notify(text){
  clearTimeout(messageTimer);$('toast').textContent=text;
  messageTimer=setTimeout(()=>$('toast').textContent='',3500);
}
function csv(filename,rows){
  function quote(v){let s=String(v??'');if(typeof v==='string'&&/^[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob(['\ufeff',rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.href=url;link.download='jornada-'+filename+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
function select(id,label,items,value,cls=''){
  return `<label class="control ${cls}"><span>${label}</span><select id="${id}" aria-label="${label}">${items.map(([k,t])=>`<option value="${esc(k)}" ${String(value)===String(k)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
}
const on=(id,fn)=>{if($(id))$(id).onchange=e=>fn(e.target.value);};
const click=(id,fn)=>{if($(id))$(id).onclick=fn;};
const btn=(id,label,cls='')=>`<button class="btn ${cls}" id="${id}">${label}</button>`;
const ids=items=>items.map(i=>[i,S.clubs[i]]);
const link=(v,label)=>`<a class="link" href="#${v}">${label} <span>→</span></a>`;
const loading='<p class="muted" role="status">Loading match records…</p>';
function title(text,subtitle,extra){
  return `<div class="pageTitle"><div><h1>${text}</h1><p>${subtitle}</p></div>${extra||''}</div>`;
}
function toggle(){
  return `<div class="toggle" role="group" aria-label="Division">${[1,2].map(d=>`<button data-div="${d}" aria-pressed="${div===d}">${leagues[d]} <span>División</span></button>`).join('')}</div>`;
}
function defaultPair(d){div=d;[home,away]=d===1?[4,9]:[73,34];}
function switchLeague(d){
  if(div===d)return;
  defaultPair(d);resetFilters();refresh();
}
function resetFilters(){round=0;team=-1;stage=0;cutoff=0;locationFilter='All';}
function record(ms,h){
  const n=[0,0,0];
  for(const m of ms)n[m.h===h?m.result:2-m.result]++;
  return n;
}
function form(t,n=5){
  const ms=matches.filter(m=>m.s===0&&(m.h===t||m.a===t)).slice(0,n).reverse();
  return `<span class="form">${ms.map(m=>{
    const f='WDL'[m.h===t?m.result:2-m.result];
    return `<button data-match="${m.id}" class="${f}" aria-label="${esc(date(m.dt))} · ${club(m.h)} ${m.hg}–${m.ag} ${club(m.a)}" title="${club(m.h)} ${m.hg}–${m.ag} ${club(m.a)}">${f}</button>`;
  }).join('')}</span>`;
}
function compare(items){
  return items.map(([name,h,a])=>`<div class="row"><strong>${h??'—'}</strong><span>${name}</span><strong>${a??'—'}</strong></div>`).join('');
}
function outcome(p,h,a,labels=names){
  return `<div class="outcomes">${p.map((x,i)=>`<div class="${color[i]}"><span><b>${signs[i]}</b> ${labels[i]}</span><strong>${pct(x)}</strong></div>`).join('')}</div>
    <div class="strip" aria-hidden="true">${p.map((x,i)=>`<i class="${color[i]}" style="flex:${x}"></i>`).join('')}</div>`;
}
function resultRow(m,showStage=false){
  return `<button class="match" data-match="${m.id}"><span>${date(m.dt)}<small>${showStage&&m.g?esc(S.stages[m.g])+' · ':''}J${m.j}${m.s?' · '+S.status[m.s]:m.end!==m.dt?' · Resumed':''}</small></span><span class="host">${club(m.h)}${m.y===2026?crest(m.h,true):''}</span><b>${m.hg??'–'}   ${m.ag??'–'}</b><span class="visitor">${m.y===2026?crest(m.a,true):''}${club(m.a)}</span><i>›</i></button>`;
}
function grid(head,rows,cls=''){
  return `<div class="overflow"><table class="${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v??'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
// Club artwork is shown as supplied. The size adjustment accounts for transparent
// padding in the directory files and never changes the crest's aspect ratio.
function crest(i,small=false){
  const item=window.ClubArt[S.clubs[i]];
  if(!item)return '';
  const size=({CEL:.92,CEF:.92,DEP:1.04,BET:1.05,FCB:1.24,BAR:1.33,RMA:1.24,ATM:1.27,ATH:1.25,SEV:1.23,GRA:1.03,ALA:1.28,AND:1.28,GET:1.23,RSO:1.07,RSB:1.07})[item.code]||1.17;
  const src=small?item.src.replace('/xlarge/','/small/'):item.src;
  return `<span class="${small?'mini':'crest'}" style="--scale:${size}"><span class="code" aria-hidden="true">${item.code}</span><img src="${esc(src)}" referrerpolicy="no-referrer" alt="${small?'':club(i)+' crest'}" ${small?'loading="lazy"':''}></span>`;
}
document.addEventListener('error',e=>{
  if(e.target.matches?.('.crest img, .mini img'))e.target.remove();
},true);
document.addEventListener('load',e=>{
  if(e.target.matches?.('.crest img, .mini img'))e.target.parentElement.classList.add('ready');
},true);

function predictor(){
  const h=S.teams[home],a=S.teams[away],hs=h.stats,as=a.stats, roster=idFor(div);
  const [h2h,km,climb,z]=S.pairs[home+'-'+away];
  const features=M.features(h.home,a.away,{size:roster.length,h2h,km,climb});
  const p=M.predict(S.weights,features);
  const fixtures=S.rounds.filter(([i])=>roster.includes(i)).sort((x,y)=>x[2].localeCompare(y[2]));
  const scheduled=fixtures.find(([i,j])=>i===home&&j===away);
  const side=(i,label,id)=>`<div class="side"><span class="over">${label} &nbsp;·&nbsp; ${window.ClubArt[S.clubs[i]].code}</span>${crest(i)}${select(id,label,ids(roster),i,'jerseySelect')}</div>`;
  main.innerHTML=title('Match predictor','2026–27 &nbsp; / &nbsp; Results through 12 December 2026',toggle())+`
  <div class="cols">
   <section class="card calculator">
    <div class="pitch">
      ${side(home,'Home','home')}<span class="versusMark" aria-hidden="true">VS</span><button id="swap" aria-label="Swap home and away" title="Swap home and away"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-5-5M20 16H4l5 5"/></svg></button>${side(away,'Away','away')}
    </div>
    <div class="pad forecast">
      <div class="between"><h2>Win probabilities</h2><button class="quiet" id="share">Copy link <span>↗</span></button></div>
      <div id="prediction" aria-live="polite"></div>
      <details class="adjust"><summary>Compare with market odds</summary>
      <p>Enter decimal odds for all three outcomes from the same time. The model removes the margin and adjusts the probabilities using past form. A single set of odds assumes no price movement.</p>
      <form id="prices"><div class="inputs">${names.map((label,i)=>`<label class="control"><span>${label}</span><input aria-label="${label} odds" required type="number" step="any" min="1.001" max="1000" inputmode="decimal" placeholder="${['2.10','3.30','3.60'][i]}"></label>`).join('')}</div>
      <div class="actions"><button class="btn primary" type="submit">Calculate</button><button type="reset" class="btn">Reset</button></div></form>
      ${scheduled?btn('sample','Use the 11 December snapshot'):''}
      <div id="priceResult" aria-live="polite"></div></details>
    </div>
   </section>
   <section class="card pad compare"><div class="between"><h2>Team comparison</h2>${link('tables/'+div+'/2026','Standings')}</div>
    <div class="teams"><strong>${club(home)}</strong><strong>${club(away)}</strong></div>
    <div id="formrow"></div>
    ${compare([['League position','#'+hs.position,'#'+as.position],['Points',hs.table_pts,as.table_pts],['Played',hs.table_n,as.table_n],['Goals scored',hs.season_gf,as.season_gf],['Goals conceded',hs.season_ga,as.season_ga],['Elo rating',Math.round(hs.elo),Math.round(as.elo)]])}
    <div class="subline">At home <span>vs</span> Away</div>
    ${compare([['Wins · Draws · Losses',[hs.home_w,hs.home_d,hs.home_l].join(' · '),[as.away_w,as.away_d,as.away_l].join(' · ')],['Goals per match',(hs.home_gf/hs.home_n).toFixed(2),(as.away_gf/as.away_n).toFixed(2)],['Points per match',hs.home_ppg.toFixed(2),as.away_ppg.toFixed(2)]])}
    <details><summary>More pre-match statistics</summary>${compare([['Games left',h.home.left,a.away.left],['Days since last game',hs.rest_days,as.rest_days],['Previous division',leagues[hs.prev_div]||'—',leagues[as.prev_div]||'—'],['Previous position',hs.prev_position,as.prev_position],['Last 10 goals',hs.last10_gf,as.last10_gf]])}
    <p>Estimated trip between club cities &nbsp; <strong>${fmt(Math.round(km))} km</strong></p>
    ${btn('vector','Download 88 model inputs ↓')}</details>
   </section>
   <section class="card pad" id="headtohead">${loading}</section>
   <section class="card pad"><h2>Try a fixture</h2><p class="muted small">13–14 December 2026 · Archived schedule</p>
     ${fixtures.map(([x,y,d])=>`<button class="fixture" data-pair="${x}-${y}"><span>${d.slice(-2)} Dec</span><strong>${club(x)} <em>v</em> ${club(y)}</strong><i>→</i></button>`).join('')}
   </section>
  </div>
  <div class="note"><h2>How often did it get the result right?</h2><p>The model picked 1,280 of 2,507 matches correctly (51.06%). Always picking the home team got 45.59%. A separate model using odds reached 52.09%. Each pick covers the match outcome, with no attempt to predict the exact score.</p>${link('research','Explore the three-year test')}</div>`;
  $('prediction').innerHTML=outcome(p)+`<div class="pick"><span>Most likely &nbsp; <strong>${[club(home)+' win','Draw',club(away)+' win'][pick(p)]}</strong></span><span>88 inputs · No odds</span></div>`;
  function choose(i,j){home=i;away=j;refresh();}
  on('home',v=>choose(+v,+v===away?home:away));
  on('away',v=>choose(+v===home?away:home,+v));
  click('swap',()=>choose(away,home));
  click('share',async()=>{try{await navigator.clipboard.writeText(location.href);notify('Link copied');}catch{window.prompt('Copy this link',location.href);}});
  click('vector',()=>csv('inputs-'+home+'-'+away,[['home','away',...S.weights.keys],[S.clubs[home],S.clubs[away],...S.weights.keys.map(k=>features[k])]]));
  const priceResult=(q,text)=>{$('priceResult').innerHTML=`<p>${text}</p>`+outcome(q);};
  $('prices').onsubmit=e=>{
    e.preventDefault();const odds=[...e.target.querySelectorAll('input')].map(i=>1/(+i.value));
    const total=odds.reduce((s,n)=>s+n,0);
    priceResult(M.calibrated(S.marks,z,odds.map(v=>v/total)),'Odds-assisted scenario');
  };
  $('prices').oninput=$('prices').onreset=()=>{$('priceResult').textContent='';};
  click('sample',()=>{ $('prices').reset();priceResult(scheduled[3],'Odds-assisted forecast · Pre-closing snapshot');});
  const ticket=active;
  loadArchive().then(()=>{
    if(active!==ticket)return;
    $('formrow').innerHTML=compare([['Last five',form(home),form(away)]]);
    const both=matches.filter(m=>m.s===0&&((m.h===home&&m.a===away)||(m.h===away&&m.a===home)));
    const n=record(both,home);
    $('headtohead').innerHTML=`<div class="between"><h2>Head to head</h2><span class="small muted">${both.length} games</span></div>
    <p class="muted small">Both venues · Primera and Segunda since 1928–29</p>
    ${both.length?`<div class="versus"><b>${club(home)} · ${n[0]}</b><span>${n[1]} draws</span><b>${n[2]} · ${club(away)}</b></div>
    <div class="strip">${n.map((x,i)=>`<i class="${color[i]}" style="flex:${x}"></i>`).join('')}</div>
    ${both.slice(0,5).map(m=>resultRow(m)).join('')}${both.length>5?btn('allmeet','Show all '+both.length+' meetings'):''}`:'<p>No played meetings in this archive.</p>'}`;
    click('allmeet',()=>{$('allmeet').outerHTML=both.slice(5).map(m=>resultRow(m)).join('');});
  }).catch(e=>{if(active===ticket)$('headtohead').textContent=e.message;});
}
const header=['id','division','season','jornada','stage','date','home_team','away_team','home_goals','away_goals','status','completed','played_1x2'];
const line=m=>[m.id,leagues[m.d],season(m.y),m.j,S.stages[m.g],iso(m.dt),S.clubs[m.h],S.clubs[m.a],m.hg,m.ag,S.status[m.s],iso(m.end),m.s?'':signs[m.result]];
const fullHeader=[...header,...S.fields,...S.contextKeys.map(k=>'context_'+k),...['home','away'].flatMap(p=>S.xiFields.map(k=>p+'_'+k))];
function fullLine(m){
  const [values,ctx,xi]=S.parts[m.key][m.id];
  return [...line(m),...values,...(ctx||Array(S.contextKeys.length).fill(null)),...(xi||Array(S.xiFields.length*2).fill(null))];
}
function archiveInputs(m){
  const [values,ctx]=S.parts[m.key][m.id];
  if(!ctx)return null;
  const r=dict(S.contextKeys,ctx);
  const side=p=>Object.fromEntries(Object.keys(r).filter(k=>k.startsWith(p)).map(k=>[k.slice(2),r[k]]));
  return M.features(side('h_'),side('a_'),{size:values[S.fields.indexOf('table_size')],km:r.travel_km,climb:r.altitude_change,h2h:r.h2h});
}
function options(ms){
  return [...new Set(ms.flatMap(m=>[m.h,m.a]))].sort((a,b)=>S.clubs[a].localeCompare(S.clubs[b],'es'));
}
const ord=ms=>[...new Set(ms)].sort((a,b)=>a-b);
let metric=0;
function timeline(years){
  const list=years.slice().reverse().map(y=>{
    const played=archive[div+'-'+y].filter(m=>!m.s&&(team<0||m.h===team||m.a===team));
    const n=played.length;
    const counts=played.reduce((r,m)=>{r[team<0||m.h===team?m.result:2-m.result]++;r[3]+=m.hg+m.ag;return r;},[0,0,0,0]);
    return [y,n,...counts];
  }).filter(r=>r[1]);
  if(!list.length){$('timeline').textContent='No ordinary played matches for this selection.';return;}
  const labels=[...(team<0?['Home wins','Draws','Away wins']:['Wins','Draws','Losses']),'Total goals per match'];
  const values=list.map(r=>r[2+metric]/r[1]),max=Math.max(.01,...values);
  const label=i=>season(list[i][0])+' · '+(metric===3?values[i].toFixed(2):pct(values[i]))+' · '+list[i][1]+' matches';
  $('timeline').innerHTML=`<div class="between"><h2>${team<0?leagues[div]:club(team)} over time</h2>${select('metric','Season trend',labels.map((l,i)=>[i,l]),metric,'compact')}</div>
  <div class="historyPlot" role="group" aria-label="Select a season">${values.map((v,i)=>`<button aria-label="${label(i)}" title="${label(i)}" data-index="${i}" aria-pressed="${list[i][0]===year}"><span style="height:${v/max*100}%"></span></button>`).join('')}</div>
  <div class="between plotLabel"><span>${season(list[0][0])}</span><strong id="readout">${label(Math.max(0,list.findIndex(r=>r[0]===year)))}</strong><span>${season(list.at(-1)[0])}</span></div>
  <div class="between"><p class="small muted">Select a bar to open that season. Full available seasons, regardless of round. 2026–27 is partial.</p>${btn('trendcsv','Season totals ↓')}</div>`;
  $('timeline').style.setProperty('--plot',['#007b61','#b87911','#7860cf','#0b678b'][metric]);
  on('metric',v=>{metric=+v;timeline(years);$('metric').focus({preventScroll:true});});
  click('trendcsv',()=>csv('seasons-'+div,[['season','matches',...labels.slice(0,3),'total_goals'],...list.map(([y,...r])=>[season(y),...r])]));
  for(const bar of $('timeline').querySelectorAll('[data-index]')){
    bar.onfocus=bar.onpointerenter=()=>{$('readout').textContent=label(+bar.dataset.index);};
    bar.onclick=()=>{year=list[+bar.dataset.index][0];round=0;refresh();};
  }
}
function browse(){
  const tables=view==='tables';
  const years=Object.keys(archive).filter(k=>+k[0]===div).map(k=>+k.slice(2)).sort((a,b)=>b-a);
  if(!years.includes(year))year=years[0];
  const items=archive[div+'-'+year],stages=ord(items.map(m=>m.g)).sort((i,j)=>S.stages[i].localeCompare(S.stages[j]));
  if(!stages.includes(stage))stage=stages[0];
  const roster=options(items);
  if(!roster.includes(team))team=-1;
  const js=ord(items.map(m=>m.j));
  const gameDays=ord(items.map(m=>m.end));
  if(!js.includes(round))round=0;
  if(!gameDays.includes(cutoff))cutoff=0;
  const grp=stages.length>1&&tables?select('stage','Group',stages.map(i=>[i,S.stages[i]]),stage):'';
  const filt=tables?grp+select('cutoff','Through date',[[0,'Latest available'],...gameDays.reverse().map(d=>[d,date(d)])],cutoff)+select('venue','Venue',['All','Home','Away'].map(k=>[k,k]),locationFilter):
    select('round','Jornada',[[0,'All rounds'],...js.map(j=>[j,'Jornada '+j])],round)+select('team','Club',[[-1,'All clubs'],...ids(roster)],team);
  main.innerHTML=title(tables?'Standings':'Match results',tables?'Reconstructed from the results available on each date.':'65,115 records · 199 clubs · 96 seasons since 1928–29',toggle())+
    `<div class="filters card">${select('year','Season',years.map(y=>[y,season(y)]),year)}${filt}${btn('reset','Reset')}</div><div id="records"></div>`;
  on('year',v=>{year=+v;resetFilters();refresh();});
  on('round',v=>{round=+v;refresh();});
  on('team',v=>{team=+v;refresh();});
  on('stage',v=>{stage=+v;cutoff=0;refresh();});
  on('cutoff',v=>{cutoff=+v;refresh();});
  on('venue',v=>{locationFilter=v;refresh();});
  click('reset',()=>{resetFilters();year=2026;refresh();});
  if(tables)return table(items);
  const filtered=items.filter(m=>(!round||m.j===round)&&(team===-1||team===m.h||team===m.a));
  const played=filtered.filter(m=>!m.s);
  const counts=played.reduce((n,m)=>{n[m.result]++;n[3]+=m.hg+m.ag;return n;},[0,0,0,0]);
  const resultCounts=team<0?counts:record(played,team);
  const groups=Object.groupBy(filtered,m=>m.j);
  $('records').innerHTML=`<section class="card pad"><div class="between"><h2>${team===-1?leagues[div]:club(team)} · ${season(year)}</h2><strong>${filtered.length} records</strong></div>
    ${played.length?`<div class="summary">${[...(team<0?names:['Wins','Draws','Losses']),'Goals / game'].map((l,i)=>`<div><span>${l}</span><b>${i===3?(counts[3]/played.length).toFixed(2):resultCounts[i]}</b>${i<3?pct(resultCounts[i]/played.length):''}</div>`).join('')}</div>`:''}
    <p class="small muted">Summary counts use played matches. Open any result to see the statistics available before kickoff.</p>
    <div class="actions">${btn('scores','Results CSV ↓')+btn('allstats','Results + statistics CSV ↓')+(year>=1997?btn('vectors','Model inputs CSV ↓'):'')+btn('alltier','All seasons in '+leagues[div]+' ↓')}</div></section>
    <section class="card pad block" id="timeline"></section>
    ${filtered.length?Object.keys(groups).map(Number).sort((a,b)=>b-a).map(j=>`<section class="card pad block"><h2>Jornada ${j}</h2>${groups[j].map(m=>resultRow(m,true)).join('')}</section>`).join(''):'<p>No results for this club and round. Try all rounds.</p>'}`;
  timeline(years);
  click('scores',()=>csv('scores-'+div+'-'+year,[header,...filtered.map(line)]));
  click('allstats',async()=>{
    if(!filtered.length){notify('No matches selected');return;}
    const name='stats-'+filtered[0].key;
    try{await load('data/'+filtered[0].key);csv(name,[fullHeader,...filtered.map(fullLine)]);}catch(e){notify(e.message);}
  });
  click('vectors',async()=>{
    if(!filtered.length){notify('No matches selected');return;}
    try{
      await load('data/'+filtered[0].key);
      const rows=filtered.filter(m=>!m.s).map(m=>{
        const f=archiveInputs(m);
        return [m.id,iso(m.dt),S.clubs[m.h],S.clubs[m.a],...S.weights.keys.map(k=>f[k])];
      });
      csv('model-inputs-'+filtered[0].key,[['id','date','home_team','away_team',...S.weights.keys],...rows]);
    }catch(e){notify(e.message);}
  });
  click('alltier',()=>csv(leagues[div]+'-all',[header,...matches.filter(m=>m.d===div).reverse().map(line)]));
}
function table(items){
  const group=items.filter(m=>m.g===stage),teams=options(group);
  const rows=teams.map(t=>({t,w:0,d:0,l:0,gf:0,ga:0,n:0,pts:0,gd:0,form:[]}));
  const win=year>=1995?3:2;
  const carry=S.stages[stage].startsWith('Second phase')||(year===1934&&S.stages[stage]==='Final group');
  const relevant=items.filter(m=>m.g===stage||(carry&&m.g!==stage&&(year!==1934||teams.includes(m.h)&&teams.includes(m.a))));
  for(const m of relevant.sort((a,b)=>a.end-b.end)){
    if(cutoff&&m.end>cutoff||S.status[m.s]==='Annulled')continue;
    const outcome=(S.status[m.s]==='Overturned'||m.hg===null)?2:m.result;
    for(const home of [true,false]){
      if(locationFilter!=='All'&&home!==(locationFilter==='Home'))continue;
      const r=rows.find(x=>x.t===(home?m.h:m.a));if(!r)continue;
      const x=home?outcome:2-outcome;
      r.n++;r['wdl'[x]]++;r.gf+=home?m.hg:m.ag;r.ga+=home?m.ag:m.hg;r.gd=r.gf-r.ga;
      r.pts=win*r.w+r.d;r.form.push('WDL'[x]);
    }
  }
  rows.sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf);
  const labels=['#','Club','P','W','D','L','GF','GA','GD','Pts','Last 5'];
  const values=rows.map(r=>[rows.findIndex(o=>o.pts===r.pts&&o.gd===r.gd&&o.gf===r.gf)+1,S.clubs[r.t],r.n,r.w,r.d,r.l,r.gf,r.ga,r.gd,r.pts,r.form.slice(-5).join('')]);
  $('records').innerHTML=`<section class="card pad"><div class="between"><h2>${leagues[div]} · ${season(year)}</h2>${btn('tablecsv','CSV ↓')}</div>
    <p class="muted small">${win} points per win. Teams level on points are ranked by goal difference and goals scored. Official tie-breaks and point deductions may differ.${carry?' Includes points carried forward.':''}</p>
    ${grid(labels,values.map((vs,i)=>vs.map((v,k)=>k===1?`<button class="clubLink" data-team="${rows[i].t}">${year===2026?crest(rows[i].t,true):''}${esc(v)}</button>`:k===10?`<div class="form">${[...v].map(x=>`<span class="${x}">${x}</span>`).join('')}</div>`:v)),'league')}
    <p class="small muted">P played · W won · D drawn · L lost · GF goals for · GA goals against · GD goal difference · Pts points. Newest result on the right.</p></section>`;
  click('tablecsv',()=>csv('standings-'+div+'-'+year,[labels,...values]));
}
function dict(keys,values){return Object.fromEntries(keys.map((k,i)=>[k,values[i]]));}
function plain(v){return v===null||v===undefined?'—':typeof v==='number'?String(+v.toFixed(5)):esc(v);}
function detailsTable(name,keys,values,prefix='h_',other='a_'){
  if(!values)return '';
  const row=dict(keys,values);
  return `<details><summary>${name}</summary>${compare(keys.filter(k=>k.startsWith(prefix)).map(k=>[esc(k.slice(prefix.length).replaceAll('_',' ')),plain(row[k]),plain(row[other+k.slice(prefix.length)])]))}</details>`;
}
async function inspect(id){
  const m=byId[id],ticket=++dialogTicket;
  const dlg=$('detail');$('inside').innerHTML=loading;dlg.showModal();dlg.scrollTop=0;
  try{
    await Promise.all([load('data/'+m.key),...(m.dt>=20231213?[load('backtest')]:[])]);
    if(ticket!==dialogTicket)return;
    const [stats,ctx,xi]=S.parts[m.key][m.id],r=dict(S.fields,stats),v=ctx?dict(S.contextKeys,ctx):null,test=S.picks?.[m.id];
    const head=`<p class="muted small">${leagues[m.d]} · ${season(m.y)} · Jornada ${m.j} · ${date(m.dt)}</p>
    <h2 class="scoreline"><span>${club(m.h)}</span><b>${m.hg??'–'} – ${m.ag??'–'}</b><span>${club(m.a)}</span></h2>
    <p class="small muted">${esc(S.stages[m.g])} · ${S.status[m.s]}${m.end!==m.dt?' · Finished '+date(m.end):''}${m.s?' · Excluded from model targets':''}</p>`;
    const rows=[['Table position','position'],['Points','table_pts'],['Games played','table_n'],['Goals scored','season_gf'],['Goals conceded','season_ga'],['Rest days','rest_days'],['Elo','elo'],['Previous position','prev_position']];
    const xkeys=['Usual XI','Expected XI','Weighted XI','Correct starters','Confirmed XI','Rated starters','Eligible'];
    $('inside').innerHTML=head+`
    ${test?`<h3>Pre-match forecast</h3>${outcome(test[0])}<p class="small muted">Without odds · ${pick(test[0])===m.result?'Correct pick':'Missed pick'}</p><details><summary>Reference forecast · ${esc(test[2])}</summary>${outcome(test[1])}</details>`:''}
    <h3>Before the match</h3>${compare(rows.map(([label,k])=>[label,...['h_','a_'].map(p=>k==='elo'?Math.round(r[p+k]):r[p+k])]))}
    ${v?`<p class="muted small">City distance ${fmt(v.travel_km)} km · Elevation change ${v.altitude_change} m</p>`:''}
    ${xi?`<details><summary>Starting eleven comparison</summary><p class="small muted">Team averages on the player rating scale. Confirmed strength and overlap are retrospective. Missing ratings limit comparisons.</p>${compare(xkeys.slice(0,-1).map((label,i)=>[label,plain(xi[i]),plain(xi[7+i])]))}</details>`:''}
    ${detailsTable('All league statistics',S.fields,stats)}
    ${detailsTable('Schedule, form and shot statistics',S.contextKeys,ctx)}
    <div class="actions">${btn('matchcsv','Download match statistics ↓')}${S.pairs[m.h+'-'+m.a]?btn('rematch','Try with 2026–27 teams →'):''}</div>`;
    click('matchcsv',()=>csv(id,[fullHeader,fullLine(m)]));
    click('rematch',()=>{dlg.close();location.hash='predict/'+m.h+'-'+m.a;});
  }catch(e){$('inside').textContent=e.message;}
}
function pager(id,index,length,size){
  const count=Math.ceil(length/size);
  return count<=1?'':`<div class="pager"><button class="btn" id="${id}prev" ${!index?'disabled':''}>← Previous</button> Page ${index+1} of ${count} <button class="btn" id="${id}next" ${index>=count-1?'disabled':''}>Next →</button></div>`;
}
function research(){
  main.innerHTML=title('Research','Three years of forecasts · 13 December 2023 to 12 December 2026',link('predict','Try a prediction'))+`
  <section class="card pad"><div class="between"><h2>One pick for every game</h2>${select('scope','Division',leagues.map((k,i)=>[i,k]),testLeague,'compact')}</div>
  <div id="baseline"></div>
  <p>Every match gets one pick for a home win (1), a draw (X) or an away win (2). The football model uses 88 inputs. The odds-assisted reference had 2,491 closing prices, 13 earlier estimates and three history-only forecasts.</p>
  <p>The last training results were on 4 June 2023. Later results update the teams’ records only after each match finishes. We revisited the same test period during development, so the numbers describe past performance. The target of 80% across all matches remains out of reach in these experiments.</p></section>
  <section class="card pad block" id="audit"><div class="between"><h2>Check the predictions</h2>${btn('testcsv','CSV ↓')}</div>
   <div class="filters">${select('method','Model',[[0,'Football only'],[1,'Odds-assisted reference']],testModel)+select('confidence','Minimum confidence',[0,.4,.5,.6,.7,.8,.88].map(v=>[v,v?pct(v,0):'No cutoff']),minConfidence)+select('correct','Show',['All','Hits','Misses','Home wins','Draws','Away wins'].map(v=>[v,v]),testFilter)}</div>
   <div id="testRows"></div>
  </section>
  <section class="card pad block"><div class="between"><h2>Training a neural network</h2>${select('training','Training run',Object.keys(runs()).map(v=>[v,v]),'2023 · DNN · 137','compact')}</div>
  <p class="small">Choose a training year, network and random seed. Each point is one pass through the training matches. The browser predictor uses the separate 88-input logistic model.</p><div id="charts"></div></section>
  <section class="card pad block" id="experiments"><div class="between"><h2>Experiment archive</h2>${btn('studycsv','CSV ↓')}</div>
   <p>Explore the model comparisons, draw and upset tests, player and coach studies, and training logs. The model weights table includes alternative fits. These experiments share test matches.</p>
   <div class="filters">${select('study','Study',Object.keys(S.studies).map((s,i)=>[i,s]),study)}<label class="control"><span>Filter rows</span><input type="search" placeholder="Method, division, year…" id="search"></label></div>
   <div id="studyRows"></div>
  </section>
  <section class="card pad block prose" id="sources"><h2>Data and method</h2>
  <p>The two men’s league archives start in 1928–29. Separate cup and promotion ties are outside their scope. Team names are standardized. There are 65,059 ordinary results and 56 exceptional records, including annulments and rulings. Tables use result completion dates and carry points into the relevant historical phases. Select a match under <a href="#results">Results</a> for its pre-match numbers or download a full season with the statistics included.</p>
  <p>Current crests are shown as published in LaLiga’s <a href="https://www.laliga.com/laliga-easports/clubes">Primera</a> and <a href="https://www.laliga.com/laliga-hypermotion/clubes">Segunda</a> directories. Each crest belongs to its club. Jornada is an independent project. The illustrated stadium is fictional.</p>
  <p>We used <a href="https://www.bdfutbol.com/">BDFutbol</a>, <a href="https://www.rsssf.org/">RSSSF</a>, <a href="https://www.laliga.com/">LaLiga</a>, club reports and newspaper archives. <a href="https://www.football-data.co.uk/spainm.php">Football-Data</a> provided comparisons, match statistics and market data. Travel estimates use city coordinates and terrain elevations from <a href="https://www.geonames.org/">GeoNames</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Distances are straight lines between cities.</p>
  <p>The lineup studies used <a href="https://github.com/fm-devlab/11footy-dataset">11footy</a> (adapted to team summaries under <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>), ESPN team sheets and historical ratings from <a href="https://www.kaggle.com/datasets/stefanoleone992/ea-sports-fc-24-complete-player-dataset">FIFA 15 to FC 24</a>, <a href="https://www.kaggle.com/datasets/nyagami/ea-sports-fc-25-database-ratings-and-stats">FC 25</a>, <a href="https://www.kaggle.com/datasets/rovnez/fc-26-fifa-26-player-data">FC 26</a> and <a href="https://www.kaggle.com/datasets/mikedpad/ea-sports-fc27-player-ratings">FC 27</a>. Coaching and availability studies drew on club announcements, Wikipedia season histories and Transfermarkt records via <a href="https://github.com/withqwerty/availability-data">withqwerty</a> and <a href="https://github.com/dcaribou/transfermarkt-datasets">dcaribou</a>. Individual injury and player records are omitted.</p>
  <details><summary>Reading the data files</summary>
  <p>Home and away fields use h and a prefixes. The season, venue, previous season, last five, last ten and head-to-head groups use n, w, d, l, gf, ga and ppg for games, wins, draws, losses, goals for, goals against and points per game. Form uses three points per win throughout. Tables use two until 1995–96. Shared ranks are possible.</p>
  <p>Context fields begin in 1997–98. Adjusted rates shrink small samples toward the league average. Zero in a shot feature can mean no past observations. Blank cells indicate unavailable statistics. Lineup strength is a team mean, based on the ratings available at the time. Confirmed lineups, starter overlap and outcomes should be excluded from pre-match training inputs.</p>
  <p>Experiment accuracy, precision, coverage and recall are fractions. A smaller log loss or Brier score indicates better probability forecasts. The confidence filter uses the highest probability for each match. Very high cutoffs leave few games and mostly select the strongest favourites.</p></details>
  <p><a href="../posts/predicting-spanish-football/">Read the project notes on Small Web Lab →</a></p></section>`;
  on('scope',v=>{testLeague=+v;testPage=0;audit();});
  on('method',v=>{testModel=+v;testPage=0;audit();});
  on('confidence',v=>{minConfidence=+v;testPage=0;audit();});
  on('correct',v=>{testFilter=v;testPage=0;audit();});
  on('study',v=>{study=+v;studyPage=0;$('search').value='';showStudy();});
  $('search').oninput=()=>{studyPage=0;showStudy();};
  audit();showStudy();training();on('training',training);
  if(location.hash==='#research/sources')$('sources').scrollIntoView();
}
function runs(){
  return Object.groupBy(S.studies['Neural network training'].slice(1),r=>r.slice(1,4).join(' · '));
}
function training(){
  const data=runs()[$('training').value];
  $('charts').innerHTML=[['Training loss',9],['Gradient norm (L2)',10]].map(([label,i])=>{
    const v=data.map(row=>row[i]),lo=Math.min(...v),hi=Math.max(...v);
    const points=v.map((n,k)=>[16+k*43,103-84*(n-lo)/(hi-lo||1)]);
    return `<figure><figcaption>${label} <strong>${v[0].toFixed(4)} → ${v.at(-1).toFixed(4)}</strong></figcaption>
    <svg role="img" aria-label="${label} per epoch, from ${v[0].toFixed(4)} to ${v.at(-1).toFixed(4)}" viewBox="0 0 420 140">
    <path d="M16 19h387M16 61h387M16 103h387" stroke="#cfdbd4" fill="none" stroke-dasharray="4 5"/>
    <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.6"/>
    ${points.map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="4" fill="currentColor"><title>Epoch ${k+1} · ${v[k].toFixed(5)}</title></circle><text x="${x}" y="131" font-size="12" text-anchor="middle" fill="#435b55">${k+1}</text>`).join('')}</svg></figure>`;
  }).join('');
}
function audit(){
  const all=matches.filter(m=>S.picks[m.id]&&(!testLeague||m.d===testLeague));
  const baseline=[0,1,2].map(i=>all.filter(m=>m.result===i).length);
  const hits=[0,1].map(i=>all.filter(m=>pick(S.picks[m.id][i])===m.result).length);
  $('baseline').innerHTML=`<div class="summary">${['Always home','Football only','Odds-assisted'].map((l,i)=>{
    const n=[baseline[0],...hits][i];return `<div><span>${l}</span><b>${pct(n/all.length,2)}</b>${fmt(n)} / ${fmt(all.length)}</div>`;
  }).join('')}</div>
  <h3>What actually happened</h3>${outcome(baseline.map(n=>n/all.length),0,0,names.map((l,i)=>l+' · '+fmt(baseline[i])))}`;
  const set=all.map(m=>{
    const p=S.picks[m.id][testModel],top=pick(p);
    return {m,p,top,hit:top===m.result};
  }).filter(({p,top,m,hit})=>p[top]>=minConfidence&&({'All':true,Hits:hit,Misses:!hit,'Home wins':m.result===0,Draws:m.result===1,'Away wins':m.result===2})[testFilter]);
  const n=set.length,k=set.filter(r=>r.hit).length;
  $('testRows').innerHTML=`<div class="between"><h3>${n?pct(k/n,2)+' · '+fmt(k)+' of '+fmt(n)+' correct':'No qualifying matches'}</h3><span class="muted small">${pct(n/all.length)} of test games shown</span></div>
    ${n?grid(['Date','Match','1','X','2','Pick','Result','Hit'],set.slice(testPage*10,testPage*10+10).map(({m,p,top,hit})=>[date(m.dt),`<button class="clubLink" data-match="${m.id}">${club(m.h)} · ${club(m.a)}</button>`,...p.map(x=>pct(x)),signs[top],m.hg+'–'+m.ag,hit?'Yes':'No'])):''}${pager('test',testPage,n,10)}`;
  click('testprev',()=>{testPage--;audit();});click('testnext',()=>{testPage++;audit();});
  click('testcsv',()=>csv('backtest',[header.concat(['method','home_probability','draw_probability','away_probability','pick','hit']),...set.map(({m,p,top,hit})=>line(m).concat([testModel?S.picks[m.id][2]:'football',...p,signs[top],+hit]))]));
}
function showStudy(){
  const title=Object.keys(S.studies)[study],[header,...rows]=S.studies[title];
  const q=$('search').value.trim().toLowerCase();
  const shown=rows.filter(v=>!q||v.join(' ').toLowerCase().includes(q));
  $('studyRows').innerHTML=`<p class="muted small">${fmt(shown.length)} rows · ${header.length} columns · Scroll across for every measure</p>`+
    grid(header.map(k=>esc(k.replaceAll('_',' '))),shown.slice(studyPage*10,studyPage*10+10).map(row=>row.map(plain)))+pager('stud',studyPage,shown.length,10);
  click('studyprev',()=>{studyPage--;showStudy();});click('studynext',()=>{studyPage++;showStudy();});
  click('studycsv',()=>csv(title.toLowerCase().replaceAll(' ','-'),[header,...shown]));
}
function hash(){
  if(view==='predict')return '#predict/'+home+'-'+away;
  if(view==='research')return '#research';
  return '#'+view+'/'+div+'/'+year+'/'+(view==='results'?round+'/'+team:stage+'/'+cutoff+'/'+locationFilter);
}
function refresh(){
  render();
  if(view!=='research')history.replaceState(null,'',hash());
}
async function render(){
  const ticket=++active;
  document.querySelectorAll('nav a').forEach(el=>{
    if(el.hash==='#'+view)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
  document.title=({predict:'Match predictor',tables:'Standings',results:'Match results',research:'Research'})[view]+' · Jornada | Small Web Lab';
  try{
    if(view==='predict'){predictor();return;}
    if(!matches||view==='research'&&!S.studies)main.innerHTML=loading;
    if(view==='research')await Promise.all([loadArchive(),load('research'),load('backtest')]);
    else await loadArchive();
    if(ticket!==active)return;
    if(view==='research')research();else browse();
    if(view!=='research'&&hash()!==location.hash)history.replaceState(null,'',hash());
  }catch(e){main.innerHTML=`<p>${esc(e.message)}</p>${btn('retry','Retry')}`;click('retry',render);console.error(e);}
}
function route(){
  if(location.hash==='#main'){main.focus();return;}
  if($('detail').open)$('detail').close();
  const [page,x,y,g,t,v]=location.hash.slice(1).split('/');
  view=['results','tables','research'].includes(page)?page:'predict';
  if(view==='predict'){
    if(x&&Object.hasOwn(S.pairs,x)){
      [home,away]=x.split('-').map(Number);div=leagues.indexOf(S.teams[home].division);
    }
    history.replaceState(null,'',hash());
  }else if(view!=='research'&&x){
    div=x==='2'?2:1;year=+y;resetFilters();
    if(view==='results'){round=+g||0;team=t===undefined?-1:+t;}
    else{stage=+g||0;cutoff=+t||0;locationFilter=['Home','Away'].includes(v)?v:'All';}
  }
  window.scrollTo(0,0);render();
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target)return;
  const data=target.dataset;
  if(data.div)switchLeague(+data.div);
  if(data.match)inspect(data.match);
  if(data.pair){location.hash='predict/'+data.pair;window.scrollTo(0,0);}
  if(data.team){team=+data.team;round=0;location.hash='results/'+div+'/'+year+'/0/'+team;}
});
click('close',()=>$('detail').close());
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close();};
window.addEventListener('hashchange',route);
route();
