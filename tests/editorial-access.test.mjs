import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createApp} from '../apps/api/src/app.ts';
import {editorialAccessFromEnv} from '../apps/api/src/editorial-access.ts';

const accountId='10000000-0000-4000-8000-000000000001';
const otherId='10000000-0000-4000-8000-000000000002';
const body='Private fixture: this body must not leave the server before authorization.';
const key='selenia:paleta-editorial';
const repository={ready:async()=>true,publicCreator:async()=>null,listPublicPosts:async()=>[]};
const time=Date.UTC(2026,0,1);
const date=(millis)=>new Date(millis).toISOString();

test('editorial access requires an unexpired explicit grant and a private body',()=>{
 const content=JSON.stringify({[key]:body});
 const grants=JSON.stringify({[accountId]:date(time+2000)});
 const access=editorialAccessFromEnv(content,grants,()=>time);
 assert.equal(access.read(accountId,key),body);
 assert.equal(access.read(otherId,key),null);
 assert.equal(access.read(accountId,'selenia:missing'),null);
 assert.equal(editorialAccessFromEnv(content,grants,()=>time+2000).read(accountId,key),null);
 for(const invalid of [undefined,'','not json','[]',JSON.stringify({[accountId]:'bad'}),JSON.stringify({constructor:date(time+2000)})]){
  assert.equal(editorialAccessFromEnv(content,invalid,()=>time).read(accountId,key),null);
 }
});

test('the private route denies anonymous and unauthorized requests and cannot be cached',async(t)=>{
 const access=editorialAccessFromEnv(JSON.stringify({[key]:body}),JSON.stringify({[accountId]:date(time+1000)}),()=>time);
 const app=await createApp(repository,false,{account:{who:async token=>({member:{id:accountId},regular:{id:otherId}})[token]??null},origin:'https://fanhello.example',termsVersion:'1',editorial:access});
 t.after(()=>app.close());
 const url='/api/auth/editorial/selenia/paleta-editorial';
 for(const [cookie,status] of [['',401],['__Host-creatorhub=regular',403],['__Host-creatorhub=revoked',401],['__Host-creatorhub=member; __Host-creatorhub=regular',401]]){
  const response=await app.inject({url,headers:{cookie}});
  assert.equal(response.statusCode,status);
  assert.doesNotMatch(response.body,/Private fixture/);
  assert.match(response.headers['cache-control'],/no-store/);
 }
 const result=await app.inject({url,headers:{cookie:'__Host-creatorhub=member'}});
 assert.equal(result.statusCode,200);
 assert.deepEqual(result.json(),{body});
 assert.match(result.headers['cache-control'],/no-store/);
 const missing=await app.inject({url:'/api/auth/editorial/selenia/missing',headers:{cookie:'__Host-creatorhub=member'}});
 assert.equal(missing.statusCode,403);
 assert.doesNotMatch(missing.body,/Private fixture/);
 const publicApp=await createApp(repository);
 t.after(()=>publicApp.close());
 assert.equal((await publicApp.inject({url})).statusCode,404);
});

test('additional private series extend but cannot overwrite original content',()=>{
 const original=JSON.stringify({[key]:body});
 const newKey='selenia:luz-de-ventana';
 const addition=JSON.stringify({[key]:'Duplicate must not replace original',[newKey]:'Fixture chapter two'});
 const grants=JSON.stringify({[accountId]:date(time+2000)});
 const access=editorialAccessFromEnv([original,undefined,addition],grants,()=>time);
 assert.equal(access.read(accountId,key),body);
 assert.equal(access.read(accountId,newKey),'Fixture chapter two');
 assert.equal(access.read(otherId,newKey),null);
});
