import {randomBytes} from 'node:crypto';
import type {Sql} from 'postgres';
import {createSessionProof,hashPassword,verifyPassword} from '@creatorhub/auth/credentials';
import {connectSessions} from './sessions.ts';
import {connectRecovery} from './recovery.ts';
import {connectVerification} from './verification.ts';
export type RegistrationIntent='fan'|'creator';
export type VerificationMail={send(email:string,token:string,intent?:RegistrationIntent):Promise<unknown>;sendReset(email:string,token:string):Promise<unknown>};
type LoginRecord={id:string;password_hash:string;permitted:boolean};
export async function connectAccounts(sql:Sql,mail:VerificationMail) {
 const sessions=connectSessions(sql);
 const verification=connectVerification(sql);
 const recovery=connectRecovery(sql);
 const dummy=await hashPassword(randomBytes(24).toString('base64url'));
 return {
  async register(email:string,intent:RegistrationIntent='fan'):Promise<void> {
   await sql`INSERT INTO users (email,password_hash) VALUES (${email},'!unverified')
     ON CONFLICT (email) DO NOTHING`;
   const [account]=await sql<{id:string}[]>`SELECT id::text FROM users WHERE email=${email}`;
   if(account) {
     const token=await verification.issue(account.id);
     if(token) {
      try { await mail.send(email,token,intent); }
      catch { /* Preserve an indistinguishable response; a later registration request may resend. */ }
     }
   }
  },
  async verify(token:string,password:string,termsVersion:string) {
   try {return await verification.consume(token,await hashPassword(password),termsVersion);}
   catch(error){if(error instanceof RangeError) return false; throw error;}
  },
  async forgot(email:string):Promise<void> {
   const token=await recovery.issue(email);
   if(token){try{await mail.sendReset(email,token);}catch{ /* Same response; can request another token after cooldown. */ }}
  },
  async reset(token:string,password:string) {
   try{return await recovery.consume(token,await hashPassword(password));}
   catch(error){if(error instanceof RangeError)return false;throw error;}
  },
  async login(email:string,password:string) {
   const [account]=await sql<LoginRecord[]>`SELECT id::text,password_hash,
     (email_verified_at IS NOT NULL AND suspended_at IS NULL) AS permitted FROM users WHERE email=${email}`;
   const valid=await verifyPassword(password,account?.permitted?account.password_hash:dummy);
   if(!account?.permitted || !valid) return null;
   const proof=createSessionProof();
   return await sessions.issue(account.id,proof,account.password_hash)?proof:null;
  },
  async who(token:string) {
   const session=await sessions.lookup(token);
   if(!session) return null;
   const [account]=await sql<{id:string;email:string}[]>`SELECT id::text,email FROM users WHERE id=${session.userId}
    AND suspended_at IS NULL AND email_verified_at IS NOT NULL`;
   return account ?? null;
  },
  async logout(token:string) {
   const session=await sessions.lookup(token);
   if(session) await sessions.revoke(session.userId,token);
  }
 };
}
