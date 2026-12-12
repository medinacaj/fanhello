import assert from 'node:assert/strict';
import {test} from 'node:test';

test('PayPal membership sandbox rejects trial plans, untrusted redirects and cross-account status',async()=>{
 const {createSandboxPaypal}=await import('../apps/api/src/paypal-membership.ts');
 const base={PAYPAL_MEMBERSHIP_MODE:'sandbox',NODE_ENV:'test',PAYPAL_CLIENT_ID:'fixture',PAYPAL_CLIENT_SECRET:'fixture',PAYPAL_PLAN_ID:'P-MONTHLY123'};
 const context={origin:'http://127.0.0.1:3300'};
 assert.equal(createSandboxPaypal({...base,NODE_ENV:'production'},context),undefined);
 assert.equal(createSandboxPaypal({...base,CREATORHUB_PUBLIC_PREVIEW:'true'},context),undefined);
 const fixture={plan:{status:'ACTIVE',payment_preferences:{setup_fee:{value:'0.00'}},billing_cycles:[
  {tenure_type:'REGULAR',total_cycles:0,frequency:{interval_unit:'MONTH',interval_count:1},pricing_scheme:{fixed_price:{value:'20',currency_code:'USD'}}}
 ]},approval:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=fixture',custom:'own-request'};
 const calls=[];
 const fetcher=async(url,options={})=>{
  calls.push({url,options});
  const path=new URL(url).pathname;
  if(path==='/v1/oauth2/token')return Response.json({access_token:'fixture',expires_in:300});
  if(path.startsWith('/v1/billing/plans/'))return Response.json(fixture.plan);
  if(path==='/v1/billing/subscriptions')return Response.json({id:'I-SUBTEST123',links:[{rel:'approve',href:fixture.approval}]});
  return Response.json({id:'I-SUBTEST123',plan_id:base.PAYPAL_PLAN_ID,custom_id:fixture.custom,status:'ACTIVE'});
 };
 const adapter=createSandboxPaypal(base,context,fetcher);
 assert.deepEqual(await adapter.plan(),{currency:'USD',amount:'20.00'});
 assert.equal((await adapter.start('own-request')).id,'I-SUBTEST123');
 const create=calls.find(x=>x.options.headers?.['PayPal-Request-Id']);
 assert.equal(create.options.headers['PayPal-Request-Id'],'own-request');
 assert.equal(JSON.parse(create.options.body).custom_id,'own-request');
 const amount=fixture.plan.billing_cycles[0].pricing_scheme.fixed_price;
 amount.value='21.00';
 const createsBefore=calls.filter(x=>new URL(x.url).pathname==='/v1/billing/subscriptions').length;
 await assert.rejects(adapter.start('own-request'),/precio|price/i);
 assert.equal(calls.filter(x=>new URL(x.url).pathname==='/v1/billing/subscriptions').length,createsBefore);
 amount.value='20.00';
 amount.currency_code='EUR';
 await assert.rejects(adapter.plan(),/precio|price/i);
 amount.currency_code='USD';

 assert.equal(await adapter.status('I-SUBTEST123','own-request'),'ACTIVE');
 await assert.rejects(adapter.status('I-SUBTEST123','other-account'));
 fixture.approval='https://evil.example/paypal';
 await assert.rejects(adapter.start('own-request'));
 fixture.plan.billing_cycles.push({tenure_type:'TRIAL'});
 await assert.rejects(adapter.plan());
});

test('membership checkout requires a session, preserves ownership and blocks cross-origin requests',async t=>{
 const {createApp}=await import('../apps/api/src/app.ts');
 const origin='https://fixture.example.test';
 let called=0;
 const who=async token=>token==='ours'?{id:'authenticated-owner'}:null;
 const membership={
  async plan(){return {currency:'USD',amount:'9.00'};},
  async state(id){assert.equal(id,'authenticated-owner');return {state:'NOT_STARTED'};},
  async checkout(id){assert.equal(id,'authenticated-owner');called++;return {url:'https://www.sandbox.paypal.com/fixture'};}
 };
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[]},false,{account:{who},membership,origin,termsVersion:'fixture'});
 t.after(()=>app.close());
 const checkout='/api/auth/membership/checkout';
 const cookie='__Host-creatorhub=ours';
 assert.equal((await app.inject({method:'POST',url:checkout,headers:{origin}})).statusCode,401);
 assert.equal((await app.inject({method:'POST',url:checkout,headers:{origin:'https://another.example.test',cookie}})).statusCode,403);
 assert.equal(called,0);
 assert.equal((await app.inject({url:'/api/auth/membership',headers:{cookie}})).json().plan.amount,'9.00');
 const response=await app.inject({method:'POST',url:checkout,headers:{origin,cookie},payload:{userId:'not-the-owner',plan:'other'}});
 assert.equal(response.statusCode,200);
 assert.equal(called,1);
 assert.equal(response.headers['cache-control'],'no-store');
});
