import {originalOrderId} from './demoCustomers';
import type {Decision} from './decide';
import {missingFixture,trustScore,type RefundEntry} from './missingItem';
import {isCapture,type CaptureEvidence} from './packagingIssue';
import {dietaryViolationText} from './wrongItem';

/** User's five option card; health and seal remain explicit inside Other. */
export const SAFETY_OPTIONS=[
 ['spoiled','Food is stale or smells bad'],
 ['foreign','Something fell into the food'],
 ['mold','Food has fungus or mold'],
 ['dietary','Non-veg received in a veg order'],
 ['other','Other safety concern'],
] as const;
export type SafetyConcern='spoiled'|'foreign'|'mold'|'dietary'|'health'|'egg_health'|'seal'|'other';
export const SAFETY_POLICY={version:'SAFETY-v2-demo',highTrust:75,abuseThreshold:3,minAuditAccounts:3,auditRatio:.005,asyncTarget:'5–10 min',p0Target:'<30 seconds',reopenHours:24} as const;
export const isSafetyConcern=(x:unknown):x is SafetyConcern=>['spoiled','foreign','mold','dietary','health','egg_health','seal','other'].includes(String(x));
export const safetyLabel=(x:SafetyConcern)=>SAFETY_OPTIONS.find(v=>v[0]===x)?.[1]??(x==='health'?'Health reaction, allergy or food poisoning':x==='egg_health'?'Eggless ordered, egg received / health reaction':'Broken tamper-evident seal');
export const isP0=(x:SafetyConcern)=>['foreign','dietary','health','egg_health'].includes(x);
/** Routing hints for English/Hindi/Hinglish. Explicit categories always take precedence. */
export function classifySafetyText(text:string):SafetyConcern|null{
 if(/\beggless\b.*\b(?:egg|anda|andaa|अंडा)\b|\b(?:egg|anda|andaa)\b.*\beggless\b|एगलेस.*अंडा|बिना अंडे.*अंडा/i.test(text))return 'egg_health';
 if(dietaryViolationText(text))return 'dietary';
 if(/\b(allerg\w*|food poisoning|sick|nausea|dizz\w*|swelling|rash|diarrh\w*|pain|vomit\w*|hospital|health reaction|breath\w*|chok\w*|zeher|zahar|bimar|beemar|tabiyat|saans|ulti|pet dard)\b|एलर्जी|बीमार|ज़हर|जहर|सांस|साँस|उल्टी|तबीयत|दर्द/i.test(text))return 'health';
 if(/\b(foreign object|insect|cockroach|hair|glass|metal|worm|plastic|keeda|kida|baal|kach|kaanch)\b|कीड़ा|कीड़े|कीट|बाल|कांच|काँच|प्लास्टिक|धातु/i.test(text))return 'foreign';
 if(/\b(broken seal|tamper\w*|seal (?:broken|open|tooti|tuti|khuli))\b|सील.*(?:टूटी|खुली)/i.test(text))return 'seal';
 if(/\b(fungus|fungal|mould|mold|funguis|faphund)\b|फफूंद|फफूँद|फंगस/i.test(text))return 'mold';
 if(/\b(?:cake|cream|food)\b.*\b(?:sour|khatta|khatti)\b|\bsour taste\b/i.test(text)&&!/sweet and sour/i.test(text))return 'spoiled';
 if(/\b(stale|spoiled|rotten|foul|smell\w*|badbu|basi|baasi|sada|sadi)\b|बासी|बदबू|सड़ा|खाना खराब|केक.*खट्टा/i.test(text)||/\b(?:khana|food|khane)\b.*\bkharab\b/i.test(text))return 'spoiled';
 return null;
}
export type SafetyReport={orderId:string;account:string;kitchen:string;day:string;trust:number;independent:boolean;concern:SafetyConcern;classification:'reported'|'misclassified'|'confirmed_abuse';rationale?:string};
export type SafetyOpsDecision={kitchen:string;day:string;action:'confirmed_audit'|'dismissed_audit';rationale:string};
export type SafetyOps={reports:SafetyReport[];audits:SafetyOpsDecision[]};
export const emptyOps:SafetyOps={reports:[],audits:[]};
const KEY='ztrust.safety.ops.v10';
export const safetyDay=(now=new Date())=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-');};
export function kitchenFixture(orderId:string){
 orderId=originalOrderId(orderId);
 if(['ZP-839280','ZP-839281','ZP-839282','ZP-839283'].includes(orderId))return {kitchen:'Demo Bakery',dailyOrders:200,independent:orderId!=='ZP-839282'};
 const small=['ZP-839271','ZP-839272','ZP-839273'].includes(orderId);
 return {kitchen:small?'Demo Kitchen A':'Demo Kitchen B',dailyOrders:small?200:1600,independent:orderId!=='ZP-839275'};
}
/** Explicitly synthetic 30-day context: two current-day trusted independent reports
 * and one older illustrative record. Not observations from any restaurant. */
