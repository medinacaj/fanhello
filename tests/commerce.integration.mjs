import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {connectCommerce} from '../apps/api/src/commerce.ts';
import {createPaymentProvider} from '../packages/payments/src/sandbox.ts';
const require=createRequire(new URL('../apps/api/package.json',import.meta.url));
const postgres=require('postgres');
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url||!new URL(url).pathname.endsWith('_test')) throw new Error('Use a disposable database with name ending in _test');
test('server prices paid posts, a repeated purchase yields one balanced sale, and only buyer unlocks body',async t=>{
 const sql=postgres(url);t.after(()=>sql.end());
 const store=connectCommerce(sql,createPaymentProvider('test','sandbox'),1250);
 const artist=randomUUID(),buyer=randomUUID(),outsider=randomUUID();
 await sql`INSERT INTO users(id,email,password_hash,email_verified_at) VALUES
 (${artist},${artist+'@example.test'},'fixture',now()),(${buyer},${buyer+'@example.test'},'fixture',now()),
 (${outsider},${outsider+'@example.test'},'fixture',now())`;
 const [c]=await sql`INSERT INTO creator_profiles(user_id,handle,display_name,status)
  VALUES (${artist},${'paid_'+artist.replaceAll('-','').slice(0,18)},'Demo','ACTIVE') RETURNING id`;
 const [post]=await sql`INSERT INTO posts(creator_id,title,body,audience,status,published_at)
  VALUES (${c.id},'Paid title','DO NOT reveal before purchase','PAID','PUBLISHED',now()) RETURNING id`;
 await sql`INSERT INTO post_prices(post_id,currency,amount_minor) VALUES (${post.id},'CLP',999)`;
 assert.equal((await store.preview(post.id))?.amount,'999');
 assert.equal(await store.unlocked(buyer,post.id),null);
 assert.equal(await store.buy(artist,post.id),null);
 const receipts=await Promise.all([store.buy(buyer,post.id),store.buy(buyer,post.id),store.buy(buyer,post.id)]);
 assert.ok(receipts.every(r=>r&&r.id===receipts[0].id&&r.amount==='999'&&r.provider==='SANDBOX'));
 assert.equal((await store.unlocked(buyer,post.id))?.body,'DO NOT reveal before purchase');
 assert.equal(await store.unlocked(outsider,post.id),null);
 const rows=await sql`SELECT l.account,l.amount_minor::text AS amount FROM ledger_entries e
  JOIN ledger_lines l ON l.entry_id=e.id WHERE e.purchase_id=${receipts[0].id} ORDER BY l.account`;
 assert.deepEqual(rows.map(r=>[r.account,r.amount]),[['CLEARING','999'],['CREATOR_PAYABLE','-875'],['PLATFORM_REVENUE','-124']]);
 await assert.rejects(sql`UPDATE ledger_lines SET amount_minor=17 WHERE entry_id IN (SELECT id FROM ledger_entries WHERE purchase_id=${receipts[0].id})`);
 await assert.rejects(sql`UPDATE purchases SET amount_minor=17 WHERE id=${receipts[0].id}`);
 await assert.rejects(sql.begin(async tx=>{
  const [bad]=await tx`INSERT INTO purchases(currency,amount_minor,provider,provider_reference)
   VALUES ('CLP',50,'SANDBOX',${randomUUID()}) RETURNING id`;
  const [entry]=await tx`INSERT INTO ledger_entries(purchase_id) VALUES (${bad.id}) RETURNING id`;
  await tx`INSERT INTO ledger_lines(entry_id,account,amount_minor) VALUES (${entry.id},'CLEARING',50)`;
 }),/Sandbox journal is not balanced/);
 await sql`UPDATE users SET suspended_at=now() WHERE id=${buyer}`;
 assert.equal(await store.unlocked(buyer,post.id),null);
});
