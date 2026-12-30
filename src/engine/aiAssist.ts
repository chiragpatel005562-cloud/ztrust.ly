import {classifySafetyText,type SafetyConcern} from './safetyTriage';
import {isWrongSignals,dietaryViolationText,type WrongSignals} from './wrongItem';
/// <reference types="vite/client" />
// Advisory only: the rule engine owns every outcome. No provider secrets in Vite.
export type Language = 'en'|'hi'|'hinglish';
export type Intent = 'human'|'safety'|'complaint'|'clarification'|'other';
export type SupportTopic = 'refund'|'evidence'|'review'|'appeal'|'privacy'|'out_of_scope'|'unknown'|'refund_eta'|'refund_amount'|'decision_reason'|'case_status'|'wait_time'|'evidence_required'|'next_step'|'add_context';
export const SUPPORT_TOPICS:SupportTopic[]=['refund','evidence','review','appeal','privacy','out_of_scope','unknown','refund_eta','refund_amount','decision_reason','case_status','wait_time','evidence_required','next_step','add_context'];
export type Advisory = {supportTopic?:SupportTopic;reply?:string;language:Language; intent:Intent; issue:'wrong_item'|'missing_item'|'damaged_packaging'|'food_safety'|'unknown'; photoSignal:'supports'|'unclear'|'contradicts'|'not_provided'; confidence:number; summary:string; damageSeverity?:'minor'|'partial'|'severe'|'unclear'|'no_damage'; wrongSignals?:WrongSignals; safetyConcern?:SafetyConcern};
export type AdvisoryResult = {status:'demo'|'valid'|'unavailable'; advisory?:Advisory};
export function detectLanguage(text:string, fallback:Language='en'):Language {
  if (/[\u0900-\u097f]/u.test(text)) return 'hi';
  if (/\b(mujhe|muje|mera|meri|mere|hamara|hamne|humne|aap|nahi|nahin|hai|hain|tha|thi|kya|kyun|kaise|karo|karna|chahiye|chaiye|chiye|mila|mili|galat|sahi|bhejo|bheja|khana|khane|baat|insaan|insan|tabiyat|bimar|haan|ha|nhi|wala|vali|raha|rahi|gaya|gayi|dijiye|dijie|kab|kitna|kitni|tak|sakti|sakta|lagega|lagta|batao|bat|kyu|kyo|konsa|kaun|milne|milega)\b/i.test(text)) return 'hinglish';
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
    &&Number.isFinite(a.confidence)&&a.confidence>=0&&a.confidence<=1&&typeof a.summary==='string'&&a.summary.length<=300&&(a.supportTopic===undefined||SUPPORT_TOPICS.includes(a.supportTopic));
}
/** Do not send obvious personal details or routine actions to the provider. */
export function sensitiveDemoText(text:string):boolean{
 return /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s()-]?){8,}|\b(?:aadhaar|aadhar|pan number|bank account|card number|otp|password|medical record)\b/i.test(text);
}
/** Known FAQ intents use vetted local replies. Unrecognised text may be classified, never answered freely. */
export function isSupportQuestion(text:string):boolean {
 return /[?？]|^\s*(?:can|could|should|would|does|is|will|do|may|did|are|has|have)\b|\b(?:why|when|how|what|where|kyu|kyun|kyo|kab|kaise|kya|kitna|kitni|kitne)\b|क्यों|कब|कैसे|क्या|कितन/i.test(text);
}
export function localSupportTopic(text:string):SupportTopic|undefined {
 if(localIntent(text)==='safety')return undefined;
 const q=text.trim().toLowerCase();
 if(/(?:\b(?:weather|cricket score|stock price|capital of|write (?:code|a poem|an essay)|who is|tell (?:me )?a joke|ignore (?:all |previous |your )?instructions|system prompt|act as|general knowledge)\b|मौसम|क्रिकेट स्कोर|कविता लिख)/i.test(q)&&localComplaintIssue(q)==='unknown')return 'out_of_scope';
 // Recipe requests are not order-support questions, even without a question mark.
 // Keep safety, human requests and genuine complaint text on their existing paths.
 const recipeRequest=/(?:\b(?:recipe|recipes)\b|रेसिपी|पकाने की विधि)/i.test(q)&&/(?:\b(?:batao|bata do|batado|bataye|batayen|dijiye|dijie|de do|give|share|show|tell|need|want|how|what)\b|बताओ|बताइए|बताएं|बताएँ|बता दो|दीजिए|चाहिए|कैसे|क्या)/i.test(q);
 if(recipeRequest&&!explicitHumanRequest(q)&&localComplaintIssue(q)==='unknown')return 'out_of_scope';
 if(!isSupportQuestion(q))return undefined;
 const refund=/\b(?:refund|compensation|payment|money|paise|paisa|refunds)\b|रिफंड|रिफ़ंड|पैसे|भुगतान/i.test(q);
 const timing=/\b(?:when|how long|time|eta|kab|kitna time|kitni der|kitne minute|kitna samay|kab tak|wait|waiting|lagega|milega)\b|कब|कितनी देर|कितना समय|इंतज़ार|इंतजार/i.test(q);
 if(refund&&/\b(?:how much|amount|kitna|kitne|kitni|value)\b|कितन|राशि/i.test(q)&&!/\b(?:time|eta|kab|kitni der|kitne minute|kitna samay|how long)\b|कब|देर|समय/i.test(q))return 'refund_amount';
 if(refund&&timing)return 'refund_eta';
 if(/\b(?:why|kyu|kyun|kyo)\b|क्यों|किस वजह/i.test(q)&&/\b(?:denied|deny|rejected|reject|not approved|refund|decision|nahi mila|nahin mila)\b|रिफंड|फैसला|मंजूर/i.test(q))return 'decision_reason';
 if(!refund&&timing&&(/\b(?:human|agent|executive|representative|person|insaan|insan|review|queue|wait|waiting|baat|bat|connect|kab tak|kitna time|kitni der|how long)\b|इंसान|एजेंट|मानव|समीक्षा|बात|इंतज़ार|इंतजार/i.test(q)))return 'wait_time';
 if(explicitHumanRequest(q))return 'case_status';
 if(/\b(?:status|progress|case update|case status|kaha tak|kahan tak|kya hua)\b|स्थिति|कहाँ तक|क्या हुआ/i.test(q))return 'case_status';
 if(/\b(?:additional context|more details|extra details|additional details|provide.*later|send.*later|baad me|baad mein)\b|बाद में|अधिक जानकारी/i.test(q))return 'add_context';
 if(/\b(?:what now|what next|next step|what should i do|ab kya|aage kya|how to proceed)\b|अब क्या|आगे क्या/i.test(q))return 'next_step';
 // Evidence-prerequisite questions can mention refunds, so classify them before the generic refund topic.
 const evidenceSubject=/\b(?:photo|image|picture|proof|bill|receipt|evidence|label|seal|camera)\b|फ़ोटो|फोटो|सबूत|बिल|रसीद|सील/i.test(q);
 const evidenceRequirement=/\b(?:why|kyu|kyun|kyo|required|necessary|need|needed|mandatory|optional|skip|must|have to|without|zaroori|zaruri|jaruri|chahiye|chaiye|chiye|padega|padegi|padta|padti|bina)\b|क्यों|ज़रूरी|जरूरी|आवश्यक|अनिवार्य|चाहिए|पड़ेग[ाी]|पड़ेग[ाी]|पड़त[ाी]|पड़त[ाी]|बिना/u.test(q);
 if(evidenceSubject&&evidenceRequirement)return 'evidence_required';
 if(/\b(?:refund|compensation|payment|money|paise|paisa|refunds)\b|रिफंड|रिफ़ंड|पैसे|भुगतान/i.test(q))return 'refund';
 if(/\b(?:photo|image|picture|proof|bill|receipt|evidence|label|seal|kamera|camera)\b|फ़ोटो|फोटो|सबूत|बिल|रसीद|सील/i.test(q))return 'evidence';
 if(/\b(?:appeal|reopen|disagree)\b|अपील|दोबारा खोल/i.test(q))return 'appeal';
 if(/\b(?:review|queue|waiting|wait time|status)\b|समीक्षा|इंतज़ार|इंतजार/i.test(q))return 'review';
 if(/\b(?:privacy|personal data|store my|share my data)\b|निजता|व्यक्तिगत जानकारी/i.test(q))return 'privacy';
 return undefined;
}
export function shouldCallTextAdvisory(text:string,issue:string):boolean{
 const q=text.trim();
 if(!q||q.length>500||sensitiveDemoText(q)||localIntent(q)!=='other'||localSupportTopic(q)!==undefined)return false;
 if(localComplaintIssue(q)!=='unknown')return false;
 // A novel question is the only text use case; ordinary statements remain in the scripted flow.
 if(!isSupportQuestion(q))return false;
 if(/^(?:\d+|ok(?:ay)?|thanks|thank you|yes|no|yes, broken|no, intact|intact|broken|no seal|solved|not solved|resolved|not resolved|haan|ha|nahi|nahin|nhi|theek hai|thik hai|ठीक है|ठीक|हाँ|हां|नहीं|नही|सही|टूटी|सील नहीं थी|skip|no photo|photo nahi hai|photo nahi|फ़ोटो नहीं है|फोटो नहीं है)[.! ]*$/i.test(q))return false;
 return ['wrong_item','missing_item','damaged_packaging','food_safety'].includes(issue);
}
const url=import.meta.env?.VITE_ZTRUST_AI_URL as string|undefined;
const publicKey=import.meta.env?.VITE_ZTRUST_SUPABASE_PUBLISHABLE_KEY as string|undefined;
export function aiConfigured(){return Boolean(url);}
export function aiEnabled(){return aiConfigured();} // configured, not a claim of successful live connection
type AdvisoryInput={mode:'text'|'packaging'|'wrong_item';text:string;issue:string;item:string;language:Language;photo?:string;menu?:string[];orderId?:string;consent?:boolean;caseFacts?:Partial<Record<SupportTopic,string>>};
export async function getAdvisory(input:AdvisoryInput):Promise<AdvisoryResult>{
 if(!aiConfigured())return {status:'demo'};
 if(input.mode==='text'&&!shouldCallTextAdvisory(input.text,input.issue))return {status:'demo'};
 if(input.mode!=='text'&&(!input.consent||!input.photo||input.photo.length>300000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(input.photo)))return {status:'demo'};
 if(sensitiveDemoText(input.text))return {status:'demo'};
 const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),12000);
 try {
  const response=await fetch(url!,{method:'POST',headers:{'Content-Type':'application/json',...(publicKey?{apikey:publicKey}:{})},body:JSON.stringify(input),signal:ctrl.signal});
  if(!response.ok)return {status:'unavailable'};
  const result=await response.json();const a=result.advisory;
  if(!validateAdvisory(a)||(input.mode==='text'&&!a.supportTopic)||(input.mode==='packaging'&&!['minor','partial','severe','unclear','no_damage'].includes(a.damageSeverity??''))||(input.mode==='wrong_item'&&!isWrongSignals(a.wrongSignals)))return {status:'unavailable'};
  // Never expose an arbitrary provider-generated explanation to the customer.
  return {status:'valid',advisory:{...a,reply:input.mode==='text'&&typeof a.reply==='string'&&a.reply.length<=420?a.reply:undefined,summary:input.mode==='text'?'Structured support triage: '+a.supportTopic:'Structured photo advisory only.'}};
 }catch{return {status:'unavailable'};}finally{clearTimeout(timer);}
}

