'use client';
import {useEffect,useState,type FormEvent} from 'react';

type RegistrationIntent='fan'|'creator';
type View='login'|'register'|'forgot';
type AccountSession={email:string;canModerate?:boolean};
export function AccountAccess({sandbox,paypalSandbox=false,initialView='login',intent='fan'}:{sandbox:boolean;paypalSandbox?:boolean;initialView?:View;intent?:RegistrationIntent}) {
 const [feedback,setFeedback]=useState('');
 const [email,setEmail]=useState('');
 const [view,setView]=useState<View>(initialView);
 const [busy,setBusy]=useState(false);
 const [session,setSession]=useState<AccountSession|null>(null);
 useEffect(()=>{
  let live=true;
  fetch('/api/auth/session',{cache:'no-store'}).then(async r=>r.ok?(await r.json()) as AccountSession:null)
   .then(email=>{if(live)setSession(email);}).catch(()=>{});
  return ()=>{live=false;};
 },[]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  setBusy(true);setFeedback('');
  try{
   const response=await fetch('/api/auth/'+view,{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify(view==='login'?{email,password:form.get('password')}:view==='register'?{email,intent}:{email})});
   if(response.status===429){setFeedback('Espera un minuto antes de volver a intentarlo.');return;}
   if(view==='register' && response.status===202){setFeedback('Si el correo puede registrarse, recibirás un enlace de verificación.');return;}
   if(view==='forgot' && response.status===202){setFeedback('Si hay una cuenta verificada con ese correo, recibirás un enlace de recuperación.');return;}
   if(view==='login' && response.ok){
    const result=await fetch('/api/auth/session',{cache:'no-store'});
    if(result.ok){setSession(await result.json() as AccountSession);return;}
   }
   setFeedback(view==='login'?'No pudimos iniciar sesión con esos datos. Verifica tu correo si aún no lo hiciste.':'No pudimos procesar el registro.');
  }catch{setFeedback('No hay conexión. Inténtalo de nuevo.');}finally{setBusy(false);}
 }
 async function logout(){
  setBusy(true);setFeedback('');
  try{
   const response=await fetch('/api/auth/logout',{method:'POST'});
   if(!response.ok){setFeedback('No pudimos cerrar la sesión.');return;}
   setSession(null);setFeedback('Sesión cerrada.');
  }catch{setFeedback('No hay conexión. Inténtalo de nuevo.');}finally{setBusy(false);}
 }
 return <section className="account state" aria-label="Acceso a la cuenta">
  {session?<><p>Sesión activa: <strong>{session.email}</strong></p>{session.canModerate&&<p><a href="/moderacion">Revisar solicitudes de creadores</a></p>}<p><a href="/creador">Abrir estudio de creación</a></p>{paypalSandbox&&<p><a href="/membresia">Membresía mensual</a></p>}{sandbox&&<p><a href="/sandbox">Compras de prueba</a></p>}<button disabled={busy} onClick={logout}>Cerrar sesión</button></>:
   <form onSubmit={submit}>
    <h2>{view==='login'?'Iniciar sesión':view==='forgot'?'Recuperar contraseña':intent==='creator'?'Registro de creadores':'Registro de usuarios'}</h2>
    <label>Correo electrónico<input required type="email" name="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={254}/></label>
    {view==='login'&&<label>Contraseña<input required name="password" type="password" minLength={12} autoComplete="current-password"/></label>}
    <button disabled={busy}>{busy?'Procesando…':view==='login'?'Entrar':view==='forgot'?'Enviar enlace de recuperación':'Enviar enlace de verificación'}</button>
    {view==='login'&&<button disabled={busy} type="button" className="secondary" onClick={()=>{setFeedback('');setView('forgot');}}>Olvidé mi contraseña</button>}
    <button disabled={busy} className="secondary" type="button" onClick={()=>{setFeedback('');setView(view==='login'?'register':'login');}}>{view==='login'?'Crear cuenta':'Ya tengo cuenta'}</button>
   </form>}
  {session&&intent==='creator'&&<a className="hero-cta" href="/creador">Continuar solicitud de creador</a>}
  <p role="status">{feedback}</p>
 </section>;
}
