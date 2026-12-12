import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {connectVerification} from '../apps/api/src/verification.ts';
const require=createRequire(new URL('../apps/api/package.json',import.meta.url));
const postgres=require('postgres');
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test')) throw new Error('Use a disposable database with name ending in _test');
test('verification tokens are secret, expire, are throttled and are single use across concurrent requests',async(t)=>{
 const sql=postgres(url);
 const api=connectVerification(sql);
 const a=randomUUID(),b=randomUUID(),c=randomUUID();
 t.after(async()=>{try{await sql`DELETE FROM users WHERE id IN (${a},${b},${c})`;}finally{await sql.end();}});
 await sql`INSERT INTO users(id,email,password_hash,suspended_at) VALUES
  (${a},${a+'@example.test'},'fixture',NULL),(${b},${b+'@example.test'},'fixture',NULL),
  (${c},${c+'@example.test'},'fixture',now())`;
 assert.equal(await api.issue(c),null);
 const good=await api.issue(a);
 assert.match(good,/^[A-Za-z0-9_-]{43}$/);
 assert.equal(await api.issue(a),null);
 const [res]=await sql`SELECT digest FROM email_verifications WHERE user_id=${a}`;
 assert.notEqual(res.digest,good);
 assert.equal(await api.consume('not-valid'),false);
 const out=await Promise.all([api.consume(good),api.consume(good)]);
 assert.equal(out.filter(Boolean).length,1);
 assert.equal(await api.issue(a),null);
 const [user]=await sql`SELECT email_verified_at AS stamp FROM users WHERE id=${a}`;
 assert.ok(user.stamp instanceof Date);
 const old=await api.issue(b);
 await sql`UPDATE email_verifications SET issued_at=now()-interval '20 minutes',expires_at=now()-interval '5 minutes' WHERE user_id=${b}`;
 assert.equal(await api.consume(old),false);
 const replacement=await api.issue(b);
 assert.notEqual(replacement,old);
 assert.equal(await api.consume(old),false);
 assert.equal(await api.consume(replacement),true);
});
