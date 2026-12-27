import {originalOrderId} from './demoCustomers';
import type {Decision} from './decide';
import {missingFixture,trustScore,type Seal,type RefundEntry} from './missingItem';
export type Severity='minor'|'partial'|'severe';
export type VisionSeverity=Severity|'unclear'|'no_damage';
export type ScreenSignal='clear'|'flagged'|'uncertain';
export type CaptureSource='live'|'simulated'|'skipped';
export type CaptureEvidence={source:CaptureSource;image?:string;screen:ScreenSignal;flags:string[];consent:boolean};
export type PackVision={severity:VisionSeverity;confidence:number;supports:boolean;summary:string;source:'simulated'|'gemini'|'unavailable'};
export const PACK_POLICY={version:'PACK-v2-demo',minorPercent:30,partialPercent:50,severePercent:100,minConfidence:0.7,lowTrust:40,reviewSla:'10–15 min',reopenHours:24} as const;
export function isSeverity(x:unknown):x is Severity{return x==='minor'||x==='partial'||x==='severe';}
export function isCapture(x:unknown):x is CaptureEvidence {
 if(!x||typeof x!=='object')return false; const c=x as CaptureEvidence;
 return ['live','simulated','skipped'].includes(c.source)&&['clear','flagged','uncertain'].includes(c.screen)&&Array.isArray(c.flags)&&c.flags.length<=12&&c.flags.every(f=>typeof f==='string'&&f.length<=100)&&typeof c.consent==='boolean'&&
 (c.source==='live'?typeof c.image==='string'&&c.image.length<=300000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.image):c.image===undefined);
}
/** Synthetic scenarios linked to order records, not user assertions or actual captured images. */
export function packagingFixture(orderId:string):{capture:CaptureEvidence;vision:PackVision}{
 orderId=originalOrderId(orderId);
 const severity:VisionSeverity=['ZP-839271','ZP-839280'].includes(orderId)?'minor':['ZP-839273','ZP-839283'].includes(orderId)?'partial':orderId==='ZP-839278'?'unclear':'severe';
 const flagged=['ZP-839277','ZP-839282'].includes(orderId);
 return {capture:{source:'simulated',screen:flagged?'flagged':severity==='unclear'?'uncertain':'clear',flags:flagged?['Synthetic screen-recapture pattern']:severity==='unclear'?['Synthetic poor lighting']:[],consent:false},
 vision:{source:'simulated',severity,confidence:severity==='unclear'?0.4:0.9,supports:severity!=='unclear',summary:'Synthetic vision signal for the selected order, not a captured photograph.'}};
}
export type PackagingResult={path:'auto'|'review'|'safety'|'duplicate';decision:Decision;amountPaise:number;percent:number;score:number;faultHint:string;source:CaptureSource;vision:PackVision;screen:ScreenSignal};
export type PackagingInput={orderId:string;orderPaise:number;orderedQty:number;affectedQty:number;severity:Severity;seal:Seal;capture:CaptureEvidence;vision:PackVision;ledger:RefundEntry[]};
export const unavailableVision:PackVision={source:'unavailable',severity:'unclear',confidence:0,supports:false,summary:'No live vision assessment available.'};
export function evaluatePackaging(i:PackagingInput):PackagingResult {
 const f=missingFixture(i.orderId),score=trustScore(f);
 const valid=Number.isSafeInteger(i.orderPaise)&&i.orderPaise>0&&Number.isInteger(i.orderedQty)&&i.orderedQty>0&&Number.isInteger(i.affectedQty)&&i.affectedQty>0&&i.affectedQty<=i.orderedQty&&isSeverity(i.severity);
 const percent=i.severity==='minor'?30:i.severity==='partial'?50:100;
 const amountPaise=valid?Math.round(i.orderPaise*i.affectedQty/i.orderedQty*percent/100):0;
 const faultHint=i.seal==='broken'?'Transit audit flag; no fault assigned':i.severity==='severe'?'Inspect crushed package and transit handling; no fault assigned':'Inspect lids and containers; no fault assigned';
 const make=(path:PackagingResult['path'],action:Decision['action'],code:string,reason:string,ruleNumber:number,clauseId:string|null=null):PackagingResult=>({path,decision:{action,reasonCode:code,explanation:reason,ruleNumber,clauseId},amountPaise,percent,score,faultHint,source:i.capture.source,vision:i.vision,screen:i.capture.screen});
 const review=(code:string,reason:string)=>make('review','human_review',code,reason,15);
 if(i.seal==='broken')return make('safety','urgent_human','PACK_BROKEN_SEAL','Broken seal reported. Priority safety review requested.',1);
 if(!valid||!isCapture(i.capture))return review('PACK_INVALID','A person will check the affected items and evidence.');
 if(i.capture.source==='skipped')return review('PACK_NO_PHOTO','No photo was available. A person will review your complaint.');
 if(i.seal!=='intact')return review('PACK_SEAL_UNKNOWN','Seal status needs human review.');
 if(score<PACK_POLICY.lowTrust)return review('PACK_LOW_TRUST','A person will review the order and claim history.');
 if(i.capture.screen==='flagged')return review('PACK_SCREEN_FLAG','An experimental screen-recapture signal was flagged. A person will assess the evidence.');
 if(i.capture.screen!=='clear')return review('PACK_CAPTURE_UNCLEAR','The camera signal is unclear. A person will review your complaint.');
 if((i.capture.source==='live'&&(!i.capture.consent||i.vision.source!=='gemini'))||(i.capture.source==='simulated'&&i.vision.source!=='simulated')||
 !i.vision.supports||!Number.isFinite(i.vision.confidence)||i.vision.confidence<PACK_POLICY.minConfidence||i.vision.confidence>1||i.vision.severity!==i.severity)
 return review('PACK_VISION_UNCLEAR','The visual assessment could not confirm the selected damage level. A person will review it.');
 if(f.priorPaid||i.ledger.some(r=>r.orderId===i.orderId))return make('duplicate','deny','DUPLICATE_REFUND','A simulated refund is already recorded for this order. You can appeal.',8,'4.2');
 return make('auto','auto_resolve','PACK_'+i.severity.toUpperCase(),i.severity==='minor'?'Eligible for a simulated 30% affected-item refund.':i.severity==='partial'?'Eligible for a simulated 50% affected-item refund.':'Eligible for a simulated full affected-item refund.',14,'PACK-3.4');
}
/** Experimental pixel heuristics. These are NOT calibrated spoof detectors.
 * No reliable depth estimation from these two RGB frames. Focus variation is advisory only. */
