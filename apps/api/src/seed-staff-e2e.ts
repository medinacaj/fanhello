import postgres from 'postgres';
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url||!new URL(url).pathname.endsWith('_test')) throw new Error('Staff seed requires a disposable _test database');
const sql=postgres(url);
try{
 await sql.begin(async tx=>{
  const [staff]=await tx`INSERT INTO users(email,password_hash,email_verified_at)
   VALUES ('e2e-moderator@example.test','fixture-no-auth',now()) RETURNING id`;
  await tx`INSERT INTO user_roles(user_id,role) VALUES (${staff.id},'MODERATOR')`;
 });
} finally {await sql.end();}
