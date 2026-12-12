import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {connectDatabase} from '../apps/api/src/database.ts';
import {connectPaypalMembership} from '../apps/api/src/paypal-membership.ts';

const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test'))throw new Error('Use a disposable *_test database');
test('PayPal checkout is persisted, has one local attempt per user, and reads only that user subscription',async t=>{
 const db=connectDatabase(url),user=randomUUID(),another=randomUUID();
 const approvals=new Map(),keys=[];
 const vendor={
  async plan(){return {amount:'8.00',currency:'USD'};},
  async start(reference){
   keys.push(reference);
   const result={id:'I-TEST'+reference.replaceAll('-','').slice(0,24).toUpperCase(),
     url:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token='+reference};
   approvals.set(result.id,{reference,state:'APPROVAL_PENDING'});
   return result;
  },
  async status(id,reference){
   assert.equal(approvals.get(id).reference,reference);
   return approvals.get(id).state;
  }
 };
 const membership=connectPaypalMembership(db.sql,vendor);
 await db.sql`INSERT INTO users(id,email,password_hash) VALUES (${user},${user+'@example.test'},'fixture'),(${another},${another+'@example.test'},'fixture')`;
 t.after(async()=>{try{await db.sql`DELETE FROM users WHERE id IN (${user},${another})`;}finally{await db.close();}});
 assert.deepEqual(await membership.state(user),{state:'NOT_STARTED'});
 const first=await membership.checkout(user);
 assert.deepEqual(await membership.checkout(user),first);
 assert.equal(keys.length,1);
 const second=await membership.checkout(another);
 assert.notEqual(second.url,first.url);
 const [owned]=await db.sql`SELECT provider_id FROM paypal_membership_attempts WHERE user_id=${user}`;
 approvals.get(owned.provider_id).state='ACTIVE';
 assert.deepEqual(await membership.state(user),{state:'ACTIVE'});
 assert.deepEqual(await membership.state(another),{state:'APPROVAL_PENDING'});
 assert.deepEqual(await membership.checkout(user),{state:'ACTIVE'});
});