export function seedSafetyReports(kitchen:string,day:string):SafetyReport[]{
 if(kitchen!=='Demo Kitchen A'&&kitchen!=='Demo Bakery')return [];
 const older=new Date(day+'T12:00:00Z');older.setUTCDate(older.getUTCDate()-8);
 return [1,2,3].map(n=>({orderId:(kitchen==='Demo Bakery'?'seed-bakery-':'seed-safety-')+n,account:(kitchen==='Demo Bakery'?'seed-bakery-independent-':'seed-independent-')+n,kitchen,day:n===3?older.toISOString().slice(0,10):day,trust:80,independent:true,concern:'spoiled',classification:'reported'}));
}
export function upsertSafetyReport(rows:SafetyReport[],report:SafetyReport):SafetyReport[]{
 // One report per order; reopened cases update context, not the audit count.
 const old=rows.find(r=>r.orderId===report.orderId);
 if(old)return rows.map(r=>r.orderId===report.orderId?{...r,concern:report.concern}:r);
 return [...rows,report];
}
export function safetyAudit(rows:SafetyReport[],kitchen:string,day:string,dailyOrders:number){
 const threshold=Math.max(SAFETY_POLICY.minAuditAccounts,Math.ceil(dailyOrders*SAFETY_POLICY.auditRatio));
 const qualified=rows.filter(r=>r.kitchen===kitchen&&r.day===day&&r.trust>=SAFETY_POLICY.highTrust&&r.independent&&r.classification==='reported'&& !['seal','other'].includes(r.concern));
 // Deduplicate both order and account. Independence is only a synthetic flag.
 const orders=new Set<string>(),accounts=new Set<string>();for(const r of qualified){if(!orders.has(r.orderId)&&!accounts.has(r.account)){orders.add(r.orderId);accounts.add(r.account);}}
 return {count:accounts.size,threshold,dailyOrders,ratio:dailyOrders>0?accounts.size/dailyOrders:0,flag:Number.isSafeInteger(dailyOrders)&&dailyOrders>0&&accounts.size>=threshold};
}
export const confirmedAbuseCount=(rows:SafetyReport[],account:string)=>new Set(rows.filter(r=>r.account===account&&r.classification==='confirmed_abuse'&&r.rationale?.trim()).map(r=>r.orderId)).size;
export function classifySafetyReport(rows:SafetyReport[],orderId:string,tag:'misclassified'|'confirmed_abuse',rationale:string,verified:boolean):SafetyReport[]{
 if(!rationale.trim()||rationale.trim().length>300||(tag==='confirmed_abuse'&&!verified))return rows;
 if(!rows.some(r=>r.orderId===orderId))return rows;
 return rows.map(r=>r.orderId===orderId?{...r,classification:tag,rationale:rationale.trim()}:r);
}
export function loadSafetyOps():SafetyOps{
 try{const x=JSON.parse(localStorage.getItem(KEY)??'null');if(x&&Array.isArray(x.reports)&&Array.isArray(x.audits))return {reports:x.reports.filter((r:SafetyReport)=>r&&typeof r.orderId==='string'&&typeof r.account==='string'&&typeof r.kitchen==='string'&&typeof r.day==='string'&&Number.isFinite(r.trust)&&typeof r.independent==='boolean'&&isSafetyConcern(r.concern)&&['reported','misclassified','confirmed_abuse'].includes(r.classification)),audits:x.audits.filter((a:SafetyOpsDecision)=>a&&typeof a.kitchen==='string'&&typeof a.day==='string'&&typeof a.rationale==='string'&&['confirmed_audit','dismissed_audit'].includes(a.action))};}catch{}
 return {reports:[],audits:[]};
}
export function saveSafetyOps(ops:SafetyOps):boolean{try{localStorage.setItem(KEY,JSON.stringify(ops));return true;}catch{return false;}}
export function safetyReport(orderId:string,concern:SafetyConcern,day=safetyDay()):SafetyReport{
 const f=missingFixture(orderId),k=kitchenFixture(orderId);return {orderId,account:f.account,kitchen:k.kitchen,day,trust:trustScore(f),independent:k.independent,concern,classification:'reported'};
}
export function recordSafetyReport(orderId:string,concern:SafetyConcern):boolean{
 const ops=loadSafetyOps();return saveSafetyOps({...ops,reports:upsertSafetyReport(ops.reports,safetyReport(orderId,concern))});
}
export function auditContext(orderId:string,ops:SafetyOps,day=safetyDay()){
 const k=kitchenFixture(orderId),rows=[...seedSafetyReports(k.kitchen,day),...ops.reports];
 const cutoff=new Date(day+'T12:00:00Z');cutoff.setUTCDate(cutoff.getUTCDate()-29);
 return {...k,day,history:rows.filter(r=>r.kitchen===k.kitchen&&r.day>=cutoff.toISOString().slice(0,10)&&r.day<=day),...safetyAudit(rows,k.kitchen,day,k.dailyOrders),review:ops.audits.find(a=>a.kitchen===k.kitchen&&a.day===day)};
}
export function applyAuditReview(orderId:string,ops:SafetyOps,action:SafetyOpsDecision['action'],rationale:string,verified:boolean,day=safetyDay()):SafetyOps{
 const c=auditContext(orderId,ops,day);
 if(!c.flag||!rationale.trim()||rationale.trim().length>300||(action==='confirmed_audit'&&!verified)||c.review)return ops;
 return {...ops,audits:[...ops.audits,{kitchen:c.kitchen,day,action,rationale:rationale.trim()}]};
}
export type SafetyResult={tier:'P0'|'P1';path:'p0_live'|'p1_auto'|'p1_async';concern:SafetyConcern;decision:Decision;amountPaise:number;score:number;abuseCount:number;duplicate:boolean};
export type SafetyInput={orderId:string;orderPaise:number;orderedQty:number;affectedQty:number;concern:SafetyConcern;capture?:CaptureEvidence;ledger:RefundEntry[];ops:SafetyOps;humanRequested?:boolean;};
export function evaluateSafety(i:SafetyInput):SafetyResult{
 const f=missingFixture(i.orderId),score=trustScore(f),abuseCount=confirmedAbuseCount(i.ops.reports,f.account),duplicate=f.priorPaid||i.ledger.some(r=>r.orderId===i.orderId);
 const valid=Number.isSafeInteger(i.orderPaise)&&i.orderPaise>0&&Number.isInteger(i.orderedQty)&&i.orderedQty>0&&Number.isInteger(i.affectedQty)&&i.affectedQty>0&&i.affectedQty<=i.orderedQty;
 const amountPaise=valid?Math.round(i.orderPaise*i.affectedQty/i.orderedQty):0;
 const make=(tier:SafetyResult['tier'],path:SafetyResult['path'],action:Decision['action'],code:string,reason:string,ruleNumber:number,clauseId:string|null=null):SafetyResult=>({tier,path,concern:i.concern,decision:{action,reasonCode:code,explanation:reason,ruleNumber,clauseId},amountPaise,score,abuseCount,duplicate});
 const queue=(code:string,reason:string)=>make('P1','p1_async','human_review',code,reason,20);
 // P0 critical safety is never blocked by identity, money, photo, trust, or abuse.
 if(isP0(i.concern))return make('P0','p0_live','urgent_human',i.concern==='dietary'?'WRONG_DIETARY_P0':'SAFETY_P0','Critical safety concern reported. Priority specialist review requested. No photo or AI check required.',1);
 if(i.humanRequested)return queue('SAFETY_P1_HUMAN','Priority safety review requested by the customer.');
 if(i.concern==='seal')return queue('SAFETY_P1_SEAL','Broken seal reported. Priority review and transit audit flag proposed.');
 if(i.concern==='other')return queue('SAFETY_P1_OTHER','A person will review the safety concern. No automatic rejection.');
 if(!valid||duplicate)return queue('SAFETY_P1_RECORD','A person will review the order and any previous refund. The safety report stays open.');
 if(abuseCount>=SAFETY_POLICY.abuseThreshold)return queue('SAFETY_P1_ABUSE_REVIEW','A person will review this claim using confirmed case records.');
 if(i.capture&&(!isCapture(i.capture)||i.capture.source!=='skipped'&&i.capture.screen!=='clear'))return queue('SAFETY_P1_CAPTURE','A person will review this photo and safety concern.');
 if(score>=SAFETY_POLICY.highTrust)return make('P1','p1_auto','auto_resolve','SAFETY_P1_GOODWILL','The demo safety policy allows a full affected-item refund. This does not verify a hygiene violation.',19,'SAFETY-3.7');
 return queue('SAFETY_P1_STANDARD','Your safety concern is queued for priority human review.');
}
