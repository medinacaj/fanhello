import {publicPresentation} from '@creatorhub/api/presentation';
import {createApp} from '@creatorhub/api/app';
import {connectDatabase} from '@creatorhub/api/database';
import {configuredAuth} from '@creatorhub/api/configured-auth';
import {apiStatus,forwardEmbeddedRequest} from './embedded-bridge';

let app:ReturnType<typeof createApp>|undefined;
export function useEmbeddedApi(){
 return process.env.CREATORHUB_EMBEDDED_API==='true'||process.env.VERCEL==='1';
}
async function start(){
 const url=process.env.DATABASE_URL??process.env.POSTGRES_URL;
 if(!url)throw new Error('DATABASE_URL is required');
 const db=connectDatabase(url);
 try{
  const auth=await configuredAuth(db.sql,process.env);
  const server=await createApp(db,false,auth,publicPresentation().restricted);
  server.addHook('onClose',()=>db.close());
  return server;
 }catch(error){await db.close();throw error;}
}
function instance(){
 app??=start().catch(error=>{app=undefined;throw error;});
 return app;
}
export async function serveEmbeddedApi(request:Request){
 if(!useEmbeddedApi())return apiStatus(404,'not_found');
 try{return await forwardEmbeddedRequest(request,await instance());}
 catch{return apiStatus(503,'service_unavailable');}
}
export async function readApi(path:string):Promise<Response>{
 if(useEmbeddedApi())return serveEmbeddedApi(new Request(new URL(path,'https://internal.invalid')));
 const origin=process.env.INTERNAL_API_ORIGIN??'http://127.0.0.1:3001';
 return fetch(new URL(path,origin),{cache:'no-store',signal:AbortSignal.timeout(4000)});
}
