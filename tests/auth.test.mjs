import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createSessionProof, hashPassword, sessionTokenDigest, verifyPassword} from '../packages/auth/src/credentials.ts';

test('scrypt hashes use independent salts and only the correct password verifies', async()=>{
 const plain='Una frase secreta de prueba 123.';
 const one=await hashPassword(plain);
 const two=await hashPassword(plain);
 assert.notEqual(one,two);
 assert.ok(!one.includes(plain));
 assert.equal(await verifyPassword(plain,one),true);
 assert.equal(await verifyPassword(plain+'!',one),false);
});
test('invalid and unreasonably large credentials fail safely',async()=>{
 await assert.rejects(()=>hashPassword('123'));
 await assert.rejects(()=>hashPassword('x'.repeat(3000)));
 assert.equal(await verifyPassword('Una contraseña larga','scrypt-v1:!!:!!'),false);
 assert.equal(await verifyPassword('x'.repeat(3000),'unused'),false);
});
test('session proof is opaque, random, time-limited and reproducibly hashed',()=>{
 const now=new Date('2026-12-12T21:56:00Z');
 const p=createSessionProof(now), q=createSessionProof(now);
 assert.match(p.token,/^[A-Za-z0-9_-]{43}$/);
 assert.notEqual(p.token,q.token);
 assert.notEqual(p.token,p.digest);
 assert.equal(sessionTokenDigest(p.token),p.digest);
 assert.equal(p.expiresAt.getTime()-now.getTime(),7*24*60*60*1000);
 assert.equal(sessionTokenDigest('not-a-token'),null);
});

test('the public demo and its database cannot be opened to real registrations', async () => {
 const {configuredAuth}=await import('../apps/api/src/configured-auth.ts');
 const env={AUTH_ENABLE:'true',NODE_ENV:'production',AUTH_ORIGIN:'https://example.test',
  AUTH_TERMS_VERSION:'1',AUTH_TERMS_URL:'https://example.test/terminos',
  AUTH_SMTP_URL:'smtps://user:fixture@smtp.example.test',AUTH_MAIL_FROM:'prueba@example.test'};
 const unexpectedSql=async()=>assert.fail('The demo flag must reject before opening the database');
 await assert.rejects(configuredAuth(unexpectedSql,{...env,CREATORHUB_PUBLIC_PREVIEW:'true'}),/preview/i);
 let checked=false;
 const demoSql=async()=>{checked=true;return [{preview:true}];};
 await assert.rejects(configuredAuth(demoSql,env),/preview/i);
 assert.equal(checked,true);
});
