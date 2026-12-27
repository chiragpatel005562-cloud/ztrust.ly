import {describe,it,expect,vi,afterEach} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CustomerSupport,CUSTOMER_DEMO_KEY,ORDER_PHOTOS,receivedPhoto} from '../components/CustomerSupport';
import {personaOrderId} from './demoCustomers';
import {CAKE_ORDER_PHOTOS} from './cakePhotos';
import {ReviewerConsole} from '../components/ReviewerConsole';
import {cakeRoute,CAKE_ROUTES,CAKE_ORDERS,isCakeOrder,cakeAddonRows,selectedCakeAddons,cakeAddonRefund,cakeAttribution} from './cakeIssue';
import {newChat,chatTransition,customerIssueLabel,customerCaseRef,missingAmount,applyReviewerDecision,recordMissingRefund,beginChatPresentation,makeChatPresentation,CUSTOMER_ORDERS,type ChatSession,type ReviewerRecord} from '../components/CustomerSupport';
import {classifySafetyText,auditContext,safetyReport,emptyOps} from './safetyTriage';
import {tr} from './language';
import {loadRefunds,type RefundEntry} from './missingItem';
const select=(route:string,id:Parameters<typeof newChat>[0]='ZP-1010')=>chatTransition(newChat(id,false),'cake_select',route);
const pack=(id:Parameters<typeof newChat>[0],severity:string,seal='intact')=>chatTransition(chatTransition(select('damage',id),'pack_simulate'),'pack_details',severity+':'+seal+':1');
const addons=(ids:string[],id:Parameters<typeof newChat>[0]='ZP-1010')=>chatTransition(select('addons',id),'cake_addons',JSON.stringify(ids));
const approve:ReviewerRecord={action:'approve',rationale:'Independent mock order and claim record reviewed',clause:null,independentRecordConfirmed:true};
const paid:RefundEntry={orderId:'ZP-839280',account:'demo-cake-loyal',month:'2026-12',paise:5000,quantity:1,automatic:true};
afterEach(()=>vi.unstubAllGlobals());
describe('Cake / bakery shared router',()=>{
 it('exact four options map to existing pillars',()=>expect(CAKE_ROUTES.map(x=>[x.id,x.issue])).toEqual([['damage','damaged_packaging'],['spoiled','food_safety'],['critical','food_safety'],['addons','missing_item']]));
 it('detects category via SKU, not name guesses',()=>{expect(CAKE_ORDERS.every(isCakeOrder)).toBe(true);expect(isCakeOrder(CUSTOMER_ORDERS['ZP-1002'])).toBe(false);});
 it('normal order ignores cake-specific action',()=>{const s=newChat('ZP-1002',false);expect(chatTransition(s,'cake_select','critical')).toBe(s);});
 it('cake order requires explicit option; unknown route does nothing',()=>{const s=newChat('ZP-1010',false);expect(chatTransition(s,'start')).toBe(s);expect(chatTransition(s,'cake_select','wrong_item')).toBe(s);});
 it('one tap opens chat with exact order and symptom',()=>{const r=select('damage');expect(r.flow.packStep).toBe('camera');expect(r.messages[0]).toMatchObject({kind:'order',text:CAKE_ROUTES[0].label});expect(customerIssueLabel(r.flow)).toBe(CAKE_ROUTES[0].label);});
 it('critical one tap P0, no AI photo or second question',()=>{const r=select('critical');expect(r.flow).toMatchObject({screen:'review',questions:0,safetyResult:{tier:'P0',path:'p0_live',concern:'egg_health'}});expect(r.messages.filter(x=>x.role==='assistant')).toHaveLength(1);expect(r.flow.safetyCapture).toBeUndefined();});
 it('critical still queues with existing payout record',()=>{const s=chatTransition(newChat('ZP-1010',false),'cake_select','critical',undefined,'en',[paid]);expect(s.flow.safetyResult).toMatchObject({tier:'P0',duplicate:true});expect(applyReviewerDecision(s,approve,[paid])).toBe(s);});
 it('critical remains immediate in presentation',()=>{const r=beginChatPresentation(makeChatPresentation(newChat('ZP-1010',false)),'cake_select','critical');expect(r.session.flow.decision?.action).toBe('urgent_human');expect(r.shown).toBe(1);});
 it('P0 routes with optional callback, full cake value only',()=>{const r=chatTransition(select('critical'),'safety_callback');expect(r.flow.safetyCallback).toBe(true);expect(missingAmount(r.flow)).toBe(600);});
 it('separate case refs for safety symptoms on same cake order',()=>expect(customerCaseRef(select('critical').flow)).not.toBe(customerCaseRef(select('spoiled').flow)));
 it('Hinglish eggless and sour signals routed correctly',()=>{expect(classifySafetyText('eggless cake mangaya tha egg wala mila')).toBe('egg_health');expect(classifySafetyText('cake khatta hai')).toBe('spoiled');expect(classifySafetyText('sweet and sour noodles')).toBeNull();});
 it('Hindi top-level labels translated',()=>expect(CAKE_ROUTES.every(x=>tr(x.label,'hi')!==x.label)).toBe(true));
});
describe('Path A · reuse packaging engine',()=>{
 it('30% frosting smudge refund with matching synthetic evidence',()=>{const r=chatTransition(pack('ZP-1010','minor'),'pack_verify');expect(r.flow.packResult).toMatchObject({path:'auto',percent:30,amountPaise:18000});expect(missingAmount(r.flow)).toBe(180);});
 it('50% partial melt refund',()=>{const r=chatTransition(pack('ZP-1013','partial'),'pack_verify');expect(missingAmount(r.flow)).toBe(240);expect(r.flow.screen).toBe('resolution');});
 it('100% severe crush refund on affected cake only',()=>{const r=chatTransition(pack('ZP-1011','severe'),'pack_verify');expect(r.flow.screen).toBe('resolution');expect(missingAmount(r.flow)).toBe(450);});
 it('flagged screen goes human',()=>{const r=chatTransition(pack('ZP-1012','severe'),'pack_verify');expect(r.flow.screen).toBe('review');expect(r.flow.packCapture?.screen).toBe('flagged');});
 it('mismatched severity goes human',()=>expect(chatTransition(pack('ZP-1010','severe'),'pack_verify').flow.screen).toBe('review'));
 it('skip photo directly queues, no extra damage questions',()=>{const r=chatTransition(select('damage'),'pack_skip');expect(r.flow).toMatchObject({screen:'review',questions:0,decision:{reasonCode:'CAKE_NO_PHOTO'}});expect(r.flow.packSeverity).toBeUndefined();});
 it('camera denied may take same skip path; reviewer can request details',()=>{let r=chatTransition(select('damage'),'pack_skip');expect(applyReviewerDecision(r,approve)).toBe(r);r=applyReviewerDecision(r,{...approve,action:'evidence'});r=chatTransition(r,'review_pack_details','severe:intact:1');expect(r.flow.screen).toBe('review');expect(applyReviewerDecision(r,{...approve,independentRecordConfirmed:false})).toBe(r);expect(applyReviewerDecision(r,approve).flow.screen).toBe('resolution');});
 it('broken seal overrides packing refund into safety P1',()=>{const r=pack('ZP-1011','severe','broken');expect(r.flow.safetyResult).toMatchObject({tier:'P1',path:'p1_async',concern:'seal'});expect(r.flow.screen).toBe('review');});
 it('no live AI means real camera not auto verified',()=>{const r=chatTransition(select('damage'),'pack_capture',JSON.stringify({source:'live',screen:'clear',flags:[],consent:false,image:'data:image/jpeg;base64,AAAA'}));const d=chatTransition(r,'pack_details','minor:intact:1');expect(chatTransition(d,'pack_verify').flow.screen).toBe('review');});
});
describe('Paths B and C · reuse safety triage and audit',()=>{
 it('P1 optional photo, high trust gets full goodwill cake value',()=>{const s=select('spoiled');expect(s.flow.safetyStep).toBe('photo');const r=chatTransition(s,'safety_skip');expect(r.flow.safetyResult).toMatchObject({tier:'P1',path:'p1_auto',amountPaise:60000});expect(r.flow.confirmed).toBe(false);});
 it('medium trust routes priority async',()=>expect(chatTransition(select('spoiled','ZP-1011'),'safety_skip').flow.safetyResult?.path).toBe('p1_async'));
 it('low trust routes priority async',()=>expect(chatTransition(select('spoiled','ZP-1012'),'safety_skip').flow.safetyResult?.path).toBe('p1_async'));
 it('customer can ask human during optional evidence',()=>expect(chatTransition(select('spoiled'),'human').flow.safetyResult?.path).toBe('p1_async'));
 it('health note upgrades to P0 without AI',()=>expect(chatTransition(select('spoiled','ZP-1011'),'text','I am vomiting').flow.safetyResult?.tier).toBe('P0'));
 it('bakery audit is distinct, volume adjusted, independent and not real pause',()=>{const day='2026-12-27';const ops={reports:[safetyReport('ZP-839280','spoiled',day)],audits:[]};const ctx=auditContext('ZP-839280',ops,day);expect(ctx).toMatchObject({kitchen:'Demo Bakery',dailyOrders:200,count:3,flag:true});expect(auditContext('ZP-839271',ops,day).count).toBe(2);});
 it('fault attribution explicitly unverified',()=>expect(cakeAttribution('damage','broken','severe')).toContain('not verified'));
});
describe('Path D · paid add-on checklist and shared refund ledger',()=>{
 it('only purchased records selectable',()=>{expect(cakeAddonRows('ZP-839282').map(x=>x.id)).toEqual(['candles','knife']);expect(selectedCakeAddons('ZP-839282',['topper'])).toBeNull();});
 it('reject duplicate or made-up IDs, empty quantity',()=>{expect(selectedCakeAddons('ZP-839280',['candles','candles'])).toBeNull();expect(selectedCakeAddons('ZP-839280',['fake'])).toBeNull();expect(selectedCakeAddons('ZP-839280',[])).toBeNull();});
 it('sub-₹150 selected paid lines get goodwill, not cake money',()=>{const r=chatTransition(addons(['candles','knife','card']),'missing_seal','intact');expect(r.flow.screen).toBe('resolution');expect(r.flow.missingResult?.amountPaise).toBe(10000);expect(missingAmount(r.flow)).toBe(100);expect(r.flow.evidenceAdded).toBe(true);});
 it('₹180 add-on routes human even with high trust',()=>{const r=chatTransition(addons(['topper']),'missing_seal','intact');expect(r.flow.decision?.reasonCode).toBe('CAKE_ADDON_REVIEW');expect(r.flow.screen).toBe('review');expect(missingAmount(r.flow)).toBe(180);});
 it('total selected lines rather than each line individually is gated',()=>expect(cakeAddonRefund('ZP-839280',['candles','topper'],'intact',[])?.path).toBe('red'));
 it('low trust needs human on low-value add-ons',()=>expect(chatTransition(addons(['knife'],'ZP-1012'),'missing_seal','intact').flow.decision?.reasonCode).toBe('MI_MANUAL_HISTORY'));
 it('shared monthly cap preserved',()=>{const ledger:RefundEntry[]=[{...paid,orderId:'past',paise:29000}];expect(cakeAddonRefund('ZP-839280',['candles'],'intact',ledger,'2026-12')?.decision?.reasonCode).toBe('MI_CAP_REACHED');});
 it('duplicate refund blocked with appeal',()=>{const r=chatTransition(addons(['candles']),'missing_seal','intact',undefined,'en',[paid]);expect(r.flow.screen).toBe('denied');expect(r.flow.decision?.clauseId).toBe('4.2');expect(chatTransition(r,'human').flow.screen).toBe('review');});
 it('same order ledger stores only selected amount and count',()=>{const store=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v)});const r=chatTransition(addons(['candles','knife']),'missing_seal','intact');expect(recordMissingRefund(r.flow,true)).toBe(true);expect(loadRefunds()[0]).toMatchObject({orderId:'ZP-839280',quantity:2,paise:8000});expect(recordMissingRefund(r.flow,true)).toBe(false);});
 it('legacy missing quantity action cannot bypass paid checklist',()=>{const r=select('addons');expect(chatTransition(r,'missing','1')).toBe(r);expect(chatTransition(r,'cake_addons','["fake"]')).toBe(r);});
 it('broken seal P1 no full cake amount inferred from missing candles',()=>{const r=chatTransition(addons(['candles']),'missing_seal','broken');expect(r.flow.safetyResult).toMatchObject({tier:'P1',concern:'seal',amountPaise:5000});expect(r.flow.screen).toBe('review');});
 it('reviewer requests paid details and needs independent verification',()=>{let r=chatTransition(select('addons'),'human');r=applyReviewerDecision(r,{...approve,action:'evidence'});expect(chatTransition(r,'review_cake_addons','{"ids":["fake"],"seal":"intact"}')).toBe(r);r=chatTransition(r,'review_cake_addons','{"ids":["candles"],"seal":"intact"}');expect(r.flow.screen).toBe('review');expect(missingAmount(r.flow)).toBe(50);expect(applyReviewerDecision(r,{...approve,independentRecordConfirmed:false})).toBe(r);expect(applyReviewerDecision(r,approve).flow.screen).toBe('resolution');});
 it('confirmation and reopen retain human access',()=>{const r=chatTransition(addons(['candles']),'missing_seal','intact');const confirmed=chatTransition(r,'yes');expect(confirmed.flow.confirmed).toBe(true);expect(chatTransition(confirmed,'human').flow.screen).toBe('review');});
});


