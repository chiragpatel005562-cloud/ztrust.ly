import {originalOrderId} from './demoCustomers';
import type {Decision} from './decide';
import {missingFixture,trustScore,type RefundEntry} from './missingItem';
import {isCapture,type CaptureEvidence} from './packagingIssue';

/** Independent Pillar 3 V2 demo rules. All scores, menu records and payment outcomes are simulated. */
export const WRONG_POLICY={version:'WRONG-v2-demo',confidenceGate:.85,highTrust:75,lowTrust:40,maxAutoPaise:60000,reopenHours:24,reviewSla:'10–15 min',safetyTarget:'<30 seconds'} as const;
export type WrongSignals={labelDish:string;labelOrderId:string;ocrConfidence:number;visualDish:string;visionConfidence:number;lookAlike:boolean};
export type WrongVision=WrongSignals&{source:'simulated'|'gemini'|'unavailable';summary:string};
export const noWrongVision:WrongVision={source:'unavailable',labelDish:'',labelOrderId:'',ocrConfidence:0,visualDish:'',visionConfidence:0,lookAlike:false,summary:'No usable OCR or menu vision result.'};
export function isWrongSignals(x:unknown):x is WrongSignals{
 if(!x||typeof x!=='object')return false;const a=x as WrongSignals;
 return typeof a.labelDish==='string'&&a.labelDish.length<=100&&typeof a.labelOrderId==='string'&&(a.labelOrderId===''||/^ZP-\d{6}$/.test(a.labelOrderId))&&typeof a.visualDish==='string'&&a.visualDish.length<=100&&
 [a.ocrConfidence,a.visionConfidence].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1)&&typeof a.lookAlike==='boolean';
}
const catalogue=['Veg Hakka Noodles','Chicken Biryani','Paneer Wrap','Grilled Veg Sandwich','Veg Momos','Masala Dosa','Veg Biryani','Paneer Tikka','Plain Dosa','Veg Wrap','Chicken Wrap','Paneer Butter Masala','Mix Veg'] as const;
/** No real restaurant menu access. A small synthetic menu catalog, shared only as demo context. */
export function wrongMenu(expected:string):string[]{return [...new Set([expected,...catalogue])];}
const norm=(s:string)=>s.toLowerCase().trim().replace(/\s+/g,' ');
export function dietaryViolationText(text:string):boolean{
 // Explicit simultaneous veg/non-veg references are a cautious routing signal, not a dietary diagnosis.
 const vegContext=text.replace(/\bnon[ -]?(?:vegetarian|veg)\b|नॉन[ -]?वेज/gi,'');
 return /\b(?:veg|vegetarian|shakahari)\b|वेज|शाकाहारी/i.test(vegContext)&&/\b(?:non[ -]?veg|non[ -]?vegetarian|chicken|meat|egg|mutton|fish|anda)\b|नॉन[ -]?वेज|चिकन|मांस|अंडा|मछली/i.test(text)&&/\b(?:order|mila|mil[aie]|aaya|aya|received|got|instead|mein|me|ordered)\b|ऑर्डर|मिला|की जगह|आया|में/i.test(text);
}
/** Use only synthetic fixtures in the recruiter demo. Never pass off a fixture as real OCR. */
export function wrongFixture(orderId:string,expected:string):{capture:CaptureEvidence;vision:WrongVision}{
 const actualId=orderId;orderId=originalOrderId(orderId);
 const unclear=['ZP-839272','ZP-839273','ZP-839275'].includes(orderId),flagged=orderId==='ZP-839277';
 const swap=orderId==='ZP-839278';
 const other=expected==='Masala Dosa'?'Plain Dosa':expected==='Paneer Wrap'?'Veg Wrap':expected==='Veg Biryani'?'Chicken Biryani':'Masala Dosa';
 return {capture:{source:'simulated',screen:flagged?'flagged':'clear',flags:flagged?['Synthetic screen-recapture flag']:[],consent:false},
 vision:{source:'simulated',labelDish:unclear?'':other,labelOrderId:swap?'ZP-839999':actualId,ocrConfidence:unclear?.53:.94,
 visualDish:other,visionConfidence:unclear?.62:.92,lookAlike:unclear,summary:unclear?'Synthetic look-alike scenario; dish classification is uncertain.':swap?'Synthetic label order ID differs from selected order.':'Synthetic label and menu vision mismatch scenario.'}};
}
export type WrongInput={orderId:string;expected:string;orderPaise:number;orderedQty:number;affectedQty:number;dietary:boolean;capture?:CaptureEvidence;vision:WrongVision;ledger:RefundEntry[]};
export type WrongResult={path:'high_confidence'|'trust_fallback'|'review'|'safety'|'duplicate';decision:Decision;amountPaise:number;score:number;band:'high'|'medium'|'low';faultHint:string;source:CaptureEvidence['source']|'none';vision:WrongVision;ocrSignal:'match'|'mismatch'|'unclear';visualSignal:'match'|'mismatch'|'unclear';labelOrderSignal:'match'|'mismatch'|'unclear'};
export function evaluateWrongItem(i:WrongInput):WrongResult{
 const f=missingFixture(i.orderId),score=trustScore(f),band=score>=WRONG_POLICY.highTrust?'high':score>=WRONG_POLICY.lowTrust?'medium':'low';
 const valid=Number.isSafeInteger(i.orderPaise)&&i.orderPaise>0&&Number.isInteger(i.orderedQty)&&i.orderedQty>0&&Number.isInteger(i.affectedQty)&&i.affectedQty>0&&i.affectedQty<=i.orderedQty;
 const amountPaise=valid?Math.round(i.orderPaise*i.affectedQty/i.orderedQty):0;
 const v=i.vision,validVision=isWrongSignals(v);
 const inMenu=(x:string)=>wrongMenu(i.expected).some(d=>norm(d)===norm(x));
 const signal=(text:string,conf:number):'match'|'mismatch'|'unclear'=>validVision&&text&&inMenu(text)&&conf>=WRONG_POLICY.confidenceGate?(norm(text)===norm(i.expected)?'match':'mismatch'):'unclear';
 const ocrSignal=signal(v.labelDish,v.ocrConfidence),visualSignal=signal(v.visualDish,v.visionConfidence);
 const labelOrderSignal=validVision&&v.labelOrderId&&v.ocrConfidence>=WRONG_POLICY.confidenceGate?(v.labelOrderId===i.orderId?'match':'mismatch'):'unclear';
 const faultHint=i.dietary?'Kitchen compliance alert recommended; not a verified violation.':labelOrderSignal==='mismatch'?'Possible delivery bag swap; verify order IDs before assigning fault.':labelOrderSignal==='match'&&(ocrSignal==='mismatch'||visualSignal==='mismatch')?'Possible restaurant packing error; verify matching bag ID and contents.':'Fault not established; reviewer to verify.';
 const make=(path:WrongResult['path'],action:Decision['action'],code:string,reason:string,ruleNumber:number,clauseId:string|null=null):WrongResult=>({path,decision:{action,reasonCode:code,explanation:reason,ruleNumber,clauseId},amountPaise,score,band,faultHint,source:i.capture?.source??'none',vision:v,ocrSignal,visualSignal,labelOrderSignal});
 const review=(code:string,reason:string)=>make('review','human_review',code,reason,18);
 // P0 always bypasses AI, trust, amount, evidence, and old refund checks. Specialist owns safety action.
 if(i.dietary)return make('safety','urgent_human','WRONG_DIETARY_P0','Dietary mix-up reported. Priority specialist review requested. Proposed full affected-item refund for specialist review.',1);
 if(!valid)return review('WRONG_INVALID','A person will check the affected items and evidence.');
 if(!i.capture||!isCapture(i.capture)||i.capture.source==='skipped')return review('WRONG_NO_PHOTO','No photo was available. A person will review your complaint.');
 if(i.capture.screen!=='clear')return review('WRONG_CAPTURE_RISK','The camera signal is unclear or flagged. A person will review your complaint.');
 // Failure is not a low-confidence result. No refund solely because an AI service is unavailable.
 if(!validVision||v.source==='unavailable'||(i.capture.source==='live'&&(!i.capture.consent||v.source!=='gemini'))||(i.capture.source==='simulated'&&v.source!=='simulated'))return review('WRONG_AI_UNAVAILABLE','OCR or menu vision is unavailable. A person will review your case.');
 if(i.orderPaise>WRONG_POLICY.maxAutoPaise)return review('WRONG_HIGH_VALUE','A person will review this high-value order.');
 if(band==='low')return review('WRONG_LOW_TRUST','A person will review the order and claim history.');
 const strongMismatch=ocrSignal==='mismatch'||visualSignal==='mismatch'||labelOrderSignal==='mismatch';
 // A verified-looking correct dish or conflicting high-confidence dish signals needs review, never auto-denial.
 if(visualSignal==='match'||(ocrSignal==='match'&&labelOrderSignal==='mismatch'))return review('WRONG_SIGNAL_CONFLICT','The label and dish signals need human review. No automatic rejection.');
 if(!strongMismatch&&(!v.lookAlike||!v.visualDish||!inMenu(v.visualDish)||v.visionConfidence<=0))return review('WRONG_UNCLEAR','The available signals could not establish the dish mismatch. A person will review it.');
 if(f.priorPaid||i.ledger.some(r=>r.orderId===i.orderId))return make('duplicate','deny','DUPLICATE_REFUND','A simulated refund is already recorded for this order. You can appeal.',8,'4.2');
 if(strongMismatch)return make('high_confidence','auto_resolve','WRONG_CONFIDENT_MISMATCH','The demo label or menu comparison supports a mismatch. Eligible for a simulated affected-item refund.',16,'WRONG-3.5');
 return make('trust_fallback','auto_resolve','WRONG_TRUST_FALLBACK','The dishes look similar. A simulated goodwill refund is allowed under the trust and value policy, not proof of a mismatch.',17,'WRONG-3.6');
}
