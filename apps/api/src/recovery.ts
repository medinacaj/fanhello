import {randomBytes} from 'node:crypto';
import type {Sql} from 'postgres';
import {sessionTokenDigest} from '@creatorhub/auth/credentials';
export function connectRecovery(sql:Sql) {
 return {
  async issue(email:string):Promise<string|null> {
   const token=randomBytes(32).toString('base64url');
   const digest=sessionTokenDigest(token);
   if(!digest) throw new Error('unexpected_token_generation');
   const rows=await sql`WITH eligible AS (
       SELECT id FROM users WHERE email=${email}
          AND email_verified_at IS NOT NULL AND suspended_at IS NULL FOR UPDATE
     )
     INSERT INTO password_resets (user_id,digest,expires_at)
       SELECT id,${digest},now()+interval '15 minutes' FROM eligible
     ON CONFLICT (user_id) DO UPDATE SET digest=excluded.digest,
       issued_at=excluded.issued_at,expires_at=excluded.expires_at,consumed_at=NULL
     WHERE password_resets.issued_at<=now()-interval '1 minute'
     RETURNING user_id`;
   return rows.length===1 ? token : null;
  },
  async consume(token:string,passwordHash:string):Promise<boolean> {
   const digest=sessionTokenDigest(token);
   if(!digest) return false;
   return sql.begin(async (tx)=>{
    const [reset]=await tx<{user_id:string}[]>`SELECT user_id::text FROM password_resets
     WHERE digest=${digest} AND consumed_at IS NULL AND expires_at>now()`;
    if(!reset) return false;
    // Match the lock order in session issuance so old-password logins cannot race a reset.
    const [eligible]=await tx`SELECT id FROM users WHERE id=${reset.user_id}
     AND suspended_at IS NULL AND email_verified_at IS NOT NULL FOR UPDATE`;
    if(!eligible) return false;
    const [won]=await tx`UPDATE password_resets SET consumed_at=now()
     WHERE user_id=${reset.user_id} AND digest=${digest} AND consumed_at IS NULL
       AND expires_at>now() RETURNING user_id`;
    if(!won) return false;
    await tx`UPDATE users SET password_hash=${passwordHash} WHERE id=${reset.user_id}`;
    await tx`UPDATE sessions SET revoked_at=now() WHERE user_id=${reset.user_id} AND revoked_at IS NULL`;
    return true;
   });
  }
 };
}
