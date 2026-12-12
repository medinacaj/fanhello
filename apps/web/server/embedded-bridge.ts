import type {createApp} from '@creatorhub/api/app';
type App = Awaited<ReturnType<typeof createApp>>;
const BODY_LIMIT=65536;
const requestHeaders = ['accept','content-type','cookie','origin'] as const;
const responseHeaders=new Set(['cache-control','content-type','expires','pragma','retry-after','set-cookie',
 'x-content-type-options','x-ratelimit-limit','x-ratelimit-remaining','x-ratelimit-reset']);
const noBody=new Set([204,205,304]);
export function apiStatus(status:number,error:string){
 return Response.json({error},{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
}
export async function forwardEmbeddedRequest(request:Request,app:App):Promise<Response> {
 const url=new URL(request.url);
 if(!url.pathname.startsWith('/api/')||url.pathname.includes('//')||/%(?:2f|5c)/i.test(url.pathname))return apiStatus(404,'not_found');
 const method=request.method;
 if(method!=='GET'&&method!=='POST')return apiStatus(405,'method_not_allowed');
 const headers:Record<string,string>={};
 for(const name of requestHeaders){const value=request.headers.get(name);if(value!==null)headers[name]=value;}
 const cl=request.headers.get('content-length');
 if(cl!==null&&(!/^\d+$/.test(cl)||Number(cl)>BODY_LIMIT))return apiStatus(413,'payload_too_large');
 let payload:Buffer|undefined;
 if(method==='POST'&&request.body){
  const reader=request.body.getReader();
  const chunks:Uint8Array[]=[];
  let length=0;
  try{
   while(true){
    const part=await reader.read();
    if(part.done)break;
    length+=part.value.byteLength;
    if(length>BODY_LIMIT){await reader.cancel();return apiStatus(413,'payload_too_large');}
    chunks.push(part.value);
   }
  }catch{return apiStatus(400,'invalid_body');}
  finally{reader.releaseLock();}
  if(length>0)payload=Buffer.concat(chunks,length);
 }
 const result=await app.inject({method,url:url.pathname+url.search,headers,payload});
 const output=new Headers();
 for(const [name,value] of Object.entries(result.headers)){
  if(!responseHeaders.has(name.toLowerCase())||value===undefined)continue;
  for(const v of Array.isArray(value)?value:[value])output.append(name,String(v));
 }
 if(!output.has('cache-control'))output.set('cache-control','no-store');
 const bytes=Uint8Array.from(result.rawPayload);
 return new Response(noBody.has(result.statusCode)?null:bytes,{status:result.statusCode,headers:output});
}
