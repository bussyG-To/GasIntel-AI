// Explainable local acquisition agent: retrieval + evidence-aware planning, not an LLM.
import {corridorStates} from './market.js';
export const stages=['Research','Qualified','Contacted','Meeting','Proposal','Won','Lost'];
export const objectives=['Industrial gas supply','CNG / virtual pipeline','Diesel-to-gas conversion'];
const stop=new Set(['a','the','and','of','in','for','to','with','gas','company','limited','ltd','plc']);
const tokens=s=>String(s||'').toLowerCase().match(/[a-z0-9]+/g)?.filter(t=>!stop.has(t))||[];
const usefulTerms={
 'Industrial gas supply':'cement manufacturing mineral processing fertilizer beverages food flour feed milling sugar construction chemical tile',
 'CNG / virtual pipeline':'food beverages rice milling processing feed packaging manufacturing logistics power',
 'Diesel-to-gas conversion':'manufacturing power processing milling beverages cement food feed',
};
export function rankCandidates(records, campaign={}){
 const {state='',sector='',query='',objective=objectives[0],corridorOnly=false}=campaign;
 const rows=records.filter(r=>(!state||r.state===state)&&(!sector||r.sector===sector)&&(!corridorOnly||corridorStates.includes(r.state)));
 const corpus=rows.map(r=>tokens([r.name,r.state,r.city,r.sector,r.industry,r.note].join(' ')));
 const q=tokens(query), hints=new Set(tokens(usefulTerms[objective]||''));
 const weight=t=>Math.log((rows.length+1)/(1+corpus.filter(doc=>doc.includes(t)).length))+1;
 return rows.map((r,i)=>{
  const doc=new Set(corpus[i]), qWeight=q.reduce((n,t)=>n+weight(t),0), matched=q.filter(t=>doc.has(t));
  if(q.length&&!matched.length)return null;
  const relevance=q.length?matched.reduce((n,t)=>n+weight(t),0)/qWeight:0;
  const sectorFit=[...hints].filter(t=>doc.has(t)).length;
  const parts=[['Source recorded',r.sourceUrl?20:0],['Sector alignment',Math.min(sectorFit*10,25)],['AKK corridor geography',corridorStates.includes(r.state)?15:0],['Published scale',r.capacity?10:0],['Public evidence needs recheck',/confirm|recheck|registered/i.test(r.note||'')?-10:0],['Campaign text match',q.length?Math.round(relevance*30):0]];
  const score=Math.max(0,Math.min(100,parts.reduce((n,p)=>n+p[1],0)));
  return {record:r,score,reasons:parts.filter(p=>p[1]!==0).map(([label,points])=>({label,points})),matched};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.record.name.localeCompare(b.record.name));
}
export function nextAction(lead,today=new Date().toISOString().slice(0,10)){
 if(lead.stage==='Won'||lead.stage==='Lost')return 'Closed — no automatic follow-up';
 if(lead.doNotContact)return 'Do not contact — research only';
 if(lead.followUp&&lead.followUp<=today)return 'Follow up on the recorded date; check previous outreach first';
 const actions={Research:'Verify operating status, current fuel mix and procurement contact',Qualified:'Prepare an approved discovery email and request energy profile',Contacted:'Confirm receipt and ask for a suitable discovery meeting',Meeting:'Document energy requirements and agreed next steps',Proposal:'Confirm pricing, supply feasibility and approvals before a quote'};
 return actions[lead.stage]||actions.Research;
}
export function queueLeads(records,existing={},ids=[],today=new Date().toISOString().slice(0,10)){
 const result={...existing};
 for(const id of ids){if(!records.some(r=>r.id===id)||result[id])continue;result[id]={stage:'Research',added:today,followUp:'',contact:'',notes:'',doNotContact:false,logs:[]};}
 return result;
}
export function dueLeads(leads,today=new Date().toISOString().slice(0,10)){
 return Object.entries(leads).filter(([,l])=>l.followUp&&l.followUp<=today&&!l.doNotContact&&!['Won','Lost'].includes(l.stage)).sort((a,b)=>a[1].followUp.localeCompare(b[1].followUp));
}
export function validateLead(input){
 if(!stages.includes(input.stage))throw Error('Choose a valid stage.');
 const followUp=String(input.followUp||'');if(followUp&&(!/^\d{4}-\d{2}-\d{2}$/.test(followUp)||Number.isNaN(Date.parse(followUp))||new Date(followUp).toISOString().slice(0,10)!==followUp))throw Error('Invalid follow-up date.');
 return {stage:input.stage,followUp,contact:String(input.contact||'').trim().slice(0,200),notes:String(input.notes||'').trim().slice(0,2000),doNotContact:input.doNotContact===true||input.doNotContact==='on'};
}
export function addResearchRecord(input,records=[]){
 const name=String(input.name||'').trim(),state=String(input.state||'').trim(),city=String(input.city||'').trim(),sector=String(input.sector||'').trim(),note=String(input.note||'').trim();
 let url;try{url=new URL(input.sourceUrl);}catch{throw Error('Enter a valid public HTTPS source link.');}
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Use a public HTTPS source link.');
 if(!name||!state||!city||!sector||!note)throw Error('Complete the company, location, sector and evidence summary.');
 if(records.some(r=>r.name.toLowerCase()===name.toLowerCase()&&r.state.toLowerCase()===state.toLowerCase()&&r.city.toLowerCase()===city.toLowerCase()))throw Error('A matching company/location already exists.');
 return {id:'local-'+crypto.randomUUID(),name,state,city,sector,industry:sector,note,sourceUrl:url.href,sourceType:'User supplied — review required',sourceTitle:'User-supplied evidence',reviewed:'Not independently reviewed',capacity:null};
}
export function sectorQuestions(r){
 const s=r.sector.toLowerCase();
 if(/cement|mineral|granite|concrete|construction/.test(s))return ['Which production processes need thermal energy, if any?','What is the current fuel mix and energy use by process?','Is there an existing gas supply or alternative-fuel contract?'];
 if(/food|feed|flour|rice|sugar|beverage|hibiscus|sesame/.test(s))return ['Do milling, drying, steam or captive power processes use fuel?','What are monthly fuel volumes and operating hours?','Who manages energy procurement and reliability?'];
 return ['What is the current energy profile and monthly demand?','Is a fuel switch technically and commercially feasible?','Who manages energy procurement?'];
}
export function outreachDraft(record,lead={},campaign={},kind='intro'){
 if(lead.doNotContact)throw Error('Outreach is disabled for a do-not-contact lead.');
 const sender=String(campaign.sender||'Your gas supply team').trim(),objective=campaign.objective||objectives[0],contact=lead.contact||'Procurement / Operations Team';
 const intro='I am reaching out to explore whether '+objective.toLowerCase()+' could be relevant to your '+record.sector.toLowerCase()+' operation in '+record.city+', '+record.state+'.';
 const ask=sectorQuestions(record).map(q=>'- '+q).join('\n');
 const base=kind==='followup'?'I wanted to follow up on our earlier enquiry regarding your energy requirements. If you have not received it, please let me know the appropriate procurement contact.':kind==='meeting'?'Would you be open to a short discovery meeting to understand your energy profile and procurement needs?':intro;
 const subject=kind==='followup'?'Follow-up: energy supply discussion — '+record.name:kind==='meeting'?'Discovery meeting request — '+record.name:'Energy supply enquiry — '+record.name;
 return {subject,body:['Dear '+contact+',','',base,'','Could you help us clarify the following?',''+ask,'','Any potential supply option would be subject to confirmed demand, licensed supply availability, technical feasibility and commercial approval. We are not assuming that you currently use diesel or require gas.','','Kind regards,',sender].join('\n')};
}
export function researchPlan(record,lead={},campaign={}){
 return {evidence:record.note,source:record.sourceUrl,questions:sectorQuestions(record),action:nextAction(lead),searchQuery:[record.name,record.city,record.state,'official procurement energy operations'].join(' '),objective:campaign.objective||objectives[0]};
}
export function pipelineCSV(records,leads){
 const keys=['company','state','city','sector','source_url','stage','follow_up','contact','notes','do_not_contact','outreach_log'];
 const cell=x=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';
 return [keys.join(','),...records.filter(r=>leads[r.id]).map(r=>{const l=leads[r.id];return [r.name,r.state,r.city,r.sector,r.sourceUrl,l.stage,l.followUp,l.contact,l.notes,l.doNotContact,(l.logs||[]).map(x=>x.date+': '+x.note).join(' | ')].map(cell).join(',');})].join('\n');
}
