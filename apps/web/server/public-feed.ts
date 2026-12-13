import type {FeedPost,PublicCreatorProfile} from '@creatorhub/api/app';
import {readApi} from './api';

export async function loadPublicFeed({limit=20,q,creator}:{limit?:number;q?:string;creator?:string}={}):Promise<FeedPost[]|null>{
 const params=new URLSearchParams({limit:String(limit)});
 if(q) params.set('q',q);
 if(creator) params.set('creator',creator);
 try {
   const response=await readApi('/api/feed?'+params);
   if(!response.ok) return null;
   return ((await response.json()) as {items:FeedPost[]}).items;
 } catch {return null;}
}

export async function loadPublicCreator(handle:string):Promise<{state:'found';profile:PublicCreatorProfile}|{state:'missing'|'unavailable'}>{
 try{
   const response=await readApi('/api/creators/'+encodeURIComponent(handle));
   if(response.status===404)return {state:'missing'};
   if(!response.ok)return {state:'unavailable'};
   return {state:'found',profile:await response.json() as PublicCreatorProfile};
 }catch{return {state:'unavailable'};}
}
