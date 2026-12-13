import type {FastifyInstance,FastifyRequest} from 'fastify';
import rateLimit from '@fastify/rate-limit';
import type {connectCommerce} from './commerce.ts';
import type {connectStudio,ProfileInput,DraftInput,SandboxPrice} from './studio.ts';
import type {EditorialAccess} from './editorial-access.ts';
import type {connectPaypalMembership} from './paypal-membership.ts';
import type {connectAccounts,RegistrationIntent} from './accounts.ts';

export type AuthRoutes={account:Awaited<ReturnType<typeof connectAccounts>>;origin:string;termsVersion:string;termsUrl?:string;studio?:ReturnType<typeof connectStudio>;commerce?:ReturnType<typeof connectCommerce>;membership?:ReturnType<typeof connectPaypalMembership>;editorial?:EditorialAccess};
const WEEK_SECONDS=604800;
const emailField={type:'string',minLength:3,maxLength:254,pattern:'^[A-Za-z0-9][A-Za-z0-9._+%-]{0,63}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$'};
const passwordField={type:'string',minLength:12,maxLength:512};
function body(properties:Record<string,unknown>) {return {type:'object',additionalProperties:false,required:Object.keys(properties),properties};}
export async function addAuthRoutes(app:FastifyInstance,{account,origin,termsVersion,termsUrl,studio,commerce,membership,editorial}:AuthRoutes) {
 const parsed=new URL(origin);
 const https=parsed.protocol==='https:';
 if(parsed.origin!==origin || (!https && !(parsed.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(parsed.hostname)))) throw new Error('Invalid authentication origin');
 if(!termsVersion || termsVersion.length>64) throw new Error('Invalid terms version');
 const cookieName=https?'__Host-creatorhub':'creatorhub_local';
 const cookie=(token:string,maxAge:number)=>
  `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${https?'; Secure':''}`;
 const credential=(request:FastifyRequest)=>{
  const matching=request.headers.cookie?.split(';').map(part=>part.trim()).filter(part=>part.startsWith(cookieName+'=')) ?? [];
  return matching.length===1?matching[0].slice(cookieName.length+1):'';
 };
 await app.register(rateLimit,{global:false,hook:'onRequest'});
 app.addHook('preHandler',async(request,reply)=>{
  if(request.method==='POST' && request.headers.origin!==origin) return reply.code(403).send({error:'origin_not_allowed'});
 });
 const sensitive={config:{rateLimit:{max:8,timeWindow:'1 minute'}}};
 app.get('/config',async()=>({termsVersion,termsUrl:termsUrl ?? null,sandbox:Boolean(commerce),paypalSandbox:Boolean(membership)}));
 app.post<{Body:{email:string;intent?:RegistrationIntent}}>('/register',{...sensitive,schema:{body:{type:'object',additionalProperties:false,required:['email'],properties:{email:emailField,intent:{type:'string',enum:['fan','creator']}}}}},async(request,reply)=>{
  await account.register(request.body.email.toLowerCase(),request.body.intent??'fan');
  return reply.code(202).send({status:'accepted'});
 });
 app.post<{Body:{token:string;password:string;termsVersion:string}}>('/verify',{...sensitive,schema:{body:body({
  token:{type:'string',pattern:'^[A-Za-z0-9_-]{43}$'},password:passwordField,termsVersion:{type:'string',maxLength:64}
 })}},async(request,reply)=>{
  if(request.body.termsVersion!==termsVersion) return reply.code(409).send({error:'terms_changed'});
  if(!await account.verify(request.body.token,request.body.password,termsVersion)) return reply.code(400).send({error:'invalid_verification'});
  return reply.code(204).send();
 });
 app.post<{Body:{email:string;password:string}}>('/login',{...sensitive,schema:{body:body({email:emailField,password:passwordField})}},async(request,reply)=>{
  const proof=await account.login(request.body.email.toLowerCase(),request.body.password);
  if(!proof) return reply.code(401).send({error:'invalid_credentials'});
  return reply.header('Set-Cookie',cookie(proof.token,WEEK_SECONDS)).code(204).send();
 });
 app.post<{Body:{email:string}}>('/forgot',{...sensitive,schema:{body:body({email:emailField})}},async(request,reply)=>{
  await account.forgot(request.body.email.toLowerCase());
  return reply.code(202).send({status:'accepted'});
 });
 app.post<{Body:{token:string;password:string}}>('/reset',{...sensitive,schema:{body:body({
  token:{type:'string',pattern:'^[A-Za-z0-9_-]{43}$'},password:passwordField
 })}},async(request,reply)=>{
  if(!await account.reset(request.body.token,request.body.password)) return reply.code(400).send({error:'invalid_reset'});
  return reply.header('Set-Cookie',cookie('',0)).code(204).send();
 });
 app.get('/session',async(request,reply)=>{
  const user=await account.who(credential(request));
  if(!user) return reply.code(401).send({error:'authentication_required'});
  return {...user,canModerate:studio?await studio.canReview(user.id):false};
 });
 app.post('/logout',async(request,reply)=>{
  await account.logout(credential(request));
  return reply.header('Set-Cookie',cookie('',0)).code(204).send();
 });

 if(editorial){
  app.get<{Params:{handle:string;id:string}}>('/editorial/:handle/:id',{
   ...sensitive,
   schema:{params:{type:'object',additionalProperties:false,required:['handle','id'],properties:{
    handle:{type:'string',pattern:'^[a-z0-9-]{1,48}$'},id:{type:'string',pattern:'^[a-z0-9-]{1,80}$'}
   }}}
  },async(request,reply)=>{
   reply.header('Vary','Cookie');
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const body=editorial.read(user.id,request.params.handle+':'+request.params.id);
   if(body===null)return reply.code(403).send({error:'editorial_access_required'});
   return {body};
  });
 }
 if(membership){
  app.get('/membership',sensitive,async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   try{return {plan:await membership.plan(),...await membership.state(user.id)};}
   catch{return reply.code(503).send({error:'paypal_unavailable'});}
  });
  app.post('/membership/checkout',sensitive,async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   try{return await membership.checkout(user.id);}
   catch{return reply.code(503).send({error:'paypal_unavailable'});}
  });
 }
 if(studio){
  app.get('/moderation/creators',sensitive,async(request,reply)=>{
   const actor=await account.who(credential(request));
   if(!actor)return reply.code(401).send({error:'authentication_required'});
   const items=await studio.pendingReviews(actor.id);
   if(!items)return reply.code(403).send({error:'staff_required'});
   return {items};
  });
  app.post<{Params:{id:string};Body:{decision:'ACTIVE'|'REJECTED';reason:string;version:string}}>('/moderation/creators/:id/review',
   {...sensitive,schema:{
    params:{type:'object',required:['id'],properties:{id:{type:'string',pattern:'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'}}},
    body:body({decision:{type:'string',enum:['ACTIVE','REJECTED']},reason:{type:'string',maxLength:500},version:{type:'string',pattern:'^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'}})
   }},async(request,reply)=>{
   const actor=await account.who(credential(request));
   if(!actor)return reply.code(401).send({error:'authentication_required'});
   if(!await studio.canReview(actor.id))return reply.code(403).send({error:'staff_required'});
   const {decision,version}=request.body;
   const reason=request.body.reason.trim();
   if(decision==='REJECTED'&&!reason)return reply.code(400).send({error:'review_reason_required'});
   if(!await studio.review(actor.id,request.params.id,decision,{expected:'DRAFT',reason,version}))
    return reply.code(409).send({error:'review_not_pending'});
   return reply.code(204).send();
  });
  app.get('/studio',async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   return {profile:await studio.mine(user.id),posts:await studio.posts(user.id,Boolean(commerce))};
  });
  app.post<{Body:ProfileInput}>('/studio/profile',{...sensitive,schema:{body:body({
   handle:{type:'string',pattern:'^[a-z0-9_]{3,32}$'},
   displayName:{type:'string',minLength:1,maxLength:80},bio:{type:'string',maxLength:2000}
  })}},async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const input={...request.body,displayName:request.body.displayName.trim(),bio:request.body.bio.trim()};
   if(!input.displayName)return reply.code(400).send({error:'invalid_profile'});
   const profile=await studio.request(user.id,input);
   if(!profile)return reply.code(409).send({error:'profile_conflict'});
   return reply.code(201).send(profile);
  });
  app.post<{Body:Pick<ProfileInput,'displayName'|'bio'>}>('/studio/profile/edit',{...sensitive,schema:{body:body({
   displayName:{type:'string',minLength:1,maxLength:80},bio:{type:'string',maxLength:2000}
  })}},async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const displayName=request.body.displayName.trim(),bio=request.body.bio.trim();
   if(!displayName)return reply.code(400).send({error:'invalid_profile'});
   const profile=await studio.editProfile(user.id,{displayName,bio});
   if(!profile)return reply.code(403).send({error:'creator_not_active'});
   return profile;
  });
  app.post<{Body:DraftInput}>('/studio/posts',{...sensitive,schema:{body:body({
   title:{type:'string',minLength:1,maxLength:180},body:{type:'string',minLength:1,maxLength:24000}
  })}},async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const input={title:request.body.title.trim(),body:request.body.body.trim()};
   if(!input.title||!input.body)return reply.code(400).send({error:'invalid_post'});
   const post=await studio.draft(user.id,input);
   if(!post)return reply.code(403).send({error:'creator_not_active'});
   return reply.code(201).send(post);
  });
  app.post<{Params:{id:string}}>('/studio/posts/:id/publish',sensitive,async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   if(!await studio.publish(user.id,request.params.id,Boolean(commerce)))return reply.code(404).send({error:'draft_not_found'});
   return reply.code(204).send();
  });
 }

 if(commerce){
  if(studio) app.post<{Body:DraftInput&SandboxPrice}>('/studio/paid-posts',{...sensitive,schema:{body:body({
   title:{type:'string',minLength:1,maxLength:180},body:{type:'string',minLength:1,maxLength:24000},
   currency:{type:'string',enum:['CLP','USD']},amount:{type:'string',pattern:'^[1-9][0-9]{0,9}$'}
  })}},async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const {currency,amount}=request.body;
   const input={title:request.body.title.trim(),body:request.body.body.trim()};
   if(!input.title||!input.body||BigInt(amount)>1_000_000_000n)return reply.code(400).send({error:'invalid_post'});
   const post=await studio.draft(user.id,input,{currency,amount});
   if(!post)return reply.code(403).send({error:'creator_not_active'});
   return reply.code(201).send(post);
  });
  app.get('/sandbox/posts',async(request,reply)=>{
   if(!await account.who(credential(request)))return reply.code(401).send({error:'authentication_required'});
   return {mode:'SANDBOX',posts:await commerce.catalog()};
  });
  app.post<{Params:{id:string}}>('/sandbox/posts/:id/buy',sensitive,async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const purchased=await commerce.buy(user.id,request.params.id);
   if(!purchased)return reply.code(404).send({error:'sandbox_post_unavailable'});
   return purchased;
  });
  app.get<{Params:{id:string}}>('/sandbox/posts/:id/content',async(request,reply)=>{
   const user=await account.who(credential(request));
   if(!user)return reply.code(401).send({error:'authentication_required'});
   const content=await commerce.unlocked(user.id,request.params.id);
   if(!content)return reply.code(404).send({error:'content_unavailable'});
   return content;
  });
 }

}
