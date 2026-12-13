import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import {addAuthRoutes,type AuthRoutes} from './auth-routes.ts';
export type FeedPost = {id:string; title:string; body:string; creator:string; publishedAt:string};
export type PublicCreatorProfile={handle:string;displayName:string;bio:string};
export type PublicFeedFilters={q?:string;creator?:string};
export type Repository = {
  ready(): Promise<boolean>;
  publicCreator(handle:string): Promise<PublicCreatorProfile|null>;
  listPublicPosts(limit:number,filters?:PublicFeedFilters): Promise<FeedPost[]>;
};
const postSchema={type:'object',required:['id','title','body','creator','publishedAt'],additionalProperties:false,properties:{
  id:{type:'string'},title:{type:'string'},body:{type:'string'},creator:{type:'string'},publishedAt:{type:'string'}
}};
export async function createApp(repository: Repository, logging=false,auth?:AuthRoutes,hidePreviewFeed=false) {
  const app=Fastify({logger:logging,bodyLimit:65_536,requestTimeout:15_000});
  await app.register(swagger,{openapi:{info:{title:'FanHello API',version:'0.1.0'}}});
  app.setErrorHandler((error,request,reply)=>{
    const status=(error as {statusCode?:number}).statusCode ?? 500;
    if(status<500) return reply.code(status).send({error:'invalid_request'});
    request.log.error({code:(error as {code?:string}).code ?? 'INTERNAL'},'API request failed');
    return reply.code(500).send({error:'internal_error'});
  });
  app.addHook('onSend',async (_request,reply,payload)=>{
    reply.header('Cache-Control','no-store').header('X-Content-Type-Options','nosniff');
    return payload;
  });
  app.get('/api/health/live', async()=>({status:'alive'}));
  app.get('/api/health/ready',async (_request,reply)=>{
    try { if(await repository.ready()) return {status:'ready'}; } catch { /* DB may be offline */ }
    return reply.code(503).send({status:'unavailable'});
  });
  app.get<{Querystring:PublicFeedFilters & {limit?:number}}>('/api/feed',{
    schema:{
      querystring:{type:'object',properties:{limit:{type:'integer',minimum:1,maximum:50},q:{type:'string',maxLength:80},creator:{type:'string',pattern:'^[a-z0-9_]{3,32}$'}},additionalProperties:false},
      response:{200:{type:'object',required:['items'],properties:{items:{type:'array',items:postSchema}}}}
    }
  },async (request,reply)=>{
    if(hidePreviewFeed)return {items:[]};
    try { return {items:await repository.listPublicPosts(request.query.limit ?? 20,{q:request.query.q?.trim() || undefined,creator:request.query.creator})}; }
    catch { return reply.code(503).send({error:'feed_unavailable'}); }
  });
  app.get<{Params:{handle:string}}>('/api/creators/:handle',{
    schema:{
      params:{type:'object',required:['handle'],additionalProperties:false,properties:{handle:{type:'string',pattern:'^[a-z0-9_]{3,32}$'}}},
      response:{200:{type:'object',required:['handle','displayName','bio'],additionalProperties:false,properties:{handle:{type:'string'},displayName:{type:'string'},bio:{type:'string'}}}}
    }
  },async(request,reply)=>{
    if(hidePreviewFeed)return reply.code(404).send({error:'creator_not_found'});
    try {
      const profile=await repository.publicCreator(request.params.handle);
      if(!profile)return reply.code(404).send({error:'creator_not_found'});
      return profile;
    } catch {return reply.code(503).send({error:'profile_unavailable'});}
  });
  if(auth) await app.register(async instance=>addAuthRoutes(instance,auth),{prefix:'/api/auth'});
  app.get('/api/openapi.json',async()=>app.swagger());
  return app;
}
