import test from 'node:test';
import assert from 'node:assert/strict';
import {marketDirectory,marketStates,marketCounts,filterMarket,marketCSV,qualification,discoveryBrief,corridorStates} from '../src/market.js';
test('directory IDs unique and source metadata complete; no invented energy inputs',()=>{
 assert.equal(new Set(marketDirectory.map(x=>x.id)).size,marketDirectory.length);
 for(const r of marketDirectory){assert.ok(r.sourceUrl.startsWith('https://'));assert.ok(r.name&&r.state&&r.note&&r.sourceTitle&&r.reviewed);for(const key of ['litres','readiness','access','interest'])assert.equal(r[key],undefined);}
});
test('directory filters by state, sector, corridor and search',()=>{
 assert.ok(filterMarket({state:'Kano'}).every(x=>x.state==='Kano'));
 assert.ok(filterMarket({corridor:true}).every(x=>corridorStates.includes(x.state)));
 assert.equal(filterMarket({search:'Sika',state:'FCT'}).length,1);
 assert.ok(filterMarket({sector:'Cement'}).every(x=>x.sector==='Cement'));
});
test('state counts equal record total',()=>{assert.equal(marketCounts().reduce((n,x)=>n+x.count,0),marketDirectory.length);assert.equal(marketCounts().length,marketStates.length);});
test('unknown inputs remain absent, assessment requires explicit values and evidence',()=>{assert.throws(()=>qualification({litres:'',readiness:1,access:1,interest:1,evidence:'test'}));assert.throws(()=>qualification({litres:100,readiness:1,access:2,interest:1,evidence:'test'}));assert.throws(()=>qualification({litres:100,readiness:1,access:1,interest:1,evidence:''}));assert.deepEqual(qualification({litres:'100',readiness:'.5',access:'0',interest:'.9',evidence:'customer supplied'}),{litres:100,readiness:.5,access:0,interest:.9,evidence:'customer supplied'});});
test('exports preserve citations and brief does not invent demand',()=>{assert.match(marketCSV(marketDirectory),/sourceUrl/);assert.match(marketCSV(marketDirectory),/https:/);assert.match(discoveryBrief(marketDirectory[0]),/NOT CONFIRMED/);});
