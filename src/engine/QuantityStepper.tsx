/** Accessible, bounded numeric stepper; no generic browser select. */
export function QuantityStepper({label,value,max,onChange,t=(s:string)=>s,disabled=false}:{label:string;value:number;max:number;onChange:(n:number)=>void;t?:(s:string)=>string;disabled?:boolean}){
 const n=Math.max(1,Math.min(max,value));
 return <div className="quantity-row"><div className="quantity-copy"><strong>{label}</strong><small>{t('Of ordered quantity')}: {max}</small></div>
  <div className="quantity-stepper" role="group" aria-label={label}>
   <button type="button" aria-label={t('Decrease quantity')} disabled={disabled||n<=1} onClick={()=>onChange(n-1)}>−</button>
   <output aria-live="polite" aria-label={label}>{n}</output>
   <button type="button" aria-label={t('Increase quantity')} disabled={disabled||n>=max} onClick={()=>onChange(n+1)}>+</button>
  </div>
 </div>;
}
