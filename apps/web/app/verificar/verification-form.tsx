'use client';
import {useEffect,useState,type FormEvent} from 'react';
export function VerificationForm({termsVersion,termsUrl,intent='fan'}:{termsVersion:string;termsUrl:string|null;intent?:'fan'|'creator'}){
 const [token,setToken]=useState('');
 const [ready,setReady]=useState(false);
 const [done,setDone]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  const fragment=window.location.hash.slice(1);
  if(/^[A-Za-z0-9_-]{43}$/.test(fragment)){
   setToken(fragment);
   window.history.replaceState(null,'',window.location.pathname+window.location.search);
  }
  setReady(true);
 },[]);
 async function verify(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const password=new FormData(event.currentTarget).get('password');
  setBusy(true);setError('');
  try{
   const response=await fetch('/api/auth/verify',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({token,password,termsVersion})});
   if(response.ok){setToken('');setDone(true);}
   else setError(response.status===429?'Espera un minuto antes de volver a intentar.':response.status===409?'Se actualizaron los términos. Abre nuevamente el enlace.':'El enlace no es válido o caducó, o la contraseña no cumple los requisitos.');
  }catch{setError('No hay conexión. Inténtalo de nuevo.');}finally{setBusy(false);}
 }
 return <section className="account state" aria-label="Verificación de correo">
  {done?<p>Tu correo está confirmado. <a href={intent==='creator'?'/ingresar?tipo=creador':'/ingresar'}>Inicia sesión</a>. {intent==='creator'&&'Después podrás enviar tu solicitud de creador.'}</p>:
   ready&&token&&termsUrl?<form onSubmit={verify}>
    <label>Elige una contraseña de 12 caracteres o más<input required type="password" name="password" autoComplete="new-password" minLength={12} maxLength={256}/></label>
    <label className="check"><input type="checkbox" required/><span>Acepto los <a href={termsUrl}>términos de uso</a> ({termsVersion}).</span></label>
    <button disabled={busy}>{busy?'Confirmando…':'Confirmar correo'}</button>
   </form>:<p>{!ready?'Preparando la verificación…':!termsUrl?'La verificación no está configurada.':<>Falta un enlace válido. <a href={intent==='creator'?'/registro?tipo=creador':'/registro'}>Solicita otro</a>.</>}</p>}
  <p role="alert">{error}</p>
 </section>;
}
