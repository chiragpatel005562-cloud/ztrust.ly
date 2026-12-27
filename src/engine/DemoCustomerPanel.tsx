import {DEMO_CUSTOMERS,demoCustomer,personaAccount,personaOrderId,type DemoCustomerId} from '../engine/demoCustomers';
import {missingFixture,trustScore,MI_POLICY,monthKey,type RefundEntry} from '../engine/missingItem';

export type DemoCaseHistoryRow={id:string;item:string;issue:string;status:string;reason:string};
const scoreFor=(id:DemoCustomerId)=>trustScore(missingFixture(personaOrderId('ZP-839271',id)));
export function DemoCustomerPanel({selected,onSelect,t,ledger,cases,onResume}:{selected?:DemoCustomerId;onSelect:(id:DemoCustomerId)=>void;t:(s:string)=>string;ledger:RefundEntry[];cases:DemoCaseHistoryRow[];onResume:(id:string)=>void}){
 const p=demoCustomer(selected);
 const paid=p?ledger.filter(r=>r.account===personaAccount(p.id)):[],monthly=paid.filter(r=>r.automatic&&r.month===monthKey());
 const used=(p?.monthlyPaise??0)+monthly.reduce((n,r)=>n+r.paise,0),count=(p?.monthlyCount??0)+monthly.length;
 const score=p?scoreFor(p.id):null;
 const band=score===null?'':score>=MI_POLICY.highTrust?'High trust':score>=MI_POLICY.mediumTrust?'Medium trust':'Low trust';
 return <section className="demo-personas">
  <div className="persona-heading"><div><h2>{t('Choose a demo customer')}</h2><p>{t('Six synthetic profiles · same order scenarios')}</p></div></div>
  <div className="persona-grid" role="group" aria-label={t('Choose a demo customer')}>
   {DEMO_CUSTOMERS.map(c=><button type="button" key={c.id} className={'persona-option '+(selected===c.id?'persona-selected':'')} aria-pressed={selected===c.id} onClick={()=>onSelect(c.id)}><span className="persona-avatar" aria-hidden="true">{c.name[0]}</span><span className="persona-name">{c.name}<small>{t(c.label)}</small></span><span className="persona-score">{scoreFor(c.id)}<small>/100</small></span></button>)}
  </div>
  {p&&<div className="persona-history">
   <div className="persona-history-heading"><div><h3>{p.name} · {t('Customer history')}</h3><span>{t(p.label)}</span></div><span className="persona-band">{t(band)}</span></div>
   <div className="trust-track" role="meter" aria-label={t('Demo trust score')} aria-valuenow={score??0} aria-valuemin={0} aria-valuemax={100}><span style={{width:(score??0)+'%'}}/></div>
   <small className="persona-disclaimer">{t('Pre-test account history; orders below are staged scenarios.')}</small>
   <div className="persona-metrics">
    <div><strong>{p.tenureOrders}</strong><span>{t('Lifetime orders')}</span></div>
    <div><strong>{p.recentOrders}</strong><span>{t('Recent orders')}</span></div>
    <div><strong>{p.recentRefunds}</strong><span>{t('Recent refunds')}</span></div>
   </div>
   <div className="persona-refund"><div><span>{t('This month · automatic refunds')}</span><strong>{count}/{MI_POLICY.monthlyCount} · ₹{used/100}/₹{MI_POLICY.monthlyPaise/100}</strong></div>{(count>=MI_POLICY.monthlyCount||used>=MI_POLICY.monthlyPaise)&&<span className="persona-cap">{t('Missing-item auto-refund limit reached')}</span>}</div>
   {p.coldStart&&<p className="persona-note">{t('Cold-start default score; no negative history assumed.')}</p>}
   {p.concentratedClaims&&<p className="persona-note">{t('Synthetic concentrated claim history. A risk signal, not proof of fraud.')}</p>}
   {p.id==='rohan'&&<p className="persona-note">{t('Seeded history: Paneer Tikka already refunded; other two small refunds complete the monthly allowance.')}</p>}
   <details className="persona-details"><summary>{t('Refund and support history')}</summary>
    <div className="persona-history-list">
      {paid.map(r=><div key={r.orderId} className="persona-transaction"><span>{r.orderId} · {t(r.automatic?'Automatic refund':'Reviewer refund')}</span><strong>₹{r.paise/100}</strong></div>)}
      {cases.map(c=><div className="persona-case" key={c.id}><div><strong>{t(c.item)} · {t(c.status)}</strong><small>{t(c.issue)} · {c.reason}</small></div><button type="button" onClick={()=>onResume(c.id)}>{t('Open case')}</button></div>)}
      {!paid.length&&!cases.length&&<p>{t('No new cases or refunds in this demo session.')}</p>}
    </div>
   </details>
   <small className="persona-disclaimer">{t('Synthetic testing only. Trust informs review; it does not determine guilt or block urgent safety care.')}</small>
  </div>}
 </section>;
}
