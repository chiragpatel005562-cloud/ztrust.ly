import {describe,it,expect,vi,afterEach} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DEMO_CUSTOMERS,personaOrderId,parsePersonaOrderId,personaAccount,type DemoCustomerId} from './demoCustomers';
import {missingFixture,trustScore,loadRefunds,monthKey,type RefundEntry} from './missingItem';
import {CustomerSupport,CUSTOMER_ORDERS,CUSTOMER_DEMO_KEY,customerOrder,customerCaseRef,newChat,chatTransition,recordMissingRefund,archiveDemoCase,readDemoCases,readDemoHandoffs,recordDemoReviewerDecision,nextDemoAttempt,type ChatSession} from '../components/CustomerSupport';
import {ReviewerConsole} from '../components/ReviewerConsole';
import {QuantityStepper} from '../components/QuantityStepper';
import {SafetyTriageCard} from '../components/SafetyTriageCard';
import {cakeAddonRows} from './cakeIssue';
import {wrongFixture} from './wrongItem';
import {packagingFixture} from './packagingIssue';
import {safetyReport,emptyOps,kitchenFixture} from './safetyTriage';

const go=(s:ChatSession,a:Parameters<typeof chatTransition>[1],text='',ledger:RefundEntry[]=[])=>chatTransition(s,a,text,undefined,'en',ledger,emptyOps);
function miss(id:DemoCustomerId,ledger:RefundEntry[]=[],attempt=1){
 let s=go(newChat('ZP-1008',false,id,attempt),'start');
 s=go(s,'missing','1',ledger);return go(s,'missing_seal','intact',ledger);
}
function pack(id:DemoCustomerId){
 let s=go(newChat('ZP-1004',false,id),'start');s=go(s,'pack_simulate');s=go(s,'pack_details','partial:intact:1');return go(s,'pack_verify');
}
function wrong(id:DemoCustomerId){
 let s=go(newChat('ZP-1002',false,id),'start');s=go(s,'wrong_dietary','no:1');s=go(s,'wrong_simulate');return go(s,'wrong_verify');
}
function safety(id:DemoCustomerId,concern:'foreign'|'spoiled'){
 let s=go(newChat('ZP-1001',false,id),'start');
 s=go(s,'safety_choose',JSON.stringify({concern,qty:1}));
 return concern==='spoiled'?go(s,'safety_skip'):s;
}
function cake(id:DemoCustomerId){
 let s=go(newChat('ZP-1010',false,id),'cake_select','addons');s=go(s,'cake_addons','["candles"]');return go(s,'missing_seal','intact');
}
const setupStorage=()=>{
 const data=new Map<string,string>();
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)};
 vi.stubGlobal('sessionStorage',storage);vi.stubGlobal('localStorage',storage);return storage;
};
afterEach(()=>vi.unstubAllGlobals());

