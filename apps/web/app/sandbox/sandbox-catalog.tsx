'use client';
import {useEffect,useState} from 'react';
type Post={id:string;title:string;creator:string;amount:string;currency:'CLP'|'USD'};
function displayPrice({amount,currency}:Post) {
 const minor=BigInt(amount);
 const formatter=new Intl.NumberFormat('es-CL',{style:'currency',currency});
 if(currency==='CLP')return formatter.format(minor);
 const decimal=(minor%100n).toString().padStart(2,'0');
 return formatter.formatToParts(minor/100n).map(part=>part.type==='fraction'?decimal:part.value).join('');
}
export function SandboxCatalog(){
 const [posts,setPosts]=useState<Post[]>([]);
 const [status,setStatus]=useState<'loading'|'login'|'error'|'ready'>('loading');
 const [unlocked,setUnlocked]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState<string|null>(null);
 const [notice,setNotice]=useState('');
 useEffect(()=>{
  let mounted=true;
  void fetch('/api/auth/sandbox/posts',{cache:'no-store'}).then(async r=>{
   if(!mounted)return;
   if(r.status===401){setStatus('login');return;}
   if(!r.ok){setStatus('error');return;}
   const data=await r.json() as {posts:Post[]};
   if(mounted){setPosts(data.posts);setStatus('ready');}
  }).catch(()=>{if(mounted)setStatus('error');});
  return ()=>{mounted=false;};
 },[]);
 async function open(post:Post,buy:boolean){
  setBusy(post.id);setNotice('');
  try{
   const base='/api/auth/sandbox/posts/'+post.id;
   if(buy){
    const received=await fetch(base+'/buy',{method:'POST'});
    if(!received.ok){setNotice('No se pudo completar la compra de prueba.');return;}
   }
   const response=await fetch(base+'/content',{cache:'no-store'});
   if(!response.ok){setNotice('Este contenido aún no está disponible para tu cuenta.');return;}
   const data=await response.json() as {body:string};
   setUnlocked(current=>({...current,[post.id]:data.body}));
   setNotice(buy?'Compra de prueba registrada. No hubo cobro.':'Contenido de prueba abierto.');
  }catch{setNotice('No hay conexión. Inténtalo de nuevo.');}finally{setBusy(null);}
 }
 if(status==='loading')return <p role="status">Cargando el catálogo…</p>;
 if(status==='login')return <p><a href="/ingresar">Inicia sesión</a> para probar una compra.</p>;
 if(status==='error')return <p role="status">No pudimos cargar el catálogo. <a href="/sandbox">Reintentar</a>.</p>;
 if(!posts.length)return <p className="state">Todavía no hay contenido disponible en este sandbox.</p>;
 return <section className="account" aria-label="Catálogo del sandbox">
  <p role="status">{notice}</p>
  {posts.map(post=><article key={post.id}><h2>{post.title}</h2><p>@{post.creator}</p>
   <p>{displayPrice(post)} de prueba</p>
   {unlocked[post.id]!==undefined?<p className="body">{unlocked[post.id]}</p>:<>
    <button disabled={busy!==null} onClick={()=>open(post,true)}>Comprar en sandbox</button>{' '}
    <button className="secondary" disabled={busy!==null} onClick={()=>open(post,false)}>Abrir si ya compraste</button>
   </>}
  </article>)}
 </section>;
}