describe('Rendered customer and reviewer markup (SSR, not browser)',()=>{
 const render=(session:ChatSession,language:'en'|'hi'='en',reviewer=false)=>{
  vi.stubGlobal('sessionStorage',{getItem:(key:string)=>key===CUSTOMER_DEMO_KEY?JSON.stringify(session):null,setItem:()=>{}});
  return reviewer?renderToStaticMarkup(createElement(ReviewerConsole)):renderToStaticMarkup(createElement(CustomerSupport,{language}));
 };
 it('cake order entry renders exactly four explicit symptoms and not generic options',()=>{
  const html=render(newChat('ZP-1010',false));
  for(const r of CAKE_ROUTES)expect(html).toContain(r.label);
  expect(html).not.toContain('>Wrong item<');expect(html).not.toContain('>Continue to chat<');
  expect(html).toContain('>Talk to a person<');
 });
 it('non-cake entry retains original generic options',()=>{const html=render(newChat('ZP-1002',false));expect(html).toContain('Wrong item');expect(html).toContain('Continue to chat');expect(html).not.toContain(CAKE_ROUTES[0].label);});
 it('P0 view renders urgent specialist & callback, without mandatory camera',()=>{const html=render(select('critical'));expect(html).toContain('P0 · Priority specialist review');expect(html).toContain('Request callback (demo)');expect(html).not.toContain('Capture packaging damage');});
 it('P1 view renders photo skip',()=>{const html=render(select('spoiled'));expect(html).toContain('Optional safety photo');expect(html).toContain('Skip &amp; connect now');});
 it('add-on form shows paid order lines and no mandatory photo',()=>{const html=render(select('addons','ZP-1012'));expect(html).toContain('Birthday candles');expect(html).toContain('Cake knife');expect(html).not.toContain('Celebration topper');expect(html).toContain('Confirm missing add-ons');});
 it('reviewer renders bakery audit and urgent specialist context',()=>{const html=render(select('critical'),'en',true);expect(html).toContain('Demo Bakery');expect(html).toContain('Accept specialist handoff (demo)');expect(html).toContain('dietary/health compliance alert recommended');});
 it('Hindi cake symptoms actually render',()=>{const html=render(newChat('ZP-1010',false),'hi');expect(html).toContain(tr(CAKE_ROUTES[0].label,'hi'));expect(html).toContain(tr(CAKE_ROUTES[2].label,'hi'));});
});

