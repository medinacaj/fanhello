import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../apps/api/src/app.ts';
const abort = async () => { throw new Error('database unavailable'); };
test('liveness does not depend on the database', async (t) => {
 const app = await createApp({ready:abort,listPublicPosts:abort});
 t.after(()=>app.close());
 const response=await app.inject({url:'/api/health/live'});
 assert.equal(response.statusCode,200);
 assert.deepEqual(response.json(),{status:'alive'});
});
test('readiness and feed fail closed without exposing internal error text', async (t) => {
 const app = await createApp({ready:abort,listPublicPosts:abort});
 t.after(()=>app.close());
 for (const url of ['/api/health/ready','/api/feed']) {
  const response=await app.inject({url});
  assert.equal(response.statusCode,503);
  assert.doesNotMatch(response.body,/database unavailable/);
 }
});
test('feed returns only the public contract and caps page size', async (t) => {
 let received;
 const app = await createApp({ready:async()=>true,listPublicPosts:async (limit)=>{
  received=limit; return [{id:'p1', title:'Hola', body:'Texto', creator:'luna', publishedAt:'2026-12-12T00:00:00Z', email:'private@example.test'}];
 }});
 t.after(()=>app.close());
 const result=await app.inject({url:'/api/feed?limit=7'});
 assert.equal(result.statusCode,200);
 assert.equal(received,7);
 assert.equal(result.json().items[0].title,'Hola');
 assert.doesNotMatch(result.body,/private@example.test/);
 assert.equal((await app.inject({url:'/api/feed?limit=51'})).statusCode,400);
});
test('feed validates public discovery search and exact creator handles', async (t) => {
 let received;
 const app=await createApp({ready:async()=>true,listPublicPosts:async (...args)=>{received=args;return []}});
 t.after(()=>app.close());
 const response=await app.inject({url:'/api/feed?limit=5&q=%20boceto%20&creator=estudio_ficticio'});
 assert.equal(response.statusCode,200);
 assert.deepEqual(received,[5,{q:'boceto',creator:'estudio_ficticio'}]);
 assert.equal((await app.inject({url:'/api/feed?creator=bad-handle'})).statusCode,400);
 assert.equal((await app.inject({url:'/api/feed?q='+'a'.repeat(81)})).statusCode,400);
});

test('clean presentation excludes fixture feed even on direct search and creator queries',async t=>{
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>{throw new Error('Fixture repository must not be queried');}},false,undefined,true);
 t.after(()=>app.close());
 for(const url of ['/api/feed','/api/feed?q=boceto','/api/feed?creator=estudio_ficticio']){
  const res=await app.inject({url});assert.equal(res.statusCode,200);assert.deepEqual(res.json(),{items:[]});
 }
 assert.equal((await app.inject({url:'/api/feed?limit=51'})).statusCode,400);
 assert.equal((await app.inject({url:'/api/health/ready'})).statusCode,200);
});

test('public creator profile exposes only public fields and validates handles',async t=>{
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[],publicCreator:async handle=>handle==='test_creator'?{handle,displayName:'Name',bio:'Bio',email:'private@example.test'}:null});
 t.after(()=>app.close());
 const res=await app.inject({url:'/api/creators/test_creator'});
 assert.equal(res.statusCode,200);
 assert.deepEqual(res.json(),{handle:'test_creator',displayName:'Name',bio:'Bio'});
 assert.equal((await app.inject({url:'/api/creators/missing'})).statusCode,404);
 assert.equal((await app.inject({url:'/api/creators/bad-handle'})).statusCode,400);
});
test('profile editing binds session identity and validates origin and content',async t=>{
 const calls=[];
 const origin='https://example.test';
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[],publicCreator:async()=>null},false,{
  origin,termsVersion:'v1',account:{who:async token=>token?{id:token}:null},
  studio:{editProfile:async (id,input)=>{calls.push([id,input]);return id==='owner'?{handle:'owner',...input,status:'ACTIVE'}:null;}}
 });
 t.after(()=>app.close());
 const post=(token,payload,from=origin)=>app.inject({method:'POST',url:'/api/auth/studio/profile/edit',headers:{origin:from,cookie:'__Host-creatorhub='+token},payload});
 const data={displayName:'  Edited  ',bio:' Bio '};
 assert.equal((await post('',data)).statusCode,401);
 assert.equal((await post('owner',data,'https://wrong.test')).statusCode,403);
 assert.equal((await post('owner',{...data,displayName:'   '})).statusCode,400);
 assert.equal((await post('viewer',data)).statusCode,403);
 assert.equal((await post('owner',data)).statusCode,200);
 assert.deepEqual(calls,[['viewer',{displayName:'Edited',bio:'Bio'}],['owner',{displayName:'Edited',bio:'Bio'}]]);
});

test('restricted presentation never queries private fixture profiles',async t=>{
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[],publicCreator:async()=>{throw new Error('must not query fixture');}},false,undefined,true);
 t.after(()=>app.close());
 assert.equal((await app.inject({url:'/api/creators/estudio_ficticio'})).statusCode,404);
 assert.equal((await app.inject({url:'/api/creators/bad-handle'})).statusCode,400);
});
