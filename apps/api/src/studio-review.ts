import postgres from 'postgres';
import {connectStudio} from './studio.ts';
const url=process.env.DATABASE_URL;
const [email,creatorId,decision,...extra]=process.argv.slice(2);
if(!url||!email||!creatorId||!decision||extra.length||!['ACTIVE','SUSPENDED'].includes(decision)) {
 console.error('Usage: pnpm --filter @creatorhub/api studio:review <reviewer-email> <creator-uuid> ACTIVE|SUSPENDED');
 process.exitCode=2;
} else {
 const sql=postgres(url,{max:1});
 try{
  const [reviewer]=await sql<{id:string}[]>`SELECT id::text FROM users WHERE email=${email.toLowerCase()}`;
  const changed=reviewer&&await connectStudio(sql).review(reviewer.id,creatorId,decision as 'ACTIVE'|'SUSPENDED');
  if(!changed){console.error('No change: reviewer, creator or transition not permitted.');process.exitCode=1;}
  else console.log('Creator review saved.');
 } finally {await sql.end();}
}
