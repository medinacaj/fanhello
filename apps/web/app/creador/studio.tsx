'use client';
import {useCallback,useEffect,useState,type FormEvent} from 'react';
type Profile={id:string;handle:string;displayName:string;bio:string;status:'DRAFT'|'ACTIVE'|'SUSPENDED'|'REJECTED';reviewReason?:string|null};
type Post={id:string;title:string;body:string;status:'DRAFT'|'PUBLISHED';audience:'PUBLIC'|'PAID'};
type View={profile:Profile|null;posts:Post[]};
export function Studio({sandbox}:{sandbox:boolean}){
 const [studio,setStudio]=useState<View|null>(null);
 const [state,setState]=useState<'loading'|'login'|'error'|'ready'>('loading');
 const [busy,setBusy]=useState(false);
 const [alert,setAlert]=useState('');
 const refresh=useCallback(async()=>{
  try{
   const r=await fetch('/api/auth/studio',{cache:'no-store'});
   if(r.status===401){setState('login');return;}
   if(!r.ok){setState('error');return;}
   setStudio(await r.json() as View);setState('ready');
  }catch{setState('error');}
 },[]);
 useEffect(()=>{void refresh();},[refresh]);
 async function mutate(path:string,payload?:object){
  setBusy(true);setAlert('');
  try{
   const r=await fetch('/api/auth/studio/'+path,{method:'POST',
    ...(payload?{headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})});
   if(!r.ok){
    setAlert(r.status===409?'El nombre no está disponible o el perfil ya existe.':
     r.status===429?'Espera un minuto antes de reintentar.':'No se guardó el cambio. Revisa los datos o el estado de tu perfil.');
    return false;
   }
   await refresh();setAlert(path.endsWith('/publish')?'Publicación guardada.':'Cambio guardado.');
   return true;
  }catch{setAlert('No hay conexión. Inténtalo otra vez.');return false;}
  finally{setBusy(false);}
 }
 async function submit(event:FormEvent<HTMLFormElement>,path:string){
  event.preventDefault();
  const form=event.currentTarget;
  if(await mutate(path,Object.fromEntries(new FormData(form))))form.reset();
 }
 if(state==='loading')return <p role="status">Cargando el estudio…</p>;
 if(state==='login')return <section className="state account">
   <h2>Solicita un perfil de creador</h2>
   <ol><li>Crea tu cuenta y confirma tu correo.</li><li>Completa tu perfil de creador.</li><li>Espera la revisión antes de publicar.</li></ol>
   <p><a href="/registro?tipo=creador">Crear una cuenta</a> o <a href="/ingresar?tipo=creador">iniciar sesión</a> si ya tienes una.</p>
 </section>;
 if(state==='error'||!studio)return <p role="status">No pudimos cargar el estudio. <button onClick={refresh}>Reintentar</button></p>;
 return <>
  {(!studio.profile||studio.profile.status==='REJECTED')?<section className="state account">
   <h2>{studio.profile?'Corrige y vuelve a enviar tu perfil':'Solicita tu perfil de creador'}</h2>
   {studio.profile?.reviewReason&&<p className="body"><strong>Motivo del rechazo:</strong> {studio.profile.reviewReason}</p>}
   <form onSubmit={e=>submit(e,'profile')}>
    <label>Nombre público<input name="displayName" defaultValue={studio.profile?.displayName} maxLength={80} required/></label>
    <label>Usuario (letras minúsculas, números y guion bajo)<input name="handle" defaultValue={studio.profile?.handle} minLength={3} maxLength={32} pattern="[a-z0-9_]{3,32}" required/></label>
    <label>Biografía<textarea name="bio" defaultValue={studio.profile?.bio} maxLength={2000} rows={3}/></label>
    <button disabled={busy}>Enviar perfil a revisión</button>
   </form>
  </section>:<section className="state">
   <h2>{studio.profile.displayName}</h2><p>@{studio.profile.handle}</p>
   <p>{studio.profile.status==='ACTIVE'?'Perfil aprobado para publicar.':studio.profile.status==='DRAFT'?'Perfil pendiente de revisión.':'Tu perfil está suspendido; no puede publicar.'}</p>
  </section>}
  {studio.profile?.status==='ACTIVE'&&<section className="state account">
   <h2>Editar perfil público</h2>
   <p>Tu nombre de usuario permanece fijo para conservar los enlaces a tu perfil.</p>
   <form key={studio.profile.displayName+'\u0000'+studio.profile.bio} onSubmit={e=>{e.preventDefault();void mutate('profile/edit',Object.fromEntries(new FormData(e.currentTarget)));}}>
    <label>Nombre público<input name="displayName" defaultValue={studio.profile.displayName} maxLength={80} required/></label>
    <label>Biografía<textarea name="bio" defaultValue={studio.profile.bio} maxLength={2000} rows={4}/></label>
    <button disabled={busy}>Guardar perfil público</button>
   </form>
   <p><a href={'/explorar/'+encodeURIComponent(studio.profile.handle)}>Ver mi perfil público</a></p>
  </section>}
  {studio.profile?.status==='ACTIVE'&&<section className="state account">
   <h2>Nuevo borrador público</h2>
   <form onSubmit={e=>submit(e,'posts')}>
    <label>Título<input name="title" maxLength={180} required/></label>
    <label>Texto<textarea name="body" maxLength={24000} rows={6} required/></label>
    <button disabled={busy}>Guardar borrador</button>
   </form>
  </section>}
  {sandbox&&studio.profile?.status==='ACTIVE'&&<section className="state account">
   <h2>Nuevo borrador PPV de prueba</h2>
   <p>Solo visible en el sandbox al publicar. No hay cobros reales.</p>
   <form onSubmit={e=>submit(e,'paid-posts')}>
    <label>Título de prueba<input name="title" maxLength={180} required/></label>
    <label>Texto de prueba<textarea name="body" maxLength={24000} rows={4} required/></label>
    <label>Moneda<select name="currency"><option value="CLP">CLP</option><option value="USD">USD</option></select></label>
    <label>Precio de prueba en unidad mínima (peso CLP o centavo USD)<input name="amount" inputMode="numeric" pattern="[1-9][0-9]{0,9}" required/></label>
    <button disabled={busy}>Guardar borrador de prueba</button>
   </form>
  </section>}
  <p role="status">{alert}</p>
  {studio.posts.length>0&&<section className="account">
   <h2>Tus publicaciones</h2>
   {studio.posts.map(p=><article key={p.id}><h3>{p.title}</h3>{p.audience==='PAID'&&<p>PPV de prueba</p>}<p>{p.body}</p>
    {p.status==='PUBLISHED'?<p>Publicado</p>:studio.profile?.status==='ACTIVE'?
     <button disabled={busy} onClick={()=>mutate('posts/'+p.id+'/publish')}>Publicar «{p.title}»</button>:<p>Borrador</p>}
   </article>)}
  </section>}
 </>;
}
