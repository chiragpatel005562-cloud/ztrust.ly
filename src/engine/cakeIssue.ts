import {originalOrderId} from './demoCustomers';
import {evaluateMissing,missingFixture,MI_POLICY,monthKey,type MissingResult,type RefundEntry,type Seal} from './missingItem';
import type {Severity} from './packagingIssue';

/** Shared entry router for a synthetic Cake / Bakery SKU. Not a fifth policy engine. */
export const CAKE_ROUTES=[
 {id:'damage',issue:'damaged_packaging',label:'Cake crushed, broken, melted, or smudged',pillar:'Pillar 2'},
 {id:'spoiled',issue:'food_safety',label:'Cake spoiled, sour, stale, or moldy',pillar:'Pillar 4 · P1'},
 {id:'critical',issue:'food_safety',label:'Eggless ordered, egg received / health reaction',pillar:'Pillar 4 · P0'},
 {id:'addons',issue:'missing_item',label:'Missing candles, knife, message card, or add-on',pillar:'Pillar 1'},
] as const;
export type CakeRouteId=typeof CAKE_ROUTES[number]['id'];
export const cakeRoute=(id:unknown)=>CAKE_ROUTES.find(r=>r.id===id);
export const CAKE_ADDONS=[
 {id:'candles',label:'Birthday candles',paise:5000},
 {id:'knife',label:'Cake knife',paise:3000},
 {id:'card',label:'Message card',paise:2000},
 {id:'topper',label:'Celebration topper',paise:18000},
] as const;
export type CakeAddonId=typeof CAKE_ADDONS[number]['id'];
export const CAKE_ORDERS=[
 {id:'ZP-1010',order:'ZP-839280',item:'Eggless Chocolate Cake',amount:600,qty:1,placed:'7:40 PM',issue:'damaged_packaging',category:'cake_bakery',addons:['candles','knife','card','topper']},
 {id:'ZP-1011',order:'ZP-839281',item:'Eggless Red Velvet Cake',amount:450,qty:1,placed:'7:42 PM',issue:'damaged_packaging',category:'cake_bakery',addons:['candles','knife','card']},
 {id:'ZP-1012',order:'ZP-839282',item:'Eggless Vanilla Cake',amount:520,qty:1,placed:'7:44 PM',issue:'damaged_packaging',category:'cake_bakery',addons:['candles','knife']},
 {id:'ZP-1013',order:'ZP-839283',item:'Eggless Chocolate Truffle Cake',amount:480,qty:1,placed:'7:46 PM',issue:'damaged_packaging',category:'cake_bakery',addons:['candles','card']},
] as const;
export type CakeCaseId=typeof CAKE_ORDERS[number]['id'];
export const cakeOrder=(orderId:string)=>CAKE_ORDERS.find(o=>o.order===originalOrderId(orderId));
export const isCakeOrder=(order:{category?:string})=>order.category==='cake_bakery';
export const cakeAddonRows=(orderId:string)=>CAKE_ADDONS.filter(a=>cakeOrder(orderId)?.addons.some(id=>id===a.id));
/** An immutable paid order-record lookup. Reject unknown/unpurchased/duplicated lines. */
export function selectedCakeAddons(orderId:string,ids:unknown):{ids:CakeAddonId[];paise:number;labels:string[]}|null{
 if(!Array.isArray(ids)||!ids.length||ids.length>4||new Set(ids).size!==ids.length)return null;
 const rows=cakeAddonRows(orderId);
 if(!ids.every(id=>rows.some(a=>a.id===id)))return null;
 const chosen=rows.filter(a=>ids.includes(a.id));
 return {ids:chosen.map(a=>a.id),paise:chosen.reduce((s,a)=>s+a.paise,0),labels:chosen.map(a=>a.label)};
}
export function cakeAddonRefund(orderId:string,ids:unknown,seal:Seal,ledger:RefundEntry[],month=monthKey()):MissingResult|null{
 const selection=selectedCakeAddons(orderId,ids);
 if(!selection)return null;
 // The selected paid add-ons form one claim bundle. No cake price enters this calculation.
 const result=evaluateMissing({orderId,orderPaise:selection.paise,orderedQty:1,missingQty:1,seal,kot:'not_requested',fixture:missingFixture(orderId),ledger,month});
 // Cake PDF: low value strictly < ₹150, within existing monthly cap; other claims go to human.
 // Preserve safety, duplicate, cap and low-trust outcomes from the common engine.
 if(result.path==='safety'||result.path==='duplicate'||result.path==='red')return result;
 if(selection.paise>=MI_POLICY.lowValuePaise||!result.decision){
  const reason='The selected cake add-ons are outside the low-value automatic route. A person will check the order record.';
  return {...result,path:'red',reason,verification:'unverified',decision:{action:'human_review',ruleNumber:13,reasonCode:'CAKE_ADDON_REVIEW',explanation:reason,clauseId:null}};
 }
 return result;
}
export const cakeSeverityLabel=(s:Severity)=>s==='minor'?'Minor frosting or edge smudge':s==='partial'?'Significant frosting damage or partial melt':'Crushed, melted, or unusable for celebration';
/** Context only, never evidence of fault. */
export function cakeAttribution(route:CakeRouteId|undefined,seal:Seal|undefined,severity:Severity|undefined){
 if(seal==='broken')return 'Transit / rider audit recommendation: reported broken seal; responsibility not verified.';
 if(route==='spoiled'||route==='critical')return 'Bakery food-quality / dietary-compliance review recommended; responsibility not verified.';
 if(route==='damage')return severity==='severe'?'Inspect outer carton, base support, temperature and transit handling; bakery/rider fault is unverified.':'Inspect frosting and packaging base support; bakery/rider fault is unverified.';
 if(route==='addons')return 'Check paid add-on checklist and kitchen packing record; goodwill is not proof of partner fault.';
 return 'Attribution unverified; human review only.';
}
