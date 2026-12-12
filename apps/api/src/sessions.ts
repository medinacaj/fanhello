import type {Sql} from 'postgres';
import {sessionTokenDigest, type createSessionProof} from '@creatorhub/auth/credentials';

type SessionProof = ReturnType<typeof createSessionProof>;
type Session = {id:string;userId:string;expiresAt:Date};
export function connectSessions(sql:Sql) {
 return {
  async issue(userId:string,proof:SessionProof,expectedPasswordHash?:string):Promise<boolean> {
   const digest=sessionTokenDigest(proof.token);
   if(!digest || digest!==proof.digest || !Number.isFinite(proof.expiresAt.getTime())) return false;
   const expected=expectedPasswordHash ?? null;
   const rows=await sql`WITH eligible AS (
      SELECT id FROM users WHERE id=${userId} AND suspended_at IS NULL AND email_verified_at IS NOT NULL
       AND (${expected}::text IS NULL OR password_hash=${expected}) FOR UPDATE
    )
    INSERT INTO sessions (user_id,token_digest,expires_at)
     SELECT id,${digest},LEAST(${proof.expiresAt}::timestamptz,now()+interval '7 days') FROM eligible
     WHERE ${proof.expiresAt}::timestamptz>now()
     ON CONFLICT(token_digest) DO NOTHING RETURNING id`;
   return rows.length===1;
  },
  async lookup(token:string):Promise<Session|null> {
   const digest=sessionTokenDigest(token);
   if(!digest) return null;
   const [row]=await sql<Session[]>`SELECT s.id::text AS id,s.user_id::text AS "userId",s.expires_at AS "expiresAt"
    FROM sessions s JOIN users u ON s.user_id=u.id
    WHERE s.token_digest=${digest} AND s.revoked_at IS NULL AND s.expires_at>now()
      AND u.suspended_at IS NULL AND u.email_verified_at IS NOT NULL`;
   return row ?? null;
  },
  async revoke(ownerId:string,token:string):Promise<boolean> {
   const digest=sessionTokenDigest(token);
   if(!digest) return false;
   const rows=await sql`UPDATE sessions SET revoked_at=now()
    WHERE token_digest=${digest} AND user_id=${ownerId} AND revoked_at IS NULL RETURNING id`;
   return rows.length===1;
  }
 };
}
