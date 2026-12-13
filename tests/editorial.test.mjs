import assert from 'node:assert/strict';
import {test} from 'node:test';
import {virtualCreators,findVirtualCreator,searchVirtualCreators} from '../apps/web/app/creadores/catalog.ts';
test('editorial profiles have six distinct, complete and searchable posts each',()=>{
 assert.equal(virtualCreators.length,2);
 const titles=new Set();
 for(const creator of virtualCreators){
  assert.equal(findVirtualCreator(creator.handle),creator);
  assert.equal(creator.posts.length,6);
  assert.equal(new Set(creator.posts.map(p=>p.id)).size,creator.posts.length);
  assert.equal(creator.posts.filter(p=>p.photo).length,1);
  for(const post of creator.posts){
   assert.match(post.id,/^[a-z0-9-]+$/);
   assert.ok(post.title&&post.caption&&creator.topics.includes(post.topic));
   assert.ok(!titles.has(post.title));titles.add(post.title);
  }
 }
 assert.deepEqual(searchVirtualCreators('armario'),[]);
 assert.deepEqual(searchVirtualCreators('terracota').map(c=>c.handle),['selenia']);
 assert.deepEqual(searchVirtualCreators('recuperación').map(c=>c.handle),['arge']);
 assert.equal(findVirtualCreator('inexistente'),undefined);
});
