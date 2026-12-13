import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {connectStudio} from '../apps/api/src/studio.ts';
import {connectDatabase} from '../apps/api/src/database.ts';
const require=createRequire(new URL('../apps/api/package.json',import.meta.url));
const postgres=require('postgres');
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test')) throw new Error('Use a disposable database with name ending in _test');
test('verified owners onboard, staff approve, and only active owners publish their own drafts',async(t)=>{
 const sql=postgres(url), store=connectStudio(sql), db=connectDatabase(url);
 const a=randomUUID(),b=randomUUID(),staff=randomUUID(),unverified=randomUUID();
 t.after(async()=>{try{await sql`DELETE FROM users WHERE id IN (${a},${b},${staff},${unverified})`;}finally{await sql.end();await db.close();}});
 await sql`INSERT INTO users(id,email,password_hash,email_verified_at) VALUES
 (${a},${a+'@example.test'},'fixture',now()),(${b},${b+'@example.test'},'fixture',now()),
 (${staff},${staff+'@example.test'},'fixture',now()),(${unverified},${unverified+'@example.test'},'fixture',NULL)`;
 const profile={handle:'studio_'+a.replaceAll('-','').slice(0,18),displayName:'Fictional studio',bio:'Profile for testing'};
 assert.equal(await store.request(unverified,profile),null);
 const requested=await store.request(a,profile);
 assert.equal(requested.status,'DRAFT');
 assert.equal(await db.publicCreator(profile.handle),null);
 assert.equal(await store.editProfile(a,{displayName:'Blocked',bio:''}),null);
 assert.equal(await store.request(b,profile),null);
 assert.equal(await store.review(b,requested.id,'ACTIVE'),false);
 await sql`INSERT INTO user_roles (user_id,role) VALUES (${staff},'MODERATOR')`;
 assert.equal(await store.pendingReviews(b),null);
 const first=(await store.pendingReviews(staff)).find(item=>item.id===requested.id);
 assert.ok(first.version);
 assert.equal(await store.review(staff,requested.id,'REJECTED',{expected:'DRAFT',version:first.version,reason:'Falta una biografía clara.'}),true);
 assert.equal((await store.mine(a)).reviewReason,'Falta una biografía clara.');
 assert.equal(await store.draft(a,{title:'Rejected creator cannot publish',body:'blocked'}),null);
 const resubmitted=await store.request(a,{...profile,bio:'Texto corregido'});
 assert.equal(resubmitted.status,'DRAFT');
 assert.equal(resubmitted.id,requested.id);
 assert.equal(await store.review(staff,requested.id,'ACTIVE',{expected:'DRAFT',version:first.version}),false);
 const second=(await store.pendingReviews(staff)).find(item=>item.id===requested.id);
 assert.notEqual(second.version,first.version);
 const reviewAttempts=await Promise.all([
  store.review(staff,requested.id,'ACTIVE',{expected:'DRAFT',version:second.version}),
  store.review(staff,requested.id,'ACTIVE',{expected:'DRAFT',version:second.version})
 ]);
 assert.equal(reviewAttempts.filter(Boolean).length,1);
 assert.equal(await store.review(staff,requested.id,'ACTIVE'),false);
 assert.equal(await store.editProfile(b,{displayName:'Intruder',bio:''}),null);
 const edited=await store.editProfile(a,{displayName:'  Nombre editado  ',bio:' Nueva biografía '});
 assert.equal(edited.displayName,'Nombre editado');
 assert.equal(edited.handle,profile.handle);
 assert.deepEqual(await db.publicCreator(profile.handle),{handle:profile.handle,displayName:'Nombre editado',bio:'Nueva biografía'});
 assert.equal(await store.editProfile(a,{displayName:'   ',bio:''}),null);
 const posted=await store.draft(a,{title:'Studio public fixture',body:'Real stored content'});
 assert.equal(posted.status,'DRAFT');
 assert.equal(await store.publish(b,posted.id),false);
 assert.equal((await db.listPublicPosts(50)).some(p=>p.id===posted.id),false);
 assert.equal(await store.publish(a,posted.id),true);
 assert.equal((await db.listPublicPosts(50)).some(p=>p.id===posted.id),true);
 assert.equal(await store.review(staff,requested.id,'SUSPENDED'),true);
 assert.equal(await store.editProfile(a,{displayName:'Blocked',bio:''}),null);
 assert.equal(await db.publicCreator(profile.handle),null);
 assert.equal((await db.listPublicPosts(50)).some(p=>p.id===posted.id),false);
 const [audit]=await sql`SELECT count(*)::integer AS n FROM creator_review_log WHERE creator_id=${requested.id}`;
 assert.equal(audit.n,3);
});
