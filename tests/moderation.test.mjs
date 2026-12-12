import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/src/app.ts';
test('creator review queue requires a staff session and review binds actor and pending status',async t=>{
 const origin='https://example.test';
 const id='c31f777e-4075-40af-8745-c435f4bcf674';
 const version=crypto.randomUUID();
 const reviewCalls=[];
 const studio={
  canReview:async actor=>actor==='staff',
  pendingReviews:async actor=>actor==='staff'?[{id,version,handle:'candidate',displayName:'Candidate',bio:'Public bio'}]:null,
  review:async (...args)=>{reviewCalls.push(args);return reviewCalls.length===1;}
 };
 const app=await createApp({ready:async()=>true,listPublicPosts:async()=>[]},false,
  {origin,termsVersion:'v1',account:{who:async token=>token?{id:token}:null},studio});
 t.after(()=>app.close());
 const queue='/api/auth/moderation/creators';
 const cookie=token=>({cookie:'__Host-creatorhub='+token});
 assert.equal((await app.inject({url:queue})).statusCode,401);
 assert.equal((await app.inject({url:queue,headers:cookie('viewer')})).statusCode,403);
 const listed=await app.inject({url:queue,headers:cookie('staff')});
 assert.equal(listed.statusCode,200);
 assert.deepEqual(listed.json().items.map(c=>c.id),[id]);
 const url=queue+'/'+id+'/review';
 const post=(token,payload,from=origin)=>app.inject({method:'POST',url,headers:{...cookie(token),origin:from},payload:{...payload,version}});
 assert.equal((await post('viewer',{decision:'ACTIVE',reason:''})).statusCode,403);
 assert.equal((await post('staff',{decision:'ACTIVE',reason:''},'https://wrong.test')).statusCode,403);
 assert.equal((await post('staff',{decision:'REJECTED',reason:'   '})).statusCode,400);
 assert.equal((await post('staff',{decision:'REJECTED',reason:'   Falta una biografía clara.  '})).statusCode,204);
 assert.deepEqual(reviewCalls,[['staff',id,'REJECTED',{expected:'DRAFT',reason:'Falta una biografía clara.',version}]]);
 assert.equal((await post('staff',{decision:'ACTIVE',reason:''})).statusCode,409);
});