describe('Mixed order list and synthetic cake catalogue thumbnails',()=>{
 it('interleaves all eight food orders and four cake orders without duplicates',()=>{
   const ids=Object.values(CUSTOMER_ORDERS).map(o=>o.id);
   expect(ids).toEqual(['ZP-1002','ZP-1001','ZP-1010','ZP-1003','ZP-1004','ZP-1011','ZP-1006','ZP-1007','ZP-1012','ZP-1008','ZP-1009','ZP-1013']);
   expect(new Set(ids).size).toBe(12);
 });
 it('has four distinct embedded JPEG catalogue images mapped to purchased cakes',()=>{
   const photos=Object.values(CAKE_ORDER_PHOTOS);
   expect(new Set(photos).size).toBe(4);
   for(const order of CAKE_ORDERS){
     expect(ORDER_PHOTOS[order.id]).toBe(CAKE_ORDER_PHOTOS[order.id]);
     expect(ORDER_PHOTOS[order.id]).toMatch(/^data:image\/jpeg;base64,\/9j\//);
   }
 });
 it('cake catalogue reference images never become received item evidence',()=>{
   for(const order of CAKE_ORDERS)expect(receivedPhoto(newChat(order.id,false).flow)).toBe('');
   expect(receivedPhoto(newChat('ZP-1002',false).flow)).not.toBe('');
 });
 it('orders view renders mixed order thumbnails with the correct names',()=>{
   vi.stubGlobal('sessionStorage',{getItem:(key:string)=>key===CUSTOMER_DEMO_KEY?JSON.stringify(newChat()):null,setItem:()=>{}});
   const html=renderToStaticMarkup(createElement(CustomerSupport,{language:'en'}));
   const positions=Object.values(CUSTOMER_ORDERS).map(o=>html.indexOf(personaOrderId(o.order,'aarav')));
   expect(positions.every((v,i)=>v>=0&&(i===0||v>positions[i-1]))).toBe(true);
   for(const o of CAKE_ORDERS){
     expect(html).toContain('alt="'+o.item+' (synthetic catalogue image, not claim evidence)"');
     expect(html).toContain(CAKE_ORDER_PHOTOS[o.id]);
   }
 });
});
