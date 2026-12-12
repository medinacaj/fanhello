'use client';
import {useEffect,useState} from 'react';
type Membership={state:string;plan:{amount:string;currency:string}};
const statusLabel:Record<string,string>={
 NOT_STARTED:'Aún no iniciaste una suscripción.',APPROVAL_PENDING:'Pendiente de aprobación en PayPal.',
 APPROVED:'Aprobada. PayPal aún no informa que esté activa.',ACTIVE:'Suscripción activa en PayPal Sandbox.',
 SUSPENDED:'Suspendida por PayPal.',CANCELLED:'Cancelada.',EXPIRED:'Vencida.',REVIEW_REQUIRED:'Hay un intento anterior que requiere revisión.',
};
export function MembershipCheckout(){
 const [data,setData]=useState<Membership|null>(null);
 const [state,setState]=useState<'loading'|'guest'|'error'|'ready'>('loading');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/auth/membership',{cache:'no-store',signal:controller.signal}).then(async r=>{
   if(r.status===401){setState('guest');return;}
   if(!r.ok){setState('error');return;}
   setData(await r.json() as Membership);setState('ready');
  }).catch(()=>{if(!controller.signal.aborted)setState('error');});
  return ()=>controller.abort();
 },[]);
 async function go(){
  if(busy)return;
  setBusy(true);setNotice('');
  try {
   const response=await fetch('/api/auth/membership/checkout',{method:'POST'});
   if(!response.ok){setNotice('PayPal no está disponible. Inténtalo de nuevo más tarde.');return;}
   const result=await response.json() as {url?:string;state?:string};
   if(result.url){window.location.assign(result.url);return;}
   if(result.state&&data)setData({...data,state:result.state});
  }catch{setNotice('No pudimos abrir PayPal. Inténtalo de nuevo.');}
  finally{setBusy(false);}
 }
 return <section className="state account" aria-label="Suscripción PayPal">
   {state==='loading'&&<p role="status">Consultando el plan mensual…</p>}
   {state==='guest'&&<p><a href="/ingresar">Inicia sesión</a> o <a href="/registro">crea tu cuenta</a> para abrir el pago.</p>}
   {state==='error'&&<p role="status">No pudimos consultar el plan. <a href="/membresia">Reintentar</a>.</p>}
   {state==='ready'&&data&&<>
     <h2>{data.plan.amount} {data.plan.currency} al mes</h2>
     <p>{statusLabel[data.state]??'Estado no disponible.'}</p>
     {['NOT_STARTED','APPROVAL_PENDING'].includes(data.state)&&<button type="button" disabled={busy} onClick={go}>{busy?'Abriendo PayPal…':'Continuar a PayPal Sandbox'}</button>}
   </>}
   <p role="status">{notice}</p>
 </section>;
}
