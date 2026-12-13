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