export type Frame={width:number;height:number;data:Uint8ClampedArray};
export function inspectCameraFrames(a:Frame,b:Frame):{screen:ScreenSignal;flags:string[]}{
 const stats=(frame:Frame)=>{
  const {width:w,height:h,data}=frame;
  if(w<32||h<32||data.length!==w*h*4)return null;
  const gray=new Float32Array(w*h);let sum=0,bright=0,edge=0,edgeN=0,darkBorder=0,borderN=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=y*w+x,k=n*4,g=.299*data[k]+.587*data[k+1]+.114*data[k+2];gray[n]=g;sum+=g;if(g>245)bright++;if(x<3||y<3||x>=w-3||y>=h-3){borderN++;if(g<24)darkBorder++;}}
  let alternating=0,periodicN=0;
  for(let y=1;y<h-1;y++)for(let x=2;x<w-1;x++){const n=y*w+x;const dx=gray[n]-gray[n-1],dy=gray[n]-gray[n-w];edge+=Math.abs(dx)+Math.abs(dy);edgeN+=2;const prev=gray[n-1]-gray[n-2];if(Math.abs(dx)>18&&Math.abs(prev)>18&&dx*prev<0)alternating++;periodicN++;}
  return {mean:sum/(w*h),bright:bright/(w*h),border:darkBorder/borderN,focus:edge/edgeN,periodic:alternating/periodicN};
 };
 const x=stats(a),y=stats(b);if(!x||!y)return {screen:'uncertain',flags:['Invalid camera frame']};
 const flags:string[]=[];
 if(x.mean<35||y.mean<35||x.focus<1.5||y.focus<1.5)return {screen:'uncertain',flags:['Low light or weak focus']};
 if(x.periodic>.27&&y.periodic>.27)flags.push('Repeated high-frequency pattern (experimental)');
 if(x.bright>.22&&y.bright>.22)flags.push('Large glare / bright area (experimental)');
 if(x.border>.7&&y.border>.7)flags.push('Dark border / possible bezel (experimental)');
 if(Math.abs(x.focus-y.focus)<.12&&(x.periodic>.15||x.border>.55))flags.push('Low focus variation with another signal (experimental)');
 return {screen:flags.length?'flagged':'clear',flags};
}
