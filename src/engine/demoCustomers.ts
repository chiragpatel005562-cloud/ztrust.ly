/** Synthetic personas for reproducible workflow evaluation only.
 * No real customer names, transactions, behavioural data or Zomato trust scores.
 * Scores come from the existing trustScore heuristic rather than injected overrides.
 */
export const DEMO_CUSTOMERS = [
 {id:'aarav',name:'Aarav',label:'Loyal customer',tenureOrders:80,recentOrders:20,recentRefunds:0,concentratedClaims:false,coldStart:false,monthlyCount:0,monthlyPaise:0},
 {id:'priya',name:'Priya',label:'Regular customer',tenureOrders:60,recentOrders:20,recentRefunds:1,concentratedClaims:false,coldStart:false,monthlyCount:0,monthlyPaise:0},
 {id:'rahul',name:'Rahul',label:'Mixed claim history',tenureOrders:30,recentOrders:16,recentRefunds:2,concentratedClaims:false,coldStart:false,monthlyCount:0,monthlyPaise:0},
 {id:'neha',name:'Neha',label:'Higher review risk',tenureOrders:22,recentOrders:20,recentRefunds:10,concentratedClaims:true,coldStart:false,monthlyCount:0,monthlyPaise:0},
 {id:'rohan',name:'Rohan',label:'Refund cap reached',tenureOrders:150,recentOrders:80,recentRefunds:3,concentratedClaims:false,coldStart:false,monthlyCount:3,monthlyPaise:30000},
 {id:'ananya',name:'Ananya',label:'New customer',tenureOrders:0,recentOrders:0,recentRefunds:0,concentratedClaims:false,coldStart:true,monthlyCount:0,monthlyPaise:0},
] as const;
export type DemoCustomer = typeof DEMO_CUSTOMERS[number];
export type DemoCustomerId = DemoCustomer['id'];
export const DEFAULT_DEMO_CUSTOMER:DemoCustomerId = 'aarav';
export const demoCustomer = (id:unknown):DemoCustomer|undefined => DEMO_CUSTOMERS.find(p=>p.id===id);
// The 12 original scenario templates retain their evidence, prices and quantities.
const BASE_IDS = new Set([270,271,272,273,275,276,277,278,280,281,282,283]);
/** Stable distinct six-digit IDs. Example: ZP-841271 is Aarav's copy of ZP-839271. */
export function personaOrderId(original:string,persona?:DemoCustomerId):string {
 const index=DEMO_CUSTOMERS.findIndex(p=>p.id===persona),match=/^ZP-839(\d{3})$/.exec(original);
 return index>=0&&match&&BASE_IDS.has(Number(match[1]))?'ZP-'+(841+index)+match[1]:original;
}
export function parsePersonaOrderId(orderId:string):{persona?:DemoCustomer;original:string}{
 const m=/^ZP-(84[1-6])(\d{3})$/.exec(orderId);
 if(!m||!BASE_IDS.has(Number(m[2])))return {original:orderId};
 return {persona:DEMO_CUSTOMERS[Number(m[1])-841],original:'ZP-839'+m[2]};
}
export const originalOrderId=(id:string)=>parsePersonaOrderId(id).original;
export const personaAccount=(id:DemoCustomerId)=>'demo-persona-'+id;