describe('V12 persona-specific workflows · 6 × 6 synthetic scenario matrix',()=>{
 // Independently specified expected paths, not generated from the engine results.
 const expected=[
  ['aarav','MI_GREEN','PACK_PARTIAL','WRONG_CONFIDENT_MISMATCH','SAFETY_P1_GOODWILL','MI_GREEN'],
  ['priya','MI_GREEN','PACK_PARTIAL','WRONG_CONFIDENT_MISMATCH','SAFETY_P1_GOODWILL','MI_GREEN'],
  ['rahul','MI_GREEN','PACK_PARTIAL','WRONG_CONFIDENT_MISMATCH','SAFETY_P1_STANDARD','MI_GREEN'],
  ['neha','MI_MANUAL_HISTORY','PACK_LOW_TRUST','WRONG_LOW_TRUST','SAFETY_P1_STANDARD','MI_MANUAL_HISTORY'],
  ['rohan','MI_CAP_REACHED','PACK_PARTIAL','WRONG_CONFIDENT_MISMATCH','SAFETY_P1_GOODWILL','MI_CAP_REACHED'],
  ['ananya','MI_GREEN','PACK_PARTIAL','WRONG_CONFIDENT_MISMATCH','SAFETY_P1_STANDARD','MI_GREEN'],
 ] as const;
 for(const [id,m,p,w,s,c] of expected){
  it(id+' / missing item',()=>expect(miss(id).flow.decision?.reasonCode).toBe(m));
  it(id+' / packaging',()=>expect(pack(id).flow.decision?.reasonCode).toBe(p));
  it(id+' / wrong item',()=>expect(wrong(id).flow.decision?.reasonCode).toBe(w));
  it(id+' / P1 spoiled food',()=>expect(safety(id,'spoiled').flow.decision?.reasonCode).toBe(s));
  it(id+' / P0 foreign object skips all trust gates',()=>expect(safety(id,'foreign').flow).toMatchObject({screen:'review',questions:0,safetyResult:{tier:'P0',path:'p0_live'}}));
  it(id+' / missing cake add-on',()=>expect(cake(id).flow.decision?.reasonCode).toBe(c));
  it(id+' / explicit human request bypasses trust and photo',()=>expect(go(newChat('ZP-1002',false,id),'human').flow).toMatchObject({screen:'review',questions:0,decision:{reasonCode:'HUMAN_REQUEST'}}));
 }
});
describe('V12 isolation, audit and visible history',()=>{
 it('calculates six scores from the unchanged trust formula',()=>{
  expect(DEMO_CUSTOMERS.map(p=>trustScore(missingFixture(personaOrderId('ZP-839271',p.id))))).toEqual([80,76,55,11,77,50]);
 });
 it('72 unique persona-owned six-digit order IDs, templates stay intact',()=>{
  const original=Object.values(CUSTOMER_ORDERS).map(o=>o.order);
  const all=DEMO_CUSTOMERS.flatMap(p=>original.map(o=>personaOrderId(o,p.id)));
  expect(new Set(all).size).toBe(72);expect(all.every(id=>/^ZP-\d{6}$/.test(id)&&!original.includes(id))).toBe(true);
  for(const p of DEMO_CUSTOMERS)for(const o of original){const x=parsePersonaOrderId(personaOrderId(o,p.id));expect(x.original).toBe(o);expect(x.persona?.id).toBe(p.id);}
 });
 it('retains paid add-ons, same vision severity and actual label order ID',()=>{
  const id=personaOrderId('ZP-839280','priya');
  expect(cakeAddonRows(id)).toEqual(cakeAddonRows('ZP-839280'));
  expect(packagingFixture(id)).toEqual(packagingFixture('ZP-839280'));
  const wrongId=personaOrderId('ZP-839271','priya');
  expect(wrongFixture(wrongId,'Veg Hakka Noodles').vision.labelOrderId).toBe(wrongId);
  expect(kitchenFixture(id).kitchen).toBe('Demo Bakery');
 });
 it('refund on Aarav order does not block Priya copy; repeat Aarav claim denied',()=>{
  setupStorage();
  const a=miss('aarav');expect(a.flow.screen).toBe('resolution');
  expect(recordMissingRefund(a.flow,true)).toBe(true);
  expect(loadRefunds()[0]).toMatchObject({orderId:customerOrder(a.flow).order,account:personaAccount('aarav'),paise:12000});
  expect(miss('priya',loadRefunds()).flow.screen).toBe('resolution');
  expect(miss('aarav',loadRefunds(),2).flow.decision?.reasonCode).toBe('DUPLICATE_REFUND');
 });
 it('monthly budget is account-level across different order IDs',()=>{
  const a=miss('aarav'),fixture=missingFixture(customerOrder(a.flow).order);
  const ledger:RefundEntry[]=[{orderId:'different-order',account:fixture.account,month:monthKey(),paise:29000,quantity:1,automatic:true}];
  expect(miss('aarav',ledger).flow.decision?.reasonCode).toBe('MI_CAP_REACHED');
  expect(miss('priya',ledger).flow.decision?.reasonCode).toBe('MI_GREEN');
 });
 it('seeded duplicate belongs to Rohan only',()=>{
  const r=personaOrderId('ZP-839276','rohan'),a=personaOrderId('ZP-839276','aarav');
  expect(missingFixture(r).priorPaid).toBe(true);expect(missingFixture(a).priorPaid).toBe(false);
 });
 it('reports from two orders share one synthetic persona account, not separate identities',()=>{
  const a=safetyReport(personaOrderId('ZP-839270','aarav'),'spoiled'),b=safetyReport(personaOrderId('ZP-839271','aarav'),'spoiled');
  expect(a.account).toBe(b.account);expect(a.trust).toBe(80);expect(a.orderId).not.toBe(b.orderId);
 });
 it('archives multiple customer cases, review updates only the selected case',()=>{
  const store=setupStorage(),neha=miss('neha'),rohan=miss('rohan');
  expect(archiveDemoCase(neha)).toBe(true);expect(archiveDemoCase(rohan)).toBe(true);
  store.setItem(CUSTOMER_DEMO_KEY,JSON.stringify(newChat('ZP-1002',true,'aarav')));
  expect(readDemoHandoffs().length).toBe(2);
  const next=recordDemoReviewerDecision(customerCaseRef(neha.flow),{action:'approve',rationale:'Independent mock order record checked.',clause:null,independentRecordConfirmed:true});
  expect(next?.flow.screen).toBe('resolution');
  expect(readDemoCases().find(s=>s.flow.personaId==='rohan')?.flow.screen).toBe('review');
  expect(JSON.parse(store.getItem(CUSTOMER_DEMO_KEY)!).flow.personaId).toBe('aarav');
  expect(loadRefunds()[0].account).toBe(personaAccount('neha'));
  expect(nextDemoAttempt('ZP-1008','neha')).toBe(2);
 });
 it('fresh customer page shows six personas and all 12 persona-specific mixed orders',()=>{
  setupStorage();const html=renderToStaticMarkup(createElement(CustomerSupport));
  for(const p of DEMO_CUSTOMERS)expect(html).toContain(p.name);
  expect(html).not.toContain('Aarav · Customer history');expect(html).not.toContain('My cases');expect(html).toContain('ZP-841271');expect(html).toContain('Eggless Chocolate Cake');
  expect(html).toContain('Demo mode');expect(html).not.toContain('Verified live AI');
 });
 it('reviewer renders customer identity, score, and independent order record',()=>{
  const store=setupStorage(),s=miss('neha');store.setItem(CUSTOMER_DEMO_KEY,JSON.stringify(s));
  const html=renderToStaticMarkup(createElement(ReviewerConsole));
  expect(html).toContain('Neha');expect(html).toContain('Demo trust 11/100');expect(html).toContain('ZP-844277');
 });
 it('all five safety options are neutral white choices, without warning class',()=>{
  const html=renderToStaticMarkup(createElement(SafetyTriageCard,{t:s=>s,qty:2,onChoose:()=>{},onOther:()=>{}}));
  expect(html.match(/class="choice-card /g)?.length).toBe(5);expect(html).not.toContain('choice-warning');
  expect(html).not.toContain('<select');expect(html).toContain('Increase quantity');
 });
 it('single-quantity stepper disables both directions',()=>{
  const html=renderToStaticMarkup(createElement(QuantityStepper,{label:'Affected quantity',value:1,max:1,onChange:()=>{}}));
  expect(html.match(/disabled=""/g)?.length).toBe(2);expect(html).not.toContain('<select');
 });
});
