'use client';
import {useEffect,useState,type FormEvent} from 'react';
export function RecoveryForm(){
 const [token,setToken]=useState('');
 const [ready,setReady]=useState(false);
 const [done,setDone]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  const fragment=window.location.hash.slice(1);
  if(/^[A-Za-z0-9_-]{43}$/.test(fragment)){
   setToken(fragment);
   window.history.replaceState(null,'',window.location.pathname);
  }
  setReady(true);
 },[]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const password=new FormData(event.currentTarget).get('password');
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/auth/reset',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({token,password})});
   if(response.ok){setToken('');setDone(true);}
   else setError(response.status===429?'Espera un minuto antes de volver a intentar.':'El enlace no es válido o caducó, o la contraseña no cumple los requisitos.');
  }catch{setError('No hay conexión. Inténtalo de nuevo.');}finally{setBusy(false);}
 }
 return <section className="account state" aria-label="Restablecer contraseña">
  {done?<p>Contraseña cambiada. Todas las sesiones anteriores se cerraron. <a href="/ingresar">Inicia sesión</a>.</p>:
   ready&&token?<form onSubmit={submit}>
    <label>Nueva contraseña de 12 caracteres o más<input required type="password" name="password" autoComplete="new-password" minLength={12} maxLength={256}/></label>
    <button disabled={busy}>{busy?'Cambiando contraseña…':'Cambiar contraseña'}</button>
   </form>:<p>{ready?<>Falta un enlace válido. <a href="/ingresar">Solicita otro</a>.</>:'Preparando la recuperación…'}</p>}
  <p role="alert">{error}</p>
 </section>;
}
