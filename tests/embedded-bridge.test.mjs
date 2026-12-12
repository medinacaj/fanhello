import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/src/app.ts';
import {forwardEmbeddedRequest} from '../apps/web/server/embedded-bridge.ts';

test('same-origin Vercel adapter serves real Fastify API contracts and filters private fields',async t=>{
 const app=await createApp({ready:async()=>true,listPublicPosts:async n=>[{id:'p1',title:String(n),body:'Fixture',creator:'sample',publishedAt:'2026-12-12T00:00:00Z',secret:'hidden'}]});
 t.after(()=>app.close());
 const r=await forwardEmbeddedRequest(new Request('https://preview.example.test/api/feed?limit=7'),app);
 assert.equal(r.status,200);
 assert.equal(r.headers.get('cache-control'),'no-store');
 const data=await r.json();
 assert.deepEqual(data.items.map(p=>p.title),['7']);
 assert.equal(data.items[0].secret,undefined);
});
test('adapter preserves auth cookies and an empty 204 without forwarding untrusted proxy headers',async t=>{
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[]});
 t.after(()=>app.close());
 app.post('/api/check-cookie',async(req,reply)=>{
  assert.equal(req.headers['x-forwarded-for'],undefined);
  assert.equal(req.headers.origin,'https://preview.example.test');
  assert.equal(req.headers.cookie,'old=fixture');
  return reply.header('set-cookie','fresh=fixture; Path=/; Secure; HttpOnly').code(204).send();
 });
 const r=await forwardEmbeddedRequest(new Request('https://preview.example.test/api/check-cookie',{
  method:'POST',headers:{origin:'https://preview.example.test',cookie:'old=fixture','x-forwarded-for':'192.0.2.2'},
 }),app);
 assert.equal(r.status,204);
 assert.equal(await r.text(),'');
 assert.match(r.headers.get('set-cookie'),/HttpOnly/);
});
test('adapter rejects excess bytes and paths outside API without invoking app',async()=>{
 const denied={inject(){throw Error('unexpected injection');}};
 assert.equal((await forwardEmbeddedRequest(new Request('https://preview.example.test/not-api'),denied)).status,404);
 assert.equal((await forwardEmbeddedRequest(new Request('https://preview.example.test/api/x',{
  method:'POST',body:'f'.repeat(65537),
 }),denied)).status,413);
});
