import * as fsForCards from "node:fs";
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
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

test('covers and story photos are distinct, and Selenia has a separate pool story',()=>{
 const photos=new Set();
 const digests=new Set();
 function checkAsset(path){
  const bytes=readFileSync(new URL('../apps/web/public'+path,import.meta.url));
  const hash=createHash('sha256').update(bytes).digest('hex');
  assert.ok(!digests.has(hash),'Duplicate photo bytes: '+path);
  digests.add(hash);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
 for(const creator of virtualCreators){
  const series=photoSeries[creator.handle];
  const expectedCount=creator.handle==='selenia'?7:6;
  assert.equal(series.length,expectedCount);
  assert.equal(creator.posts.length,10+expectedCount);
  const premium=creator.posts.filter(p=>p.membersOnly);
  assert.equal(premium.length,4);
  assert.deepEqual(creator.posts.flatMap((p,i)=>p.membersOnly?[i+1]:[]),[4,8,12,16]);
  assert.equal(premium[0].id,creator.handle==='selenia'?'paleta-editorial':'diario-ruta');
  for(const post of premium){
   assert.deepEqual(Object.keys(post).sort(),['caption','id','memberPreviewPhoto','membersOnly','title','topic']);
   assert.match(post.memberPreviewPhoto,new RegExp('^/creadores/adelantos/'+creator.handle+'-[a-z-]+\.webp$'));
   checkAsset(post.memberPreviewPhoto);
  }
  assert.equal(creator.posts.filter(p=>p.photo).length,1+expectedCount);
  assert.equal(creator.photo,'/creadores/portadas/'+creator.handle+'-estudio.webp');
  checkAsset(creator.photo);
  for(const p of creator.posts.filter(p=>p.photo)) checkAsset(p.photo);
  for(const expected of series){
   const post=creator.posts.find(p=>p.id===expected.id);
   assert.deepEqual(post,expected);
   assert.ok(post.photo.startsWith('/creadores/series/'+creator.handle+'-'));
   assert.ok(!photos.has(post.photo),post.photo);
   photos.add(post.photo);
  }
 }
 assert.equal(photos.size,13);
 assert.equal(digests.size,25);
 assert.equal(findVirtualCreator('selenia').posts.find(p=>p.id==='piscina')?.photo,'/creadores/series/selenia-piscina.webp');
});

test('creator cards link from the photo and the username without repeating the profile button', () => {
 const source = fsForCards.readFileSync(new URL('../apps/web/app/creadores/creator-cards.tsx', import.meta.url), 'utf8');
 assert.doesNotMatch(source, /Ver perfil de|className="virtual-link"/);
 assert.match(source, /<a href=\{profileHref\} className="virtual-photo"/);
 assert.match(source, /<a href=\{profileHref\} className="creator-identity-link">\s*<h3>\{c\.name\}<\/h3>\s*<p className="virtual-handle">@\{c\.handle\}<\/p>/);
});

test('only the full creator directory omits the link to itself', () => {
 const app = file => readFileSync(new URL('../apps/web/app/'+file, import.meta.url), 'utf8');
 const cards = app('creadores/creator-cards.tsx');
 assert.match(cards, /showDirectoryLink\s*=\s*true/);
 assert.match(cards, /\{showDirectoryLink\s*&&\s*<a[^>]*href="\/creadores"[^>]*>Ver todos<\/a>\}/);
 assert.match(app('creadores/page.tsx'), /<VirtualCreatorCards showDirectoryLink=\{false\}\s*\/>/);
 assert.doesNotMatch(app('explorar/page.tsx'), /showDirectoryLink/);
 assert.doesNotMatch(app('page.tsx'), /showDirectoryLink/);
});
