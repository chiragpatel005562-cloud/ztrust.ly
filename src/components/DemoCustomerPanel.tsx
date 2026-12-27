import {useEffect,useId,useRef,useState} from 'react';
import {DEMO_CUSTOMERS,DEFAULT_DEMO_CUSTOMER,demoCustomer,personaAccount,personaOrderId,type DemoCustomerId} from '../engine/demoCustomers';
import {missingFixture,trustScore,MI_POLICY,monthKey,type RefundEntry} from '../engine/missingItem';

export type DemoCaseHistoryRow={id:string;personaId?:DemoCustomerId;item:string;issue:string;status:string;reason:string};
type HistoryProps={selected:DemoCustomerId;t:(s:string)=>string;ledger:RefundEntry[];cases:DemoCaseHistoryRow[];onResume:(id:string)=>void};
const scoreFor=(id:DemoCustomerId)=>trustScore(missingFixture(personaOrderId('ZP-839271',id)));

function PersonIcon(){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20v-1.3a7.5 7.5 0 0 1 15 0V20"/></svg>;}
function Chevron({up=false}:{up?:boolean}){return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={up?'m6 15 6-6 6 6':'m6 9 6 6 6-6'}/></svg>;}

export function ProfileHistory({selected,t,ledger,cases,onResume}:HistoryProps){
 const p=demoCustomer(selected)!;
 const paid=ledger.filter(r=>r.account===personaAccount(p.id)),monthly=paid.filter(r=>r.automatic&&r.month===monthKey());
 const used=p.monthlyPaise+monthly.reduce((n,r)=>n+r.paise,0),count=p.monthlyCount+monthly.length;
 const score=scoreFor(p.id),band=score>=MI_POLICY.highTrust?'High trust':score>=MI_POLICY.mediumTrust?'Medium trust':'Low trust';
 const history=cases.filter(c=>c.personaId===p.id);
 return <section className="profile-history" aria-label={t('Customer history')}>
  <div className="profile-trust">
   <div className="profile-trust-top"><div><span>{t('Trust score')}</span><strong>{score}<small>/100</small></strong></div><span className="profile-band">{t(band)}</span></div>
   <div className="profile-trust-track" role="meter" aria-label={t('Trust score')} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}><span style={{width:score+'%'}}/></div>
   <p>{t('A review signal, not proof of fraud. Safety access is unaffected.')}</p>
  </div>
  <div className="profile-metrics">
   <div><strong>{p.tenureOrders}</strong><span>{t('Lifetime orders')}</span></div>
   <div><strong>{p.recentOrders}</strong><span>{t('Recent orders')}</span></div>
   <div><strong>{p.recentRefunds}</strong><span>{t('Recent refunds')}</span></div>
  </div>
  <section className="profile-refund">
   <h3>{t('This month · automatic refunds')}</h3>
   <div className="profile-refund-value"><strong>{count}/{MI_POLICY.monthlyCount}</strong><strong>₹{used/100}/₹{MI_POLICY.monthlyPaise/100}</strong></div>
   {(count>=MI_POLICY.monthlyCount||used>=MI_POLICY.monthlyPaise)&&<p className="profile-cap">{t('Missing-item auto-refund limit reached')}</p>}
   {p.id==='rohan'&&<p>{t('Paneer Tikka already refunded; two other refunds complete the monthly allowance.')}</p>}
  </section>
  {p.coldStart&&<p className="profile-note">{t('Cold-start default score; no negative history assumed.')}</p>}
  {p.concentratedClaims&&<p className="profile-note">{t('Concentrated claim history. This is a risk signal, not proof of fraud.')}</p>}
  <section className="profile-records">
   <h3>{t('Refund and support history')}</h3>
   {paid.map((r,i)=><div key={r.orderId+'-'+i} className="profile-transaction"><span>{r.orderId} · {t(r.automatic?'Automatic refund':'Reviewer refund')}</span><strong>₹{r.paise/100}</strong></div>)}
   {history.map(c=><div className="profile-case" key={c.id}><div><strong>{t(c.item)} · {t(c.status)}</strong><small>{t(c.issue)} · {c.reason}</small></div><button type="button" onClick={()=>onResume(c.id)}>{t('Open case')}</button></div>)}
   {!paid.length&&!history.length&&<p>{t('No new cases or refunds in this session.')}</p>}
  </section>
  <small className="profile-note">{t('Simulated account history; available orders are staged scenarios.')}</small>
 </section>;
}

