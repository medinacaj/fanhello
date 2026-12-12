import postgres from 'postgres';
const url=process.env.CREATORHUB_TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test')) throw new Error('E2E seed requires a disposable _test database');
const sql=postgres(url);
try {
 await sql.begin(async (tx)=>{
  const previous=await tx`SELECT id FROM users WHERE email='creatorhub-e2e@example.test'`;
  if(previous.length) throw new Error('The isolated E2E fixture is already installed');
  const [user]=await tx`INSERT INTO users(email,password_hash) VALUES ('creatorhub-e2e@example.test','fixture-no-auth') RETURNING id`;
  const [creator]=await tx`INSERT INTO creator_profiles(user_id,handle,display_name,status) VALUES (${user.id},'fixture_e2e','Cuenta ficticia','ACTIVE') RETURNING id`;
  await tx`INSERT INTO posts (creator_id,title,body,audience,status,published_at) VALUES
  (${creator.id},'CreatorHub: publicación de prueba','Dato ficticio de prueba E2E','PUBLIC','PUBLISHED',now()),
  (${creator.id},'NO PUBLICAR: fixture premium','Exclusión de prueba','PAID','PUBLISHED',now())`;
 });
} finally {await sql.end();}
