'use client';

import {useState} from 'react';

type Access='idle'|'loading'|'signin'|'forbidden'|'closed'|'error'|{body:string};

export function MemberPreview({handle,postId}:{handle:string;postId:string}){
 const [access,setAccess]=useState<Access>('idle');
 async function checkAccess(){
  setAccess('loading');
  try{
   const response=await fetch('/api/auth/editorial/'+encodeURIComponent(handle)+'/'+encodeURIComponent(postId),{
    cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8_000)
   });
   if(response.status===401){setAccess('signin');return;}
   if(response.status===403){setAccess('forbidden');return;}
   if(response.status===404){setAccess('closed');return;}
   if(!response.ok)throw new Error('Unavailable');
   const payload:unknown=await response.json();
   if(!payload||typeof payload!=='object'||!('body' in payload)||typeof payload.body!=='string'||!payload.body.trim())throw new Error('Invalid content');
   setAccess({body:payload.body});
  }catch{setAccess('error');}
 }
 if(typeof access==='object')return <div className="member-preview" role="region" aria-label="Contenido para suscriptores">
  {access.body.split(/\n\s*\n/).map((part,index)=><p key={index}>{part}</p>)}
  <button className="member-preview-button" type="button" onClick={()=>setAccess('idle')}>Ocultar contenido</button>
 </div>;
 const message={
  idle:'El contenido completo es exclusivo para miembros con acceso activo.',
  loading:'Comprobando acceso…',
  signin:'Inicia sesión para comprobar tu acceso.',
  forbidden:'Tu cuenta no tiene acceso activo a esta publicación.',
  closed:'Las suscripciones todavía no están disponibles. Puedes seguir explorando las publicaciones abiertas.',
  error:'No pudimos comprobar tu acceso. Inténtalo de nuevo.'
 }[access];
 return <div className="member-preview">
  <p role="status">{message}</p>
  {access==='signin'?<a className="more-link" href="/ingresar">Iniciar sesión</a>:null}
  {['idle','loading','error'].includes(access)?<button className="member-preview-button" type="button" disabled={access==='loading'} onClick={checkAccess}>Comprobar acceso</button>:null}
 </div>;
}
