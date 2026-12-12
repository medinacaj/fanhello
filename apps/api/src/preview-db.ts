import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import postgres from 'postgres';

const profile=process.env;
if(profile.CREATORHUB_PUBLIC_PREVIEW!=='true'||profile.CREATORHUB_PREVIEW_BOOTSTRAP!=='true'||
   profile.AUTH_ENABLE!=='false'||profile.DEVELOPMENT_PAYMENT_MODE!=='disabled'){
 throw new Error('The isolated preview, bootstrap flag, disabled accounts and disabled payments are required');
}
const runtimeUrl=profile.DATABASE_URL ?? profile.POSTGRES_URL;
const migrateUrl=profile.DATABASE_URL_UNPOOLED ?? profile.POSTGRES_URL_NON_POOLING ?? runtimeUrl;
if(!runtimeUrl||!migrateUrl)throw new Error('An isolated preview PostgreSQL integration is required');
const sql=postgres(migrateUrl,{max:1,connect_timeout:7});
const runtime=postgres(runtimeUrl,{max:1,connect_timeout:7});
const root=fileURLToPath(new URL('../../../',import.meta.url));
try{
 const proof=await sql.begin(async tx=>{
  await tx`SELECT pg_advisory_xact_lock(81302941)`;
  const [marker]=await tx<{exists:boolean}[]>`SELECT to_regclass('creatorhub_preview_meta.marker') IS NOT NULL AS exists`;
  if(!marker.exists){
   const existing=await tx`SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','f','S') LIMIT 1`;
   if(existing.length)throw new Error('Refusing to bootstrap a database that already contains data');
   await tx`CREATE SCHEMA creatorhub_preview_meta`;
   await tx`CREATE TABLE creatorhub_preview_meta.marker (id integer PRIMARY KEY CHECK(id=1), name text NOT NULL, proof uuid NOT NULL)`;
   await tx`INSERT INTO creatorhub_preview_meta.marker(id,name,proof) VALUES (1,'creatorhub-fictional-preview-v1',${randomUUID()})`;
  }
  const [current]=await tx<{name:string;proof:string}[]>`SELECT name,proof::text FROM creatorhub_preview_meta.marker WHERE id=1`;
  if(current?.name!=='creatorhub-fictional-preview-v1')throw new Error('Unrecognized preview database marker');
  return current.proof;
 });
 const [target]=await runtime<{proof:string}[]>`SELECT proof::text FROM creatorhub_preview_meta.marker WHERE id=1`;
 if(target?.proof!==proof)throw new Error('Preview runtime and migration database do not match');
 const migration=spawnSync('pnpm',['--filter','@creatorhub/database','db:migrate'],{
  cwd:root,stdio:'inherit',env:{...profile,DATABASE_URL:migrateUrl}
 });
 if(migration.status!==0)throw new Error('Preview migration failed');
 await sql.begin(async tx=>{
  await tx`SELECT pg_advisory_xact_lock(81302941)`;
  const [fixture]=await tx<{id:string}[]>`INSERT INTO users(email,password_hash,email_verified_at)
   VALUES ('invitado-ficticio@example.test','!preview-fixture',now())
   ON CONFLICT(email) DO UPDATE SET email=excluded.email WHERE users.password_hash='!preview-fixture' RETURNING id`;
  if(!fixture)throw new Error('Unexpected account at the reserved preview address');
  const [creator]=await tx<{id:string}[]>`INSERT INTO creator_profiles(user_id,handle,display_name,bio,status)
   VALUES (${fixture.id},'estudio_ficticio','Estudio ficticio','Perfil ficticio para mostrar el feed','ACTIVE')
   ON CONFLICT(user_id) DO UPDATE SET handle=excluded.handle WHERE creator_profiles.handle=excluded.handle RETURNING id`;
  if(!creator)throw new Error('Unexpected creator profile at the reserved preview handle');
  await tx`INSERT INTO posts(id,creator_id,title,body,audience,status,published_at) VALUES
   ('f77a67d3-32dc-4cd0-a9a7-f339f7549928',${creator.id},'Del primer boceto a la pieza final',
    'Publicación ficticia. Una muestra del espacio que tendría un creador para compartir su proceso.', 'PUBLIC','PUBLISHED',now()),
   ('7b044cda-87cc-46a6-8b2f-d7ccb68c57a0',${creator.id},'Cuaderno de una semana de trabajo',
    'Publicación ficticia. Ejemplo de texto mostrado desde PostgreSQL en esta instancia de prueba.', 'PUBLIC','PUBLISHED',now()-interval '1 day')
   ON CONFLICT(id) DO NOTHING`;
 });
 console.log('Fictional preview ready.');
} finally {await Promise.all([sql.end(),runtime.end()]);}
