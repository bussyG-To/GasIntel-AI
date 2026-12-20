import {states,industries,examples,leadScore,rankStates,opportunity,savings,forecast,proposal,parseCSV,toCSV} from './model.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'₦'+Math.round(v).toLocaleString('en-NG');
const compact=v=> '₦'+(v>=1e9?(v/1e9).toFixed(2)+'bn':v>=1e6?(v/1e6).toFixed(1)+'m':v>=1e3?(v/1e3).toFixed(1)+'k':Math.round(v));
const num=v=>Math.round(v).toLocaleString('en-NG');
const storeKey='gasintel-prospects-v1';
let prospects=[];try{const saved=localStorage.getItem(storeKey);prospects=saved?JSON.parse(saved):structuredClone(examples);if(!Array.isArray(prospects))throw Error();}catch{prospects=structuredClone(examples);}
let activeProspect='', stateFilter='',industryFilter='',query='',growth=0,dieselPrice=1200,gasRatio=.72;
const titles={overview:'Overview',prospects:'Customer discovery',expansion:'State expansion',calculator:'Conversion calculator',assistant:'Sales assistant',data:'Data & methodology'};
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(prospects));}catch{toast('Browser storage unavailable; export your data before closing.');}}
let toastTimer;function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),4000);}
function download(name,content,type='text/plain'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function goto(p){location.hash=p;}
function head(title,sub,action=''){return '<div class="page-head"><div><h1>'+title+'</h1><p class="subtitle">'+sub+'</p></div>'+action+'</div>';}
function metric(label,value,note,symbol){return '<div class="card metric"><div class="label">'+label+'<span class="symbol">'+symbol+'</span></div><div class="value">'+value+'</div><small>'+note+'</small></div>';}
function badge(score){return '<span class="score '+(score<70?'low':'')+'">'+score+' / 100</span>';}
function options(list,selected){return list.map(x=>'<option '+(x===selected?'selected':'')+' value="'+esc(x)+'">'+esc(x)+'</option>').join('');}
function table(rows,full=false){
 if(!rows.length)return '<div class="empty">No matching prospects. Adjust your filters or import more data.</div>';
 return '<div class="table-wrap"><table><thead><tr><th>Prospect</th><th>State</th><th>Industry</th><th>Diesel / mo.</th><th>Lead score</th>'+(full?'<th>Status</th>':'')+'<th></th></tr></thead><tbody>'+rows.map(p=>'<tr><td><strong>'+esc(p.name)+'</strong></td><td>'+esc(p.state)+'</td><td>'+esc(p.industry)+'</td><td>'+num(p.litres)+' L</td><td>'+badge(leadScore(p))+'</td>'+(full?'<td><select aria-label="Status for '+esc(p.name)+'" data-status="'+esc(p.id)+'">'+options(['New','Contacted','Qualified','Negotiation','Closed','Not pursuing'],p.status)+'</select></td>':'')+'<td><button class="secondary" data-proposal="'+esc(p.id)+'">Brief ↗</button></td></tr>').join('')+'</tbody></table></div>';
}
function chart(history,pred){
 const data=[...history,...pred],max=Math.max(...data,1);
 return '<div class="chart" aria-label="Illustrative monthly spend forecast">'+data.map((v,i)=>'<div class="chart-col '+(i>=history.length?'future':'')+'" title="Month '+(i+1)+': '+money(v)+'"><span style="height:'+Math.max(1,v/max*100)+'%"></span></div>').join('')+'</div><div class="chart-labels">'+data.map((_,i)=>'<span>M'+(i+1)+'</span>').join('')+'</div><div class="legend"><span><i></i> Synthetic history</span><span class="future"><i></i> Model projection</span></div>';
}
function stateBars(ranked){const max=Math.max(...ranked.map(r=>r.spend),1);return '<div class="bars">'+ranked.slice(0,6).map(r=>'<div class="barrow"><strong style="text-align:left">'+esc(r.state)+'</strong><div class="track"><div class="fill" style="width:'+r.spend/max*100+'%"></div></div><strong>'+compact(r.spend)+'</strong></div>').join('')+'</div>';}
function overview(){
 const unclosed=prospects.filter(p=>!['Closed','Not pursuing'].includes(p.status));
 const ranked=rankStates(unclosed,dieselPrice,gasRatio), spend=ranked.reduce((n,r)=>n+r.spend,0), hi=unclosed.filter(p=>leadScore(p)>=70).length;
 const history=[.75,.8,.78,.89,.94,1].map(f=>Math.round(spend*f));
 return head('Market overview','Explore potential industrial demand and commercial opportunities across Nigeria.','<button class="primary" data-go="prospects">Discover prospects ↗</button>')+
 '<div class="hero"><div><div class="eyebrow">AKK CORRIDOR · MARKET EXPANSION</div><h2>Turn gas availability into commercial opportunity.</h2><p>Explore potential customers and compare state-level opportunities before investing in new markets.</p></div><button class="secondary" data-go="expansion">Explore expansion →</button></div>'+
 '<div class="stats">'+metric('Active prospects',num(unclosed.length),'Sample & locally imported leads','◎')+metric('High-priority leads',num(hi),'Demo score ≥ 70','✦')+metric('Potential gas spend',compact(spend),'Illustrative monthly spend','₦')+metric('Markets covered',num(ranked.length),'States and FCT in dataset','⌖')+'</div>'+
 '<div class="panels"><section class="card"><div class="panel-head"><div><h2>Market opportunities</h2><p class="note">Illustrative monthly gas spend by state</p></div><button class="secondary" data-go="expansion">View all</button></div>'+stateBars(ranked)+'</section><section class="card"><div class="panel-head"><div><h2>Spend outlook</h2><p class="note">Linear trend on generated scenario history</p></div><span class="pill">6-month forecast</span></div>'+chart(history,forecast(history))+'</section></div>'+
 '<section class="card"><div class="panel-head"><div><h2>Priority customer prospects</h2><p class="note">Ranked by synthetic-trained model score</p></div><button class="secondary" data-go="prospects">All prospects</button></div>'+table([...unclosed].sort((a,b)=>leadScore(b)-leadScore(a)).slice(0,5))+'</section>';
}
function discovery(){
 return head('Customer discovery','Search, qualify and manage your industrial sales pipeline.','<button class="primary" id="add-toggle">+ Add prospect</button>')+
 '<section class="card" id="add-panel" hidden><h2>Add a prospect</h2><form id="new-prospect"><div class="fields"><label class="wide">Company name<input name="name" required maxlength="120"></label><label>State<select name="state">'+options(states)+'</select></label><label>Industry<select name="industry">'+options(industries)+'</select></label><label>Monthly diesel consumption (L)<input type="number" min="0" step="1" name="litres" required></label><label>Conversion readiness (0–1)<input type="number" min="0" max="1" step=".01" name="readiness" value=".5" required></label><label>Supply access estimate (0–1)<input type="number" min="0" max="1" step=".01" name="access" value=".5" required></label><label>Purchase interest (0–1)<input type="number" min="0" max="1" step=".01" name="interest" value=".5" required></label></div><button class="primary">Save prospect</button></form></section>'+
 '<section class="card top-spaced"><div class="filters"><input id="search" aria-label="Search prospects" placeholder="Search companies, states or sectors…" value="'+esc(query)+'"><select id="state-filter" aria-label="State filter"><option value="">All states</option>'+options(states,stateFilter)+'</select><select id="industry-filter" aria-label="Industry filter"><option value="">All industries</option>'+options(industries,industryFilter)+'</select></div><p id="result-count" class="note"></p><div id="prospect-table"></div></section><p class="notice">Scores are generated by a k-nearest-neighbours classifier trained on synthetic examples. They are relative screening signals, not validated conversion probabilities.</p>';
}
function listing(){
 const rows=prospects.filter(p=>(!stateFilter||p.state===stateFilter)&&(!industryFilter||p.industry===industryFilter)&&[p.name,p.state,p.industry].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>leadScore(b)-leadScore(a));
 $('#result-count').textContent=rows.length+' prospects';$('#prospect-table').innerHTML=table(rows,true);
}
function expansion(){
 const ranked=rankStates(prospects.filter(p=>!['Closed','Not pursuing'].includes(p.status)),dieselPrice,gasRatio);
 return head('State expansion simulator','Compare markets using editable scenario assumptions.')+
 '<div class="panels"><section class="card"><h2>Scenario inputs</h2><div class="fields"><label>Diesel price assumption (₦/L)<input id="scenario-diesel" type="number" min="0" step="1" value="'+dieselPrice+'"></label><label>Gas spend as % of diesel spend<input id="scenario-ratio" type="number" min="0" max="200" step="1" value="'+Math.round(gasRatio*100)+'"></label><label>Forecast monthly scenario growth (%)<input id="scenario-growth" type="number" min="-20" max="30" step="1" value="'+growth+'"></label></div><button class="primary" id="run-scenario">Recalculate scenario</button><p class="notice">These are assumptions, not tariffs or offers. Gas spend is not profit. Delivery availability and licences must be validated separately.</p></section><section class="card"><h2>Top markets</h2><p class="subtitle">Monthly opportunity ranking from current data</p><div class="top-spaced">'+stateBars(ranked)+'</div></section></div>'+
 '<section class="card"><div class="panel-head"><div><h2>State opportunity comparison</h2><p class="note">Sorted by modelled annual gas expenditure</p></div></div><div class="table-wrap"><table><thead><tr><th>Market</th><th>Prospects</th><th>Diesel L/mo.</th><th>Avg. lead score</th><th>Gas spend / mo.</th><th>Annualised spend</th></tr></thead><tbody>'+ranked.map(r=>'<tr><td><strong>'+esc(r.state)+'</strong></td><td>'+r.count+'</td><td>'+num(r.litres)+'</td><td>'+badge(r.score)+'</td><td>'+compact(r.spend)+'</td><td>'+compact(r.spend*12)+'</td></tr>').join('')+'</tbody></table></div></section>'+
 '<section class="card top-spaced"><h2>Six-month scenario forecast</h2><p class="subtitle">Synthetic history and linear regression, with editable scenario growth.</p>'+(()=>{const s=ranked.reduce((sum,r)=>sum+r.spend,0),h=[.75,.8,.78,.89,.94,1].map(x=>Math.round(x*s));return chart(h,forecast(h,6,growth));})()+'</section>';
}
function calculator(){
 return head('Conversion calculator','Compare diesel and gas operating costs before preparing a proposal.')+
 '<div class="panels"><section class="card"><h2>Customer energy profile</h2><form id="calculator-form"><div class="fields"><label>Monthly diesel consumption (L)<input name="litres" type="number" min="0" required value="10000"></label><label>Diesel price (₦/L)<input name="dieselPrice" type="number" min="0" required value="1200"></label><label>Equivalent monthly gas cost (₦)<input name="gasCost" type="number" min="0" required value="7500000"></label><label>Conversion investment (₦)<input name="conversion" type="number" min="0" required value="30000000"></label><label>Extra monthly maintenance (₦)<input name="extraMaintenance" type="number" min="0" required value="0"></label></div><button class="primary">Calculate savings</button></form><p class="notice">Enter equivalent energy delivery costs, verified consumption, and actual conversion costs. This tool does not engineer or approve a fuel conversion.</p></section><section class="card result" id="calc-result" aria-live="polite"></section></div>';
}
function calcResult(){
 const data=Object.fromEntries(new FormData($('#calculator-form')));try{const r=savings(data);$('#calc-result').innerHTML='<h2>Estimated monthly savings</h2><div class="value">'+money(r.monthly)+'</div><p class="note">Illustrative operating cost difference</p><div class="result-grid"><div>Annual savings<strong>'+compact(r.annual)+'</strong></div><div>Cost change<strong>'+r.percent.toFixed(1)+'%</strong></div><div>Diesel spend<strong>'+compact(r.baseline)+'</strong></div><div>Gas + maintenance<strong>'+compact(r.alternative)+'</strong></div><div>Simple payback<strong>'+(r.payback===null?'N/A':r.payback.toFixed(1)+' months')+'</strong></div></div><p class="note">Excludes financing, taxes and engineering-specific costs unless entered. Negative savings indicate higher operating costs.</p>';}catch(e){toast(e.message);}
}
function assistant(){
 if(!prospects.some(p=>p.id===activeProspect))activeProspect=prospects[0]?.id||'';
 return head('Sales assistant','Produce a draft customer opportunity brief from your structured prospect data.')+
 '<section class="card"><h2>Opportunity brief generator</h2><p class="subtitle">Model-assisted scoring and a structured, non-binding sales template. No external AI service required.</p><div class="fields"><label class="wide">Choose prospect<select id="brief-prospect">'+prospects.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===activeProspect?'selected':'')+'>'+esc(p.name)+' · '+esc(p.state)+'</option>').join('')+'</select></label></div><div class="row-actions"><button class="primary" id="generate-brief" '+(!prospects.length?'disabled':'')+'>Generate brief</button><button class="secondary" id="download-brief" '+(!prospects.length?'disabled':'')+'>↓ Download .txt</button></div><pre id="brief" class="proposal"></pre><p class="notice">All drafts require human review. This tool neither contacts customers nor creates contracts or offers.</p></section>';
}
function brief(){const p=prospects.find(p=>p.id===activeProspect);$('#brief').textContent=p?proposal(p,dieselPrice,gasRatio):'Add or import prospects to generate a brief.';}
function dataPage(){
 return head('Data & methodology','Manage your local dataset and understand the assumptions behind this prototype.')+
 '<div class="panels"><section class="card"><h2>Dataset management</h2><p class="subtitle">'+prospects.length+' prospects currently stored in this browser.</p><div class="management top-spaced"><button class="secondary" id="template">↓ CSV template</button><label>Import CSV<input id="import" type="file" accept=".csv,text/csv"></label></div><p class="notice">CSV columns: name, state, industry, litres, readiness, access, interest. Ratings must be 0–1. Imports append to current data and remain local to this browser.</p><button class="secondary" id="reset">Reset demo data</button></section><section class="card"><h2>Model information</h2><ul class="source-list"><li>Lead scoring: weighted 9-nearest-neighbours classifier with 96 synthetic examples.</li><li>Demand proxy: diesel litres × price × assumed gas spend ratio; not gas volume.</li><li>Forecast: ordinary least squares trend on explicitly generated scenario history.</li><li>Sales assistant: deterministic template generator, not an LLM or autonomous agent.</li><li>No API keys, backend, live market feed or validated predictive performance in this release.</li></ul></section></div>'+
 '<section class="card"><h2>Context and limitations</h2><ul class="source-list"><li><a href="https://nnpcgroup.com/insights/press-release-akk-nnpc-delivers-first-gas-to-abuja" target="_blank" rel="noopener noreferrer">NNPC: First gas to Abuja (16 Dec 2026)</a> — corridor context, not the source of the demo figures.</li><li><a href="https://pia.gov.ng/wp-content/uploads/2022/07/Midstream-and-Downstream-Petroleum-Operations-Regulations-2022.pdf" target="_blank" rel="noopener noreferrer">Midstream and downstream operations regulations</a> — evaluate licensing and approvals before operational decisions.</li><li>All company names in the bundled dataset are fictional examples. No real customer commitments or market values are implied.</li><li>Before deployment: obtain customer consent and data governance, calibrate with verified historical sales outcomes, validate model performance, and engage licensed gas engineering and regulatory specialists.</li></ul></section>';
}
const pages={overview,prospects:discovery,expansion,calculator,assistant,data:dataPage};
function render(){const page=location.hash.slice(1);const key=Object.hasOwn(pages,page)?page:'overview';$('#crumb').textContent=titles[key];document.querySelectorAll('[data-page]').forEach(a=>{a.classList.toggle('active',a.dataset.page===key);if(a.dataset.page===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});$('#view').innerHTML=pages[key]();
 if(key==='prospects')listing();if(key==='calculator')calcResult();if(key==='assistant')brief();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;const id=button.id;
 if(button.dataset.go)goto(button.dataset.go);
 if(button.dataset.proposal){activeProspect=button.dataset.proposal;goto('assistant');}
 if(id==='export')download('gasintel-prospects.csv',toCSV(prospects),'text/csv');
 if(id==='add-toggle')$('#add-panel').hidden=!$('#add-panel').hidden;
 if(id==='run-scenario'){
 const d=Number($('#scenario-diesel').value),r=Number($('#scenario-ratio').value),g=Number($('#scenario-growth').value);
 if(![d,r,g].every(Number.isFinite)||d<0||r<0||r>200||g< -20||g>30){toast('Enter valid scenario assumptions.');return;}dieselPrice=d;gasRatio=r/100;growth=g;render();toast('Scenario updated.');
 }
 if(id==='generate-brief')brief();
 if(id==='download-brief')download('gasintel-opportunity-brief.txt',$('#brief').textContent);
 if(id==='template')download('gasintel-template.csv','name,state,industry,litres,readiness,access,interest\nExample company,FCT,Manufacturing,10000,0.5,0.5,0.5','text/csv');
 if(id==='reset'&&confirm('Replace all local prospects with the original synthetic demo data? Export first to keep your changes.')){prospects=structuredClone(examples);persist();render();toast('Demo data restored.');}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;listing();}});
document.addEventListener('change',async e=>{
 const t=e.target;if(t.id==='state-filter'){stateFilter=t.value;listing();}
 if(t.id==='industry-filter'){industryFilter=t.value;listing();}
 if(t.dataset.status){const p=prospects.find(p=>p.id===t.dataset.status);if(p){p.status=t.value;persist();toast('Status saved.');}}
 if(t.id==='brief-prospect'){activeProspect=t.value;brief();}
 if(t.id==='import'&&t.files[0]){try{if(t.files[0].size>2_000_000)throw Error('Maximum CSV size is 2 MB.');const imported=parseCSV(await t.files[0].text());prospects.push(...imported);persist();render();toast(imported.length+' prospects imported.');}catch(err){toast(err.message);}}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='calculator-form')calcResult();if(e.target.id==='new-prospect'){const p=Object.fromEntries(new FormData(e.target));p.name=p.name.trim();if(!p.name){toast('Enter a company name.');return;}for(const k of ['litres','readiness','access','interest'])p[k]=Number(p[k]);p.id=crypto.randomUUID();p.status='New';prospects.push(p);persist();query='';stateFilter='';industryFilter='';render();toast('Prospect saved.');}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});render();