export function DemoCustomerPanel({selected,onSelect,t,ledger,cases,onResume}:{selected?:DemoCustomerId;onSelect:(id:DemoCustomerId)=>void;t:(s:string)=>string;ledger:RefundEntry[];cases:DemoCaseHistoryRow[];onResume:(id:string)=>void}){
 const current=demoCustomer(selected)??demoCustomer(DEFAULT_DEMO_CUSTOMER)!;
 const [open,setOpen]=useState(false);
 const [candidate,setCandidate]=useState<DemoCustomerId>(current.id);
 const [switching,setSwitching]=useState(false);
 const profile=demoCustomer(candidate)!;
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const titleId=useId(),pickerId=useId();
 useEffect(()=>{if(open&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[open]);
 const dismiss=()=>{if(dialog.current?.open)dialog.current.close();setOpen(false);setSwitching(false);trigger.current?.focus();};
 const begin=()=>{setCandidate(current.id);setSwitching(false);setOpen(true);};
 const confirm=()=>{dismiss();if(candidate!==current.id)onSelect(candidate);};
 return <>
  <button ref={trigger} type="button" className="profile-trigger" aria-haspopup="dialog" aria-expanded={open} aria-label={t('View or switch profile')+': '+current.name} onClick={begin}>
   <span className="profile-avatar"><PersonIcon/></span><strong>{current.name}</strong><Chevron/>
  </button>
  {open&&<dialog ref={dialog} className="profile-dialog" aria-labelledby={titleId}
   onCancel={e=>{e.preventDefault();dismiss();}} onClose={dismiss} onClick={e=>{if(e.target===e.currentTarget)dismiss();}}>
   <div className="profile-dialog-layout">
    <header className="profile-dialog-header">
     <div><h2 id={titleId}>{t('Customer profile')}</h2><p>{t('View history or switch profile.')}</p></div>
     <button className="profile-close" type="button" aria-label={t('Close profile')} autoFocus onClick={dismiss}>×</button>
    </header>
    <div className="profile-dialog-body">
     <div className="profile-identity">
      <span className="profile-avatar profile-avatar-large"><PersonIcon/></span>
      <div><strong>{profile.name}</strong><span>{t(profile.label)}</span></div>
      <button type="button" className="profile-switch" aria-expanded={switching} aria-controls={pickerId} onClick={()=>setSwitching(!switching)}>{t('Switch profile')}<Chevron up={switching}/></button>
     </div>
     {switching&&<div id={pickerId} className="profile-picker" role="group" aria-label={t('Choose profile')}>
      {DEMO_CUSTOMERS.map(c=><button key={c.id} type="button" className={'profile-option '+(candidate===c.id?'is-selected':'')} aria-pressed={candidate===c.id} onClick={()=>{setCandidate(c.id);setSwitching(false);}}><span className="profile-avatar"><PersonIcon/></span><span>{c.name}</span><small>{t(c.label)}</small>{candidate===c.id&&<span className="profile-selected-mark" aria-hidden="true">✓</span>}</button>)}
     </div>}
     <ProfileHistory selected={candidate} t={t} ledger={ledger} cases={cases} onResume={id=>{dismiss();onResume(id);}}/>
    </div>
    <footer className="profile-dialog-footer">
     <button type="button" className="button button-primary" onClick={confirm}>{t('Got it')}</button>
     <small>{t('Independent concept. Not affiliated with Zomato. Simulated data.')}</small>
    </footer>
   </div>
  </dialog>}
 </>;
}
