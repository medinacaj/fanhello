import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../apps/api/src/database.ts';
const require=createRequire(new URL('../apps/api/package.json',import.meta.url));
const postgres=require('postgres');
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test')) throw new Error('Use a disposable database with name ending in _test');
test('PostgreSQL persists public posts and excludes premium, future, draft and suspended rows',async(t)=>{
 const sql=postgres(url);
 const db=connectDatabase(url);
 const user=randomUUID(),another=randomUUID(),creator=randomUUID(),suspendedCreator=randomUUID();
 t.after(async()=>{try{await sql`DELETE FROM users WHERE id=${user} OR id=${another}`;}finally{await Promise.all([db.close(),sql.end()]);}});
 assert.equal(await db.ready(),true);
 await sql`INSERT INTO users (id,email,password_hash,suspended_at) VALUES
 (${user},${user+'@example.test'},'fixture-no-auth',NULL),(${another},${another+'@example.test'},'fixture-no-auth',now())`;
 await sql`INSERT INTO creator_profiles (id,user_id,handle,display_name,status) VALUES
 (${creator},${user},${'t_'+user.replaceAll('-','').slice(0,20)},'Demo','ACTIVE'),
 (${suspendedCreator},${another},${'t_'+another.replaceAll('-','').slice(0,20)},'Demo','ACTIVE')`;
 const publicId=randomUUID(), paidId=randomUUID(), recentId=randomUUID(), futureId=randomUUID(), draftId=randomUUID(), suspendedId=randomUUID();
 await sql`INSERT INTO posts (id,creator_id,title,body,audience,status,published_at) VALUES
 (${publicId},${creator},'Público','Texto público','PUBLIC','PUBLISHED',now()-interval '1 hour'),
 (${recentId},${creator},'Más reciente','Texto','PUBLIC','PUBLISHED',now()),
 (${paidId},${creator},'Premium','No mostrar','PAID','PUBLISHED',now()),
 (${futureId},${creator},'Programado','No mostrar','PUBLIC','PUBLISHED',now()+interval '1 day'),
 (${draftId},${creator},'Borrador','No mostrar','PUBLIC','DRAFT',NULL),
 (${suspendedId},${suspendedCreator},'Suspendido','No mostrar','PUBLIC','PUBLISHED',now())`;
 const handle='t_'+user.replaceAll('-','').slice(0,20);
 const visibilityScope={creator:handle};
 assert.deepEqual((await db.listPublicPosts(50,{...visibilityScope,q:'PÚBLICO'})).map(p=>p.id),[publicId]);
 assert.equal((await db.listPublicPosts(50,{...visibilityScope,q:'No mostrar'})).length,0);
 assert.equal((await db.listPublicPosts(50,{...visibilityScope,q:'%'})).length,0);
 assert.equal((await db.listPublicPosts(50,{creator:'missing_creator_fixture'})).length,0);
 const matches=(await db.listPublicPosts(50)).filter(p=>[publicId,paidId,recentId,futureId,draftId,suspendedId].includes(p.id));
 assert.deepEqual(matches.map(p=>p.id),[recentId,publicId]);
 assert.ok(Date.parse(matches[0].publishedAt)>0);
 assert.equal(await db.listPublicPosts(1).then(posts=>posts.length),1);
});
