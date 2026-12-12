import type {Sql} from 'postgres';

const api='https://api-m.sandbox.paypal.com';
const paypalId=/^I-[A-Z0-9]{6,35}$/;
const states=['APPROVAL_PENDING','APPROVED','ACTIVE','SUSPENDED','CANCELLED','EXPIRED'] as const;
type PayPalState=(typeof states)[number];
type Amount={currency:string;amount:string};
type ProviderRequest=typeof fetch;
type PlanResponse={status?:string;payment_preferences?:{setup_fee?:{value?:string}};billing_cycles?:Array<{
 tenure_type?:string;total_cycles?:number;frequency?:{interval_unit?:string;interval_count?:number};
 pricing_scheme?:{fixed_price?:{value?:string;currency_code?:string}}
}>};
function positivePrice(value:string|undefined){
 if(!value||!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)||!/[1-9]/.test(value))return undefined;
 const [whole,fraction='']=value.split('.');
 return BigInt(whole).toString()+'.'+fraction.padEnd(2,'0');
}
function approvalLink(raw:string){
 const link=new URL(raw);
 if(link.protocol!=='https:'||!['sandbox.paypal.com','www.sandbox.paypal.com'].includes(link.hostname)||link.username||link.password||link.port)throw new Error('Invalid PayPal sandbox approval URL');
 return link.href;
}
export function createSandboxPaypal(env:NodeJS.ProcessEnv,{origin}:{origin:string},request:ProviderRequest=fetch){
 if(env.PAYPAL_MEMBERSHIP_MODE!=='sandbox'||!['development','test'].includes(env.NODE_ENV??'')||env.CREATORHUB_PUBLIC_PREVIEW==='true')return;
 const {PAYPAL_CLIENT_ID:client,PAYPAL_CLIENT_SECRET:secret,PAYPAL_PLAN_ID:planId}=env;
 if(!client||!secret||!planId||!/^P-[A-Z0-9]{6,35}$/.test(planId))throw new Error('PayPal sandbox configuration is incomplete');
 const expectedCurrency=env.PAYPAL_EXPECTED_CURRENCY??'USD';
 const amount=positivePrice(env.PAYPAL_EXPECTED_AMOUNT??'20.00');
 if(!/^[A-Z]{3}$/.test(expectedCurrency)||!amount)throw new Error('Invalid expected PayPal price');
 const expectedAmount:string=amount;
 let cached:{token:string;expires:number}|undefined;
 async function token(){
  if(cached&&cached.expires>Date.now())return cached.token;
  const r=await request(api+'/v1/oauth2/token',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
   headers:{Authorization:'Basic '+Buffer.from(client+':'+secret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},
   body:'grant_type=client_credentials'
  });
  if(!r.ok)throw new Error('PayPal sandbox authentication failed');
  const v=await r.json() as {access_token?:string;expires_in?:number};
  if(!v.access_token||!Number.isFinite(v.expires_in)||v.expires_in!<=0)throw new Error('Invalid PayPal OAuth response');
  cached={token:v.access_token,expires:Date.now()+Math.max(0,Math.min(v.expires_in!-30,300))*1000};
  return cached.token;
 }
 async function call<T>(path:string,body?:object,key?:string):Promise<T>{
  const r=await request(api+path,{
   method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(10000),
   headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json',Accept:'application/json',
    ...(key?{'PayPal-Request-Id':key}:{})},
   body:body?JSON.stringify(body):undefined,
  });
  if(!r.ok)throw new Error('PayPal sandbox request failed');
  return await r.json() as T;
 }
 async function plan():Promise<Amount>{
  const data=await call<PlanResponse>('/v1/billing/plans/'+planId);
  const [cycle]=data.billing_cycles??[];
  const money=cycle?.pricing_scheme?.fixed_price;
  const fee=data.payment_preferences?.setup_fee?.value??'0';
  if(data.status!=='ACTIVE'||data.billing_cycles?.length!==1||cycle?.tenure_type!=='REGULAR'||
     cycle.total_cycles!==0||cycle.frequency?.interval_unit!=='MONTH'||cycle.frequency.interval_count!==1||
     !/^0+(?:\.0+)?$/.test(fee)||!money)
   throw new Error('Expected an active monthly PayPal plan without trial or setup fee');
  if(money.currency_code!==expectedCurrency||positivePrice(money.value)!==expectedAmount)throw new Error('PayPal plan price does not match the configured amount and currency');
  return {currency:expectedCurrency,amount:expectedAmount};
 }
 return {
  plan,
  async start(reference:string){
   await plan();
   const back=new URL('/membresia',origin).href;
   const value=await call<{id?:string;links?:Array<{rel?:string;href?:string}>}>('/v1/billing/subscriptions',{
    plan_id:planId,custom_id:reference,application_context:{
     brand_name:'CreatorHub',shipping_preference:'NO_SHIPPING',user_action:'SUBSCRIBE_NOW',
     return_url:back,cancel_url:back
    }
   },reference);
   const href=value.links?.find(link=>link.rel==='approve')?.href;
   if(!value.id||!paypalId.test(value.id)||!href)throw new Error('Invalid PayPal approval response');
   return {id:value.id,url:approvalLink(href)};
  },
  async status(id:string,reference:string):Promise<PayPalState>{
   if(!paypalId.test(id))throw new Error('Invalid subscription ID');
   const data=await call<{id?:string;plan_id?:string;custom_id?:string;status?:PayPalState}>('/v1/billing/subscriptions/'+id);
   if(data.id!==id||data.plan_id!==planId||data.custom_id!==reference||!data.status||!states.includes(data.status))
    throw new Error('PayPal subscription does not match this account');
   return data.status;
  }
 };
}
type Provider=NonNullable<ReturnType<typeof createSandboxPaypal>>;
type Attempt={id:string;provider_id:string|null;approval_url:string|null;within_retry:boolean};
export function connectPaypalMembership(sql:Sql,paypal:Provider){
 return {
  plan:paypal.plan,
  async state(userId:string){
   const [row]=await sql<Attempt[]> `SELECT id::text,provider_id,approval_url
    FROM paypal_membership_attempts WHERE user_id=${userId}`;
   if(!row?.provider_id)return {state:'NOT_STARTED' as const};
   return {state:await paypal.status(row.provider_id,row.id)};
  },
  async checkout(userId:string){
   const [row]=await sql<Attempt[]> `INSERT INTO paypal_membership_attempts(user_id) VALUES (${userId})
    ON CONFLICT(user_id) DO UPDATE SET user_id=excluded.user_id
    RETURNING id::text,provider_id,approval_url,created_at>now()-interval '3 hours' AS within_retry`;
   if(row.provider_id&&row.approval_url){
    const state=await paypal.status(row.provider_id,row.id);
    if(state!=='APPROVAL_PENDING')return {state};
    await paypal.plan();
    return {url:approvalLink(row.approval_url)};
   }
   if(!row.within_retry)return {state:'REVIEW_REQUIRED'};
   const result=await paypal.start(row.id);
   const [saved]=await sql<Attempt[]> `UPDATE paypal_membership_attempts SET provider_id=${result.id},approval_url=${result.url}
    WHERE id=${row.id} AND (provider_id IS NULL OR provider_id=${result.id}) RETURNING id::text`;
   if(!saved)throw new Error('PayPal approval conflicts with an existing attempt');
   return {url:result.url};
  }
 };
}
