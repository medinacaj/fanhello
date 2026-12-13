import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {virtualCreators,findVirtualCreator,searchVirtualCreators} from '../apps/web/app/creadores/catalog.ts';
test('editorial profiles have six distinct, complete and searchable posts each',()=>{
 assert.equal(virtualCreators.length,2);
 const titles=new Set();
 for(const creator of virtualCreators){
  assert.equal(findVirtualCreator(creator.handle),creator);
  assert.ok(creator.posts.length>=6);
  assert.equal(new Set(creator.posts.map(p=>p.id)).size,creator.posts.length);
  assert.ok(creator.posts.filter(p=>p.photo).length>=1);
  for(const post of creator.posts){
   assert.match(post.id,/^[a-z0-9-]+$/);
   assert.ok(post.title&&post.caption&&creator.topics.includes(post.topic));
   assert.ok(!titles.has(post.title));titles.add(post.title);
   if(post.photo){assert.match(post.photo,/^\/creadores\/[a-z0-9/-]+\.webp$/);assert.ok(existsSync(new URL('../apps/web/public'+post.photo,import.meta.url)),post.photo);}
  }
 }
 assert.deepEqual(searchVirtualCreators('ningunresultadoeditorial'),[]);
 assert.deepEqual(searchVirtualCreators('terracota').map(c=>c.handle),['selenia']);
 assert.deepEqual(searchVirtualCreators('recuperación').map(c=>c.handle),['arge']);
 assert.equal(findVirtualCreator('inexistente'),undefined);
});
