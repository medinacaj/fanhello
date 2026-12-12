import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasPostAccess, paymentMode } from '../packages/shared/src/policy.ts';

const post = {id:'post-a', ownerId:'creator-a', audience:'PAID', published:true, creatorSuspended:false};
const user = {id:'fan-a', blocked:false, follows:false, isSuspended:false, purchases:['post-a'], tierIds:[]};
test('public content is visible to anonymous visitors',()=>assert.equal(hasPostAccess({...post,audience:'PUBLIC'}, null),true));
test('a verified purchase unlocks only its specific published post',()=>{
 assert.equal(hasPostAccess(post,user),true);
 assert.equal(hasPostAccess({...post,id:'post-b'},user),false);
 assert.equal(hasPostAccess(post,null),false);
});
test('suspension, blocking and unpublished state override entitlement',()=>{
 assert.equal(hasPostAccess(post,{...user,blocked:true}),false);
 assert.equal(hasPostAccess(post,{...user,isSuspended:true}),false);
 assert.equal(hasPostAccess({...post,creatorSuspended:true},user),false);
 assert.equal(hasPostAccess({...post,published:false},user),false);
});
test('followers and active tier are independently scoped',()=>{
 assert.equal(hasPostAccess({...post,audience:'FOLLOWERS'}, {...user,follows:true}),true);
 assert.equal(hasPostAccess({...post,audience:'FOLLOWERS'},user),false);
 assert.equal(hasPostAccess({...post,audience:'TIER',tierId:'tier-a'}, {...user,tierIds:['tier-a']}),true);
 assert.equal(hasPostAccess({...post,audience:'TIER',tierId:'tier-b'}, {...user,tierIds:['tier-a']}),false);
});
test('sandbox is opt-in and unavailable for production and unknown environments',()=>{
 assert.equal(paymentMode('development','sandbox'),'sandbox');
 assert.equal(paymentMode('test','sandbox'),'sandbox');
 for (const env of ['production','staging',undefined]) assert.equal(paymentMode(env,'sandbox'),'disabled');
 assert.equal(paymentMode('development','live'),'disabled');
 assert.equal(paymentMode('development',undefined),'disabled');
});
