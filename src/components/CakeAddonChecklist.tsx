import {useState} from 'react';
import {cakeAddonRows,selectedCakeAddons,type CakeAddonId} from '../engine/cakeIssue';
import type {Seal} from '../engine/missingItem';
export function CakeAddonChecklist({orderId,t,selected=[],review=false,onSubmit}:{orderId:string;t:(s:string)=>string;selected?:CakeAddonId[];review?:boolean;onSubmit:(ids:CakeAddonId[],seal?:Seal)=>void}){
 const [ids,setIds]=useState<CakeAddonId[]>(selected),[seal,setSeal]=useState<Seal|' '>(' ');
 const result=selectedCakeAddons(orderId,ids);
 return <section className="chat-attachment">
  <strong>{t('Choose the missing paid add-ons')}</strong>
  <p className="chat-hint">{t('Only add-ons listed in this simulated paid order can be selected. No photo or bill is needed.')}</p>
  {cakeAddonRows(orderId).map(a=><label key={a.id} className={'choice-card '+(ids.includes(a.id)?'choice-selected':'')} style={{display:'flex',alignItems:'center',gap:10,justifyContent:'space-between'}}>
   <span><input type="checkbox" checked={ids.includes(a.id)} onChange={e=>setIds(old=>e.target.checked?[...old,a.id]:old.filter(id=>id!==a.id))}/> {t(a.label)}</span><strong>₹{a.paise/100}</strong>
  </label>)}
  <p><strong>{t('Selected add-on value')}: ₹{(result?.paise??0)/100}</strong></p>
  {review&&<label className="form-field">{t('Seal status')} <select className="field-select" value={seal} onChange={e=>setSeal(e.target.value as Seal)}><option value=" ">{t('Select seal status')}</option><option value="intact">{t('No, intact')}</option><option value="broken">{t('Yes, broken')}</option><option value="no_seal">{t('No seal')}</option></select></label>}
  <button type="button" className="button button-primary" disabled={!result||(review&&seal===' ')} onClick={()=>{if(result)onSubmit(result.ids,seal===' '?undefined:seal);}}>{t(review?'Send details':'Confirm missing add-ons')}</button>
 </section>;
}