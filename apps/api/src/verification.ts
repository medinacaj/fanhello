import {randomBytes} from 'node:crypto';
import type {Sql} from 'postgres';
import {sessionTokenDigest} from '@creatorhub/auth/credentials';

export function connectVerification(sql:Sql) {
 return {
  async issue(userId:string):Promise<string|null> {
   const token=randomBytes(32).toString('base64url');
   const digest=sessionTokenDigest(token);
   if(!digest) throw new Error('unexpected_token_generation');
   const rows=await sql`WITH eligible AS (
       SELECT id FROM users WHERE id=${userId}
          AND email_verified_at IS NULL AND suspended_at IS NULL FOR UPDATE
     )
     INSERT INTO email_verifications (user_id,digest,expires_at)
       SELECT id,${digest},now()+interval '15 minutes' FROM eligible
     ON CONFLICT (user_id) DO UPDATE SET digest=excluded.digest,
       issued_at=excluded.issued_at,expires_at=excluded.expires_at,consumed_at=NULL
     WHERE email_verifications.issued_at<=now()-interval '1 minute'
     RETURNING user_id`;
   return rows.length===1 ? token : null;
  },
  async consume(token:string,passwordHash:string,termsVersion:string):Promise<boolean> {
   const digest=sessionTokenDigest(token);
   if(!digest) return false;
   return sql.begin(async (tx)=>{
    const [verification]=await tx<{user_id:string}[]>`SELECT user_id::text FROM email_verifications
     WHERE digest=${digest} AND consumed_at IS NULL AND expires_at>now()`;
    if(!verification) return false;
    const [eligible]=await tx`SELECT id FROM users WHERE id=${verification.user_id}
     AND suspended_at IS NULL AND email_verified_at IS NULL FOR UPDATE`;
    if(!eligible) return false;
    const [won]=await tx`UPDATE email_verifications SET consumed_at=now()
     WHERE user_id=${verification.user_id} AND digest=${digest}
       AND consumed_at IS NULL AND expires_at>now() RETURNING user_id`;
    if(!won) return false;
    await tx`UPDATE users SET email_verified_at=now(),password_hash=${passwordHash} WHERE id=${verification.user_id}`;
    await tx`INSERT INTO terms_acceptances (user_id,version) VALUES (${verification.user_id},${termsVersion})`;
    return true;
   });
  }
 };
}
