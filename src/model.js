// All numbers in the bundled scenario fixtures are synthetic, not observed Nigerian market data.
export const states = ['FCT','Kaduna','Kano','Niger','Plateau','Katsina','Nasarawa','Kogi','Bauchi','Jigawa'];
export const industries = ['Manufacturing','Food processing','Hospitality','Healthcare','Logistics','Mining','Power'];
export const examples = [
['FCT','Capital Hospitality (Demo)','Hospitality',18000,0.75,0.8,0.7],
['FCT','Central Health Campus (Demo)','Healthcare',24000,0.85,0.9,0.6],
['Kaduna','Savanna Textiles (Demo)','Manufacturing',85000,0.95,0.7,0.9],
['Kaduna','Northern Foods (Demo)','Food processing',52000,0.8,0.7,0.7],
['Kano','Kano Industrial Works (Demo)','Manufacturing',110000,0.9,0.65,0.85],
['Kano','Sahel Agro Processing (Demo)','Food processing',68000,0.8,0.6,0.7],
['Niger','Riverland Milling (Demo)','Food processing',43000,0.7,0.4,0.7],
['Plateau','Highland Minerals (Demo)','Mining',57000,0.85,0.35,0.6],
['Katsina','Sahel Fleet Services (Demo)','Logistics',32000,0.7,0.3,0.6],
['Nasarawa','Valley Manufacturing (Demo)','Manufacturing',46000,0.8,0.45,0.75],
['Kogi','Confluence Industrial (Demo)','Manufacturing',125000,0.95,0.65,0.8],
['Bauchi','Eastern Agro (Demo)','Food processing',25000,0.6,0.3,0.5],
['Jigawa','Dutse Distribution (Demo)','Logistics',22000,0.55,0.25,0.5],
['FCT','Capital Power Systems (Demo)','Power',97000,0.9,0.85,0.9]
].map(([state,name,industry,litres,readiness,access,interest],i)=>({id:'demo-'+(i+1),state,name,industry,litres,readiness,access,interest,status:'New'}));
const features=p=>[Math.min(p.litres/150000,1),p.readiness,p.access,p.interest];
const training=Array.from({length:96},(_,i)=>{
 const x=[((i*17+9)%97)/96,((i*31+5)%97)/96,((i*47+12)%97)/96,((i*61+21)%97)/96];
 return {x,y:0.24*x[0]+0.26*x[1]+0.25*x[2]+0.25*x[3]+(((i*13)%11)-5)/100>0.53?1:0};
});
export function leadScore(p,k=9){
 const x=features(p);
 const nearest=training.map(t=>({y:t.y,d:Math.hypot(...x.map((v,i)=>v-t.x[i]))})).sort((a,b)=>a.d-b.d).slice(0,k);
 return Math.round(100*nearest.reduce((n,t)=>n+t.y/(t.d+0.05),0)/nearest.reduce((n,t)=>n+1/(t.d+0.05),0));
}
export function opportunity(p, dieselPrice=1200, gasRatio=0.72){
 return p.litres*dieselPrice*gasRatio; // assumed monthly delivered-gas spend, not supplier profit
}
export function rankStates(prospects, dieselPrice=1200, gasRatio=0.72){
 return [...new Set(prospects.map(p=>p.state))].map(state=>{
 const rows=prospects.filter(p=>p.state===state);
 return {state,count:rows.length,litres:rows.reduce((n,p)=>n+p.litres,0),
 score:Math.round(rows.reduce((n,p)=>n+leadScore(p),0)/rows.length),
 spend:rows.reduce((n,p)=>n+opportunity(p,dieselPrice,gasRatio),0)};
 }).sort((a,b)=>b.spend-a.spend);
}
export function savings({litres,dieselPrice,gasCost,conversion,extraMaintenance=0}){
 const vals=[litres,dieselPrice,gasCost,conversion,extraMaintenance].map(Number);
 if(vals.some(v=>!Number.isFinite(v)||v<0))throw new Error('Enter non-negative finite values.');
 const [l,d,g,c,m]=vals,baseline=l*d,alternative=g+m,monthly=baseline-alternative;
 return {baseline,alternative,monthly,annual:monthly*12,percent:baseline?monthly/baseline*100:0,payback:monthly>0?c/monthly:null};
}
export function forecast(history,months=6,growth=0){
 if(history.length<2 || history.some(x=>!Number.isFinite(x)||x<0))throw new Error('At least two non-negative observations required.');
 const n=history.length, meanX=(n-1)/2,meanY=history.reduce((a,b)=>a+b,0)/n;
 const slope=history.reduce((s,y,i)=>s+(i-meanX)*(y-meanY),0)/history.reduce((s,_,i)=>s+(i-meanX)**2,0);
 return Array.from({length:months},(_,i)=>Math.max(0,Math.round((meanY+slope*(n+i-meanX))*(1+growth/100)**(i+1))));
}
export function proposal(p,dieselPrice=1200,gasRatio=0.72){
 const spend=opportunity(p,dieselPrice,gasRatio), base=p.litres*dieselPrice;
 return ['GASINTEL AI | NON-BINDING OPPORTUNITY BRIEF','',p.name+' · '+p.state,p.industry,'',
 'Estimated monthly diesel consumption: '+p.litres.toLocaleString('en-NG')+' L',
 'Illustrative diesel cost: NGN '+base.toLocaleString('en-NG'),
 'Illustrative gas spend: NGN '+Math.round(spend).toLocaleString('en-NG'),
 'Gross monthly operating cost difference: NGN '+Math.round(base-spend).toLocaleString('en-NG'),
 'Demo model lead score: '+leadScore(p)+'/100','',
 'Next steps: verify metered energy demand; request a supplier quotation; commission a qualified engineering feasibility and regulatory assessment; review conversion and maintenance costs.',
 'This is a scenario, not a quote or a verified prediction. No commitment is made.'].join('\n');
}
export const csvHeaders=['name','state','industry','litres','readiness','access','interest'];
export function parseCSV(raw){
 const records=[];let row=[],field='',quoted=false;
 for(let i=0;i<raw.length;i++){const c=raw[i];if(c==='"'){if(quoted&&raw[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
 else if(c===','&&!quoted){row.push(field);field='';}
 else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&raw[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))records.push(row);row=[];field='';}
 else field+=c;}
 if(quoted)throw new Error('Unclosed quoted CSV field.');
 row.push(field);if(row.some(Boolean))records.push(row);
 const header=records.shift()?.map(x=>x.trim().replace(/^\uFEFF/,''))||[];
 if(csvHeaders.some(h=>!header.includes(h)))throw new Error('CSV columns: '+csvHeaders.join(', '));
 return records.map((r,i)=>{
 const get=h=>(r[header.indexOf(h)]??'').trim();
 const p={id:crypto.randomUUID(),name:get('name'),state:get('state'),industry:get('industry'), status:'New'};
 for(const key of csvHeaders.slice(3)){const v=get(key);if(!v||!Number.isFinite(Number(v)))throw new Error('Invalid '+key+' on row '+(i+2));p[key]=Number(v);}
 if(!p.name||!states.includes(p.state)||!industries.includes(p.industry)||p.litres<0||[p.readiness,p.access,p.interest].some(v=>v<0||v>1))throw new Error('Invalid data on row '+(i+2));
 return p;
 });
}
export function toCSV(rows){
 const csvCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const keys=[...csvHeaders,'status','score'];
 return [keys.join(','),...rows.map(p=>keys.map(k=>csvCell(k==='score'?leadScore(p):p[k])).join(','))].join('\n');
}
