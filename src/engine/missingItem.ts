import type {Decision} from './decide';
import {parsePersonaOrderId,personaAccount} from './demoCustomers';
/** Pillar 1 V2 PDF — demo policy only. Monetary units are integer paise. */
export const MI_POLICY={version:'MI-v2-demo',highTrust:75,mediumTrust:40,coldStart:50,lowValuePaise:15000,monthlyCount:3,monthlyPaise:30000,highValuePaise:50000,partnerTimeoutSeconds:60,reviewSla:'10–15 min',reopenHours:24} as const;
export type Seal='intact'|'broken'|'no_seal';
export type Kot='confirms'|'denies_with_proof'|'timeout'|'not_requested';
export type Fixture={account:string; tenureOrders:number; recentOrders:number; recentRefunds:number; concentratedClaims:boolean; coldStart:boolean; monthlyCount:number; monthlyPaise:number; restaurantFaultRate:number; rush:boolean; kot:Exclude<Kot,'not_requested'>; priorPaid:boolean; confirmedMissingQty?:number};
const base:Fixture={account:'demo-neutral',tenureOrders:0,recentOrders:0,recentRefunds:0,concentratedClaims:false,coldStart:true,monthlyCount:0,monthlyPaise:0,restaurantFaultRate:0.02,rush:false,kot:'timeout',priorPaid:false};
const fixtures:Record<string,Partial<Fixture>>={
 'ZP-839280':{account:'demo-cake-loyal',tenureOrders:80,recentOrders:20,recentRefunds:0,coldStart:false,kot:'confirms'},
 'ZP-839281':{account:'demo-cake-medium',kot:'confirms'},
 'ZP-839282':{account:'demo-cake-low',tenureOrders:22,recentOrders:20,recentRefunds:10,concentratedClaims:true,coldStart:false,kot:'denies_with_proof'},
 'ZP-839283':{account:'demo-cake-partial',kot:'confirms'},
 'ZP-839272':{account:'demo-cold',kot:'confirms',confirmedMissingQty:1,restaurantFaultRate:0.04,rush:true},
 'ZP-839271':{account:'demo-loyal',tenureOrders:80,recentOrders:20,recentRefunds:0,coldStart:false,kot:'confirms'},
 'ZP-839273':{account:'demo-timeout',kot:'timeout',rush:true},
 'ZP-839275':{account:'demo-low',tenureOrders:22,recentOrders:20,recentRefunds:10,concentratedClaims:true,coldStart:false,kot:'denies_with_proof'},
 'ZP-839276':{account:'demo-prior-paid',priorPaid:true},
 'ZP-839270':{account:'demo-cap',monthlyCount:2,monthlyPaise:29000},
 'ZP-839277':{account:'demo-small',kot:'confirms'},
 'ZP-839278':{account:'demo-disputed',kot:'denies_with_proof'},
};
export function missingFixture(orderId:string):Fixture{
 const {persona,original}=parsePersonaOrderId(orderId);
 const recorded={...base,account:'demo-'+orderId,...fixtures[original]};
 if(!persona)return recorded;
 const {tenureOrders,recentOrders,recentRefunds,concentratedClaims,coldStart,monthlyCount,monthlyPaise}=persona;
 // Account-level inputs belong to the selected persona; evidence/KOT belongs to the order template.
 return {...recorded,account:personaAccount(persona.id),tenureOrders,recentOrders,recentRefunds,concentratedClaims,coldStart,monthlyCount,monthlyPaise,priorPaid:persona.id==='rohan'&&original==='ZP-839276'};
}
/** Synthetic scoring heuristic, not calibrated or a real customer reputation system. */
export function trustScore(f:Fixture):number {
 if(f.coldStart)return MI_POLICY.coldStart;
 const rate=f.recentOrders?f.recentRefunds/f.recentOrders:0;
 return Math.max(0,Math.min(100,Math.round(50+Math.min(30,f.tenureOrders/2)-Math.min(35,rate*80)-(f.concentratedClaims?15:0))));
}
export type RefundEntry={orderId:string;account:string;month:string;paise:number;quantity:number;automatic:boolean};
const KEY='ztrust.missing.refunds.v9';
export const monthKey=()=>new Date().toISOString().slice(0,7);
export function loadRefunds():RefundEntry[] {
 try {const rows=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(rows)?rows.filter((r:RefundEntry)=>r&&typeof r.orderId==='string'&&typeof r.account==='string'&&typeof r.month==='string'&&Number.isSafeInteger(r.paise)&&r.paise>0&&Number.isSafeInteger(r.quantity)&&r.quantity>0&&typeof r.automatic==='boolean'):[];}catch{return [];}
}
// Browser-only conservative one-refund-per-order lock; not a production payment ledger.
export function saveRefund(entry:RefundEntry):boolean {
 try{const rows=loadRefunds();if(rows.some(r=>r.orderId===entry.orderId))return false;localStorage.setItem(KEY,JSON.stringify([...rows,entry]));return true;}catch{return false;}
}
export type MissingInput={orderId:string;orderPaise:number;orderedQty:number;missingQty:number;seal:Seal;kot:Kot;fixture:Fixture;ledger:RefundEntry[];month:string};
export type MissingResult={path:'green'|'yellow'|'red'|'safety'|'duplicate';decision:Decision|null;amountPaise:number;score:number;band:'high'|'medium'|'low';count:number;usedPaise:number;kot:Kot;reason:string;faultHint:string;verification:'policy_goodwill'|'partner_confirmation'|'unverified' };
export function evaluateMissing(i:MissingInput):MissingResult{
 const f=i.fixture,score=trustScore(f),band=score>=75?'high':score>=40?'medium':'low';
 const rows=i.ledger.filter(r=>r.month===i.month&&r.account===f.account&&r.automatic);
 const count=f.monthlyCount+rows.length,usedPaise=f.monthlyPaise+rows.reduce((a,r)=>a+r.paise,0);
 const valid=Number.isSafeInteger(i.orderPaise)&&i.orderPaise>0&&Number.isInteger(i.orderedQty)&&i.orderedQty>0&&Number.isInteger(i.missingQty)&&i.missingQty>0&&i.missingQty<=i.orderedQty;
 const amountPaise=valid?Math.round(i.orderPaise*i.missingQty/i.orderedQty):0;
 const faultHint=i.seal==='broken'?'Transit audit flag; no fault assigned':i.seal==='intact'?'Kitchen packing review flag; no fault assigned':'Fault unconfirmed';
 const result=(path:MissingResult['path'],reason:string,decision:Decision|null,verification:MissingResult['verification']='unverified'):MissingResult=>({path,reason,decision,amountPaise,score,band,count,usedPaise,kot:i.kot,faultHint,verification});
 const decision=(ruleNumber:number,action:Decision['action'],reasonCode:string,explanation:string,clauseId:string|null=null):Decision=>({ruleNumber,action,reasonCode,clauseId,explanation});
 const red=(reason:string,code:string)=>result('red',reason,decision(13,'human_review',code,reason));
 if(i.seal==='broken')return result('safety','Broken seal reported. Priority safety review requested.',decision(1,'urgent_human','SAFETY','Broken seal reported. Priority safety review requested.'));
 if(!valid)return red('We need a person to check the selected quantity.','MI_INVALID_QUANTITY');
 if(f.priorPaid||i.ledger.some(r=>r.orderId===i.orderId))return result('duplicate','A simulated refund is already recorded for this order. You can appeal.',decision(8,'deny','DUPLICATE_REFUND','A simulated refund is already recorded for this order. You can appeal.','4.2'));
 if(count>=MI_POLICY.monthlyCount||usedPaise+amountPaise>MI_POLICY.monthlyPaise)return red('The demo monthly automatic refund limit has been reached. A person will review your claim.','MI_CAP_REACHED');
 if(i.orderPaise>=MI_POLICY.highValuePaise)return red('A person will review this high-value order.','MI_HIGH_VALUE');
 if(band==='low')return red('A person will review the order and claim history.','MI_MANUAL_HISTORY');
 if(i.kot==='denies_with_proof')return red('The kitchen record disputes the claim. A person will review both sides.','MI_KOT_DISPUTED');
 if(band==='high'||amountPaise<MI_POLICY.lowValuePaise)return result('green','Eligible for a simulated goodwill refund under the demo policy.',decision(11,'auto_resolve','MI_GREEN','Eligible for a simulated goodwill refund under the demo policy.','MI-3.3'),'policy_goodwill');
 if(i.kot==='not_requested')return result('yellow','Checking the simulated kitchen record.',null);
 if(i.kot==='confirms'&&f.confirmedMissingQty!==undefined&&i.missingQty>f.confirmedMissingQty)return red('The selected quantity exceeds the kitchen confirmation. A person will review it.','MI_QUANTITY_DISPUTED');
 if(i.kot==='confirms')return result('yellow','The simulated kitchen record confirms the selected missing quantity.',decision(12,'auto_resolve','MI_KOT_CONFIRMED','The simulated kitchen record confirms the selected missing quantity.','MI-3.3'),'partner_confirmation');
 return result('yellow','The demo kitchen response timed out. A capped goodwill refund is offered, not verified proof.',decision(12,'auto_resolve','MI_KOT_TIMEOUT','The demo kitchen response timed out. A capped goodwill refund is offered, not verified proof.','MI-3.3'),'policy_goodwill');
}
