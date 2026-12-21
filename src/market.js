// Source-backed industrial directory. No record asserts demand, fuel type, or buying intent.
// Sources checked 2026-12-21; operational status must be confirmed before outreach.
const reviewed='2026-12-21';
const sources={
 dangote:['Dangote Cement — Nigeria operations','https://cement.dangote.com/nigeria-operations/','Company'],
 bua:['BUA Cement — Operations','https://www.buacement.com/operations/','Company'],
 nb:['Nigerian Breweries — Our footprint','https://www.nbplc.com/our-footprint/','Company'],
 nbc:['Nigerian Bottling Company — Our plants','https://ng.coca-colahellenic.com/en/local-impact/our-plants','Company'],
 olam:['Olam Agri — Nigeria operations','https://www.olamagri.com/locations/nigeria','Company'],
 rice:['Olam Agri — Rice production','https://www.olamagri.com/products-services/rice','Company'],
 sika:['Sika Nigeria — Company profile','https://nga.sika.com/en/about-us/company-profile.html','Company'],
 ideal:['Chagoury Group — Ideal Flour Mills','https://chagourygroup.com/industrial/ideal-flour-mills/','Company'],
 grand:['Grand Cereals — About','https://grandcereals.com/about','Company'],
 farm:['The Farms Katsina — About','https://www.thefarmskatsina.com/about-us','Company'],
 jigawa:['InvestJigawa — Manufacturing sector','https://www.investjigawa.gov.ng/sectors/manufacturing/','Government'],
 jigawa2:['InvestJigawa — Selected investments','https://www.investjigawa.gov.ng/tourism/','Government'],
 nsdc:['National Sugar Development Council — Investors','https://nsdc.gov.ng/investors/','Government'],
 lafarge:['Lafarge Africa — Plant locations','https://www.lafarge.com.ng/contact-us','Company'],
 avatar:['State House — Lithium processing plant inauguration (2024)','https://statehouse.gov.ng/my-government-is-set-to-make-nigeria-the-solar-panel-and-ev-battery-manufacturing-hub-of-africa-president-tinubu/','Government'],
 boi:['Bank of Industry — 2023 annual report, p. 138','https://www.boi.ng/wp-content/uploads/2024/06/2023-BOI-Annual-Report_69156386.pdf#page=138','Public development bank'],
 fmn:['Flour Mills of Nigeria — Business locations','https://www.fmnplc.com/contact/','Company']
};
const rows=[
['sika-abuja','Sika Manufacturing Nigeria','FCT','Abuja','Construction chemicals','Manufacturing','sika','Abuja production plant listed'],
['nbc-abuja','Nigerian Bottling Company','FCT','Abuja','Beverages','Food processing','nbc','Abuja bottling facility listed'],
['lafarge-abuja','Lafarge Africa ReadyMix','FCT','Abuja','Ready-mix concrete','Manufacturing','lafarge','Abuja ready-mix plant listed'],
['nb-kudenda','Nigerian Breweries','Kaduna','Kaduna','Beverages','Food processing','nb','Kudenda brewery and malting facility listed'],
['ideal-kaduna','Ideal Flour Mills','Kaduna','Kaduna','Flour milling','Food processing','ideal','Wheat milling facility listed'],
['olam-kaduna','Olam Agri','Kaduna','Kaduna State','Animal feed','Food processing','olam','Integrated feed and poultry operation listed'],
['nbc-kano','Nigerian Bottling Company','Kano','Kano','Beverages','Food processing','nbc','Challawa bottling facility listed'],
['grand-kano','Grand Cereals','Kano','Kano','Food and feed','Food processing','grand','Kano production location listed'],
['fmn-kano','Northern Nigeria Flour Mills','Kano','Kano','Flour milling','Food processing','fmn','Registered business location; confirm active production at site'],
['sunti','Golden Sugar Company (FMN)','Niger','Sunti','Sugar processing','Food processing','nsdc','Sugar estate operations listed; assess existing energy sources'],
['grand-jos','Grand Cereals','Plateau','Jos','Food and feed','Food processing','grand','Jos production location listed'],
['farm-katsina','The Farm Katsina','Katsina','Katsina','Flour and feed milling','Food processing','farm','Agro-processing facilities described; confirm commissioning status'],
['olam-nasarawa','Olam Agri','Nasarawa','Nasarawa State','Rice milling','Food processing','rice','Integrated rice mill listed'],
['avatar-nasarawa','Avatar New Energy Materials','Nasarawa','Nasarawa State','Mineral processing','Mining','avatar','Lithium facility inauguration reported in 2024; recheck status'],
['dangote-kogi','Dangote Cement','Kogi','Obajana','Cement','Manufacturing','dangote','Cement plant listed; assess existing fuel mix'],
['shaffridah','Shaffridah Farms','Bauchi','Bauchi State','Rice milling','Food processing','boi','2023 report describes rice milling; recheck current operations'],
['jigawa-rice','Jigawa Rice Mill','Jigawa','Jigawa State','Rice milling','Food processing','jigawa','Government lists milling activity; recheck current operations'],
['three-brothers','Three Brothers Rice Mill','Jigawa','Hadejia','Rice milling','Food processing','jigawa','Government lists milling facility'],
['danmodi','Danmodi Rice Mill','Jigawa','Kafin Hausa','Rice milling','Food processing','jigawa','Government lists milling facility'],
['wacot-jigawa','WACOT','Jigawa','Gumel','Sesame processing','Food processing','jigawa','Government lists sesame processing facility'],
['comttraex','Comttraex','Jigawa','Maigatari','Hibiscus processing','Food processing','jigawa','Government lists hibiscus packaging and processing facility'],
['malam','Malam Alu Agro Allied','Jigawa','Birnin Kudu','Fertilizer blending','Manufacturing','jigawa','Government lists blending facility'],
['gcc-jigawa','GCC Vanguard','Jigawa','Dutse','Granite tiles','Manufacturing','jigawa2','Government describes granite tile manufacturing; recheck status'],
['bua-sokoto','BUA Cement','Sokoto','Sokoto State','Cement','Manufacturing','bua','Cement plant listed; assess existing fuel mix'],
['dangote-gboko','Dangote Cement','Benue','Gboko','Cement','Manufacturing','dangote','Cement plant listed'],
['olam-kwara','Olam Agri','Kwara','Kwara State','Animal feed','Food processing','olam','Integrated feed facility listed'],
['lafarge-ashaka','Lafarge Africa','Gombe','Ashaka','Cement','Manufacturing','lafarge','Ashaka cement works listed'],
['dangote-ibese','Dangote Cement','Ogun','Ibese','Cement','Manufacturing','dangote','Cement plant listed'],
['dangote-okpella','Dangote Cement','Edo','Okpella','Cement','Manufacturing','dangote','Cement plant listed'],
['bua-edo','BUA Cement','Edo','Okpella','Cement','Manufacturing','bua','Obu cement plant listed'],
['nbc-oyo','Nigerian Bottling Company','Oyo','Asejire','Beverages','Food processing','nbc','Asejire bottling facility listed'],
['nb-enugu','Nigerian Breweries','Enugu','Enugu State','Beverages','Food processing','nb','AMA brewery listed'],
['grand-onitsha','Grand Cereals','Anambra','Onitsha','Food and feed','Food processing','grand','Onitsha production location listed'],
['sika-lagos','Sika Manufacturing Nigeria','Lagos','Lagos','Construction chemicals','Manufacturing','sika','Lagos plant listed'],
['lafarge-crossriver','Lafarge Africa','Cross River','Mfamosing','Cement','Manufacturing','lafarge','Cement plant listed'],
['nbc-edo','Nigerian Bottling Company','Edo','Benin City','Beverages','Food processing','nbc','Benin bottling facility listed'],
['fmn-calabar','Flour Mills of Nigeria','Cross River','Calabar','Flour milling','Food processing','fmn','Factory address listed'],
['sika-ogun','Sika Manufacturing Nigeria','Ogun','Isheri','Construction chemicals','Manufacturing','sika','Ogun plant listed']
];
// Reported installed production capacity (not utilisation or fuel consumption).
const capacity={
 'dangote-kogi':{value:16.25,unit:'million tonnes/year cement'},
 'dangote-gboko':{value:4,unit:'million tonnes/year cement'},
 'dangote-ibese':{value:12,unit:'million tonnes/year cement'},
 'dangote-okpella':{value:3,unit:'million tonnes/year cement'},
 'bua-sokoto':{value:8,unit:'million tonnes/year cement'},
 'bua-edo':{value:9,unit:'million tonnes/year cement'},
 'ideal-kaduna':{value:850,unit:'tonnes/day flour milling output'},
};
export const marketDirectory=rows.map(([id,name,state,city,sector,industry,source,note])=>({id,name,state,city,sector,industry,sourceTitle:sources[source][0],sourceUrl:sources[source][1],sourceType:sources[source][2],note,reviewed,capacity:capacity[id]||null}));
export const marketStates=[...new Set(marketDirectory.map(r=>r.state))].sort();
export const marketSectors=[...new Set(marketDirectory.map(r=>r.sector))].sort();
export const corridorStates=['FCT','Kaduna','Kano','Kogi'];
export function marketCounts(records=marketDirectory){return [...new Set(records.map(r=>r.state))].map(state=>({state,count:records.filter(r=>r.state===state).length})).sort((a,b)=>b.count-a.count||a.state.localeCompare(b.state));}
export function filterMarket({search='',state='',sector='',corridor=false}={},records=marketDirectory){
 const q=search.toLowerCase().trim();return records.filter(r=>(!state||r.state===state)&&(!sector||r.sector===sector)&&(!corridor||corridorStates.includes(r.state))&&(!q||[r.name,r.state,r.city,r.sector].join(' ').toLowerCase().includes(q)));
}
export function marketCSV(records){const keys=['id','name','state','city','sector','industry','sourceTitle','sourceUrl','sourceType','note','reviewed','capacityValue','capacityUnit'];const quote=x=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';return [keys.join(','),...records.map(r=>keys.map(k=>quote(k==='capacityValue'?r.capacity?.value:k==='capacityUnit'?r.capacity?.unit:r[k])).join(','))].join('\n');}
export function qualification(input){const fields=['litres','readiness','access','interest'];if(fields.some(k=>input[k]==null||String(input[k]).trim()===''))throw Error('Complete all four fields with assessed values.');const p=Object.fromEntries(fields.map(k=>[k,Number(input[k])]));if(!fields.every(k=>Number.isFinite(p[k])&&p[k]>=0)||fields.slice(1).some(k=>p[k]>1))throw Error('Enter non-negative consumption and ratings from 0 to 1.');const evidence=String(input.evidence||'').trim();if(!evidence)throw Error('Record the basis for these inputs (for example, a customer inquiry or meter reading).');return {...p,evidence};}
export function discoveryBrief(r){return ['GASINTEL AI | INDUSTRIAL DISCOVERY BRIEF',r.name+' — '+r.city+', '+r.state,r.sector,'Public evidence: '+r.note,...(r.capacity?['Reported production scale: '+r.capacity.value+' '+r.capacity.unit]:[]),'Source: '+r.sourceUrl,'Source reviewed: '+r.reviewed,'','Fuel type, consumption, conversion readiness, gas access and purchase interest: NOT CONFIRMED.','Suggested next step: confirm operating status; request energy profile and existing fuel mix; identify the appropriate procurement contact; assess licensed supply options with engineering and commercial teams.','This is a research lead, not a verified gas buyer or commercial quotation.'].join('\n');}
