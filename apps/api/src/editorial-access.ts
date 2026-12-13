const userIdPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const postKeyPattern=/^[a-z0-9-]{1,48}:[a-z0-9-]{1,80}$/;
const utcIsoPattern=/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/;

export type EditorialAccess={read(userId:string,key:string):string|null};

function pairs(raw:string|undefined,maxLength:number):[string,unknown][] {
 if(!raw||raw.length>maxLength)return [];
 try {
  const value:unknown=JSON.parse(raw);
  return value!==null&&typeof value==='object'&&!Array.isArray(value)?Object.entries(value):[];
 }catch{return [];}
}

export function editorialAccessFromEnv(content:string|undefined|readonly (string|undefined)[],grants:string|undefined,clock:()=>number=Date.now):EditorialAccess{
 const posts=new Map<string,string>();
 const expiry=new Map<string,number>();
 const batches=typeof content==='string'?[content]:content??[];
 for(const batch of batches){
  for(const [key,value] of pairs(batch,65_536))
   if(!posts.has(key)&&postKeyPattern.test(key)&&typeof value==='string'&&value.trim()&&value.length<=12_000)posts.set(key,value.trim());
 }
 for(const [id,value] of pairs(grants,32_768)){
  if(!userIdPattern.test(id)||typeof value!=='string'||!utcIsoPattern.test(value))continue;
  const timestamp=Date.parse(value);
  if(!Number.isFinite(timestamp))continue;
  const canonical=new Date(timestamp).toISOString();
  if(value!==canonical&&value!==canonical.replace('.000Z','Z'))continue;
  expiry.set(id,timestamp);
 }
 return {
  read(userId,key){
   if((expiry.get(userId)??-Infinity)<=clock())return null;
   return posts.get(key)??null;
  }
 };
}
