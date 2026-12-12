import postgres from 'postgres';
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url||!new URL(url).pathname.endsWith('_test')) throw new Error('Staff seed requires a disposable _test database');
const sql=postgres(url);
try{
 await sql.begin(async tx=>{
  const [staff]=await tx`INSERT INTO users(email,password_hash,email_verified_at)
   VALUES ('e2e-moderator@example.test','fixture-no-auth',now()) RETURNING id`;
  await tx`INSERT INTO user_roles(user_id,role) VALUES (${staff.id},'MODERATOR')`;
  const [fixtureCreator]=await tx`INSERT INTO creator_profiles(user_id,handle,display_name,status)
   VALUES (${staff.id},'sandbox_demo','Creador ficticio del sandbox','ACTIVE') RETURNING id`;
  const [fixturePost]=await tx`INSERT INTO posts(creator_id,title,body,audience,status,published_at)
   VALUES (${fixtureCreator.id},'Contenido PPV de prueba','Texto premium ficticio, desbloqueado después de la compra.',
    'PAID','PUBLISHED',now()) RETURNING id`;
  await tx`INSERT INTO post_prices(post_id,currency,amount_minor) VALUES (${fixturePost.id},'CLP',999)`;
 });
} finally {await sql.end();}
