import {useState} from 'react';
import {cakeAddonRows,selectedCakeAddons,type CakeAddonId} from '../engine/cakeIssue';
import type {Seal} from '../engine/missingItem';
/** A consistent, explicit choice control for every customer seal question. */
export function SealOptions({value,onChange,t,disabled=false}:{value:Seal|'';onChange:(v:Seal)=>void;t:(s:string)=>string;disabled?:boolean}){
 return <div className="seal-options" role="group" aria-label={t('Seal status')}>
  {(['intact','broken','no_seal'] as const).map(v=><button type="button" key={v} disabled={disabled} className={'choice-card '+(value===v?'choice-selected':'')} aria-pressed={value===v} onClick={()=>onChange(v)}>
   <span>{t(v==='intact'?'No, intact':v==='broken'?'Yes, broken':'No seal')}</span><span className={'radio '+(value===v?'radio-selected':'')} aria-hidden="true"/>
  </button>)}
 </div>;
}
export function CakeAddonChecklist({orderId,t,selected=[],review=false,onSubmit}:{orderId:string;t:(s:string)=>string;selected?:CakeAddonId[];review?:boolean;onSubmit:(ids:CakeAddonId[],seal?:Seal)=>void}){
 const [ids,setIds]=useState<CakeAddonId[]>(selected),[seal,setSeal]=useState<Seal|''>('');
 const result=selectedCakeAddons(orderId,ids);
 return <section className="chat-attachment">
  <strong>{t('Choose the missing paid add-ons')}</strong>
  <p className="chat-hint">{t('Only add-ons listed in this simulated paid order can be selected. No photo or bill is needed.')}</p>
  {cakeAddonRows(orderId).map(a=><label key={a.id} className={'choice-card '+(ids.includes(a.id)?'choice-selected':'')} style={{display:'flex',alignItems:'center',gap:10,justifyContent:'space-between'}}>
   <span><input type="checkbox" checked={ids.includes(a.id)} onChange={e=>setIds(old=>e.target.checked?[...old,a.id]:old.filter(id=>id!==a.id))}/> {t(a.label)}</span><strong>₹{a.paise/100}</strong>
  </label>)}
  <p><strong>{t('Selected add-on value')}: ₹{(result?.paise??0)/100}</strong></p>
  {review&&<><strong>{t('Seal status')}</strong><SealOptions value={seal} onChange={setSeal} t={t}/></>}
  <button type="button" className="button button-primary" disabled={!result||(review&&!seal)} onClick={()=>{if(result)onSubmit(result.ids,seal||undefined);}}>{t(review?'Send details':'Confirm missing add-ons')}</button>
 </section>;
}
