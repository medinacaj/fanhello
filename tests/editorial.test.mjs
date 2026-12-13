import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import photoSeries from '../apps/web/app/creadores/photo-series.json' with {type:'json'};
import {virtualCreators,findVirtualCreator,searchVirtualCreators} from '../apps/web/app/creadores/catalog.ts';
test('editorial profiles have distinct, complete and searchable posts',()=>{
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

test('each creator has six new and distinct WebP photos wired to separate posts',()=>{
 const photos=new Set();
 for(const creator of virtualCreators){
  const series=photoSeries[creator.handle];
  assert.equal(series.length,6);
  assert.equal(creator.posts.length,12);
  assert.equal(creator.posts.filter(p=>p.photo).length,7);
  for(const expected of series){
   const post=creator.posts.find(p=>p.id===expected.id);
   assert.deepEqual(post,expected);
   assert.ok(post.photo.startsWith('/creadores/series/'+creator.handle+'-'));
   assert.ok(!photos.has(post.photo),post.photo);
   photos.add(post.photo);
   const bytes=readFileSync(new URL('../apps/web/public'+post.photo,import.meta.url));
   assert.equal(bytes.toString('ascii',0,4),'RIFF');
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
 }
 assert.equal(photos.size,12);
});
