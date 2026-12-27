import {classifySafetyText,isSafetyConcern,type SafetyConcern} from './safetyTriage';
import {isWrongSignals,dietaryViolationText,type WrongSignals} from './wrongItem';
/// <reference types="vite/client" />
// Advisory only: the rule engine owns every outcome. No provider secrets in Vite.
export type Language = 'en'|'hi'|'hinglish';
export type Intent = 'human'|'safety'|'complaint'|'clarification'|'other';
export type Advisory = {language:Language; intent:Intent; issue:'wrong_item'|'missing_item'|'damaged_packaging'|'food_safety'|'unknown'; photoSignal:'supports'|'unclear'|'contradicts'|'not_provided'; confidence:number; summary:string; damageSeverity?:'minor'|'partial'|'severe'|'unclear'|'no_damage'; wrongSignals?:WrongSignals; safetyConcern?:SafetyConcern};
export type AdvisoryResult = {status:'demo'|'valid'|'unavailable'; advisory?:Advisory};
export function detectLanguage(text:string, fallback:Language='en'):Language {
  if (/[\u0900-\u097f]/u.test(text)) return 'hi';
  if (/\b(mujhe|muje|mera|meri|mere|hamara|hamne|humne|aap|nahi|nahin|hai|hain|tha|thi|kya|kyun|kaise|karo|karna|chahiye|chaiye|chiye|mila|mili|galat|sahi|bhejo|bheja|khana|khane|baat|insaan|insan|tabiyat|bimar|haan|ha|nhi|wala|vali|raha|rahi|gaya|gayi|dijiye|dijie)\b/i.test(text)) return 'hinglish';
  return /[a-z]{3,}/i.test(text)?'en':fallback;
}
export function explicitHumanRequest(text:string):boolean {return /\b(human|agent|executive|representative|person|insaan|insan|customer care|customer service)\b|इंसान|इन्सान|एजेंट|मानव|प्रतिनिधि|किसी व्यक्ति/i.test(text);}
export function localIntent(text:string):Intent {
  if(dietaryViolationText(text)||classifySafetyText(text))return 'safety';
  if (/\b(allerg\w*|food poisoning|unsafe|sick|vomit\w*|hospital|health concern|breathing|contaminat\w*|zeher|zahar|bimar|beemar|tabiyat|saans|ulti)\b|एलर्जी|बीमार|ज़हर|जहर|सांस|साँस|उल्टी|तबीयत|सुरक्षा/i.test(text)) return 'safety';
  if (explicitHumanRequest(text)) return 'human';
  return 'other';
}
export function localComplaintIssue(text:string):Advisory['issue']{
  if(/\b(wrong|different|galat|dusra|doosra|alag)\b|गलत|अलग|दूसरा/i.test(text))return 'wrong_item';
  if(/\b(missing|incomplete|kam|nahi mila|nahin mila|nhi mila)\b|नहीं मिला|गायब|कम आया/i.test(text))return 'missing_item';
  if(/\b(packaging|spill\w*|leak\w*|damage\w*|gira|phata)\b|पैकेजिंग|लीक|फटा|गिरा/i.test(text))return 'damaged_packaging';
  return 'unknown';
}
export function validateAdvisory(v:unknown):v is Advisory {
  if (!v || typeof v!=='object') return false;
  const a=v as Advisory;
  return ['en','hi','hinglish'].includes(a.language)&&['human','safety','complaint','clarification','other'].includes(a.intent)
    &&['wrong_item','missing_item','damaged_packaging','food_safety','unknown'].includes(a.issue)
    &&['supports','unclear','contradicts','not_provided'].includes(a.photoSignal)&&typeof a.confidence==='number'
    &&Number.isFinite(a.confidence)&&a.confidence>=0&&a.confidence<=1&&typeof a.summary==='string'&&a.summary.length<=300;
}
const url = import.meta.env?.VITE_ZTRUST_AI_URL as string|undefined;
const publicKey = import.meta.env?.VITE_ZTRUST_SUPABASE_PUBLISHABLE_KEY as string|undefined;
let accessCode = '';
let verifiedConnection = false;
let connectionVersion=0;
export function aiConfigured(){return Boolean(url);}
export function aiEnabled(){return Boolean(url&&accessCode&&verifiedConnection);}
export function setAIAccessCode(code:string){accessCode=code.trim();verifiedConnection=false;connectionVersion++;}
type AdvisoryInput={mode:'text'|'photo'|'packaging'|'wrong_item'|'safety_triage';text:string;issue:string;item:string;language:Language;photo?:string;menu?:string[];orderId?:string};
export async function getAdvisory(input:AdvisoryInput):Promise<AdvisoryResult>{
 if(!aiEnabled())return {status:'demo'};
 return sendAdvisory(input);
}
async function sendAdvisory(input:AdvisoryInput):Promise<AdvisoryResult>{
  if(!url||!accessCode) return {status:'demo'};
  // Safety/person requests do not wait for network.
  if(input.mode==='text'&&['safety','human'].includes(localIntent(input.text))) return {status:'demo'};
  const ctrl=new AbortController(); const timer=setTimeout(()=>ctrl.abort(),10000);
  try {
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-ZTrust-Access':accessCode,...(publicKey?{apikey:publicKey}:{})},body:JSON.stringify(input),signal:ctrl.signal});
    if(!response.ok) return {status:'unavailable'};
    const result=await response.json();
    return validateAdvisory(result.advisory)&&(input.mode!=='packaging'||['minor','partial','severe','unclear','no_damage'].includes(result.advisory.damageSeverity??''))&&(input.mode!=='wrong_item'||isWrongSignals(result.advisory.wrongSignals))&&(input.mode!=='safety_triage'||isSafetyConcern(result.advisory.safetyConcern))?{status:'valid',advisory:result.advisory}:{status:'unavailable'};
  }catch{return {status:'unavailable'};}finally{clearTimeout(timer);}
}

/** One explicitly requested synthetic end-to-end connection probe.
 * Valid JSON from the provider is required before the UI enables live requests.
 * The private access code is held only in memory, never in browser storage.
 */
export async function verifyAIConnection(code:string):Promise<AdvisoryResult>{
 if(!aiConfigured()||code.trim().length<24){setAIAccessCode('');return {status:'unavailable'};}
 setAIAccessCode(code);
 const version=connectionVersion;
 const result=await sendAdvisory({mode:'text',text:'I received a different dish than I ordered.',issue:'wrong_item',item:'Veg Hakka Noodles',language:'en'});
 if(version!==connectionVersion)return {status:'unavailable'};
 if(result.status==='valid'){verifiedConnection=true;return result;}
 setAIAccessCode('');return {status:'unavailable'};
}
