'use client';
import {useEffect,useState,type FormEvent} from 'react';

type Candidate={id:string;version:string;displayName:string;handle:string;bio:string};
type View='loading'|'unauthenticated'|'denied'|'error'|'ready';
const endpoint='/api/auth/moderation/creators';

export function CreatorReviewQueue(){
 const [view,setView]=useState<View>('loading');
 const [items,setItems]=useState<Candidate[]>([]);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 useEffect(()=>{
  const controller=new AbortController();
  fetch(endpoint,{signal:controller.signal,cache:'no-store'}).then(async result=>{
   if(result.status===401){setView('unauthenticated');return;}
   if(result.status===403){setView('denied');return;}
   if(!result.ok){setView('error');return;}
   setItems((await result.json() as {items:Candidate[]}).items);
   setView('ready');
  }).catch(()=>{if(!controller.signal.aborted)setView('error');});
  return ()=>controller.abort();
 },[]);
 async function submit(e:FormEvent<HTMLFormElement>,item:Candidate){
  e.preventDefault();
  if(busy)return;
  const form=new FormData(e.currentTarget);
  const decision=form.get('decision');
  const reason=String(form.get('reason')??'').trim();
  if(decision==='REJECTED'&&!reason){setNotice('Indica el motivo que verá el creador.');return;}
  setBusy(true);setNotice('');
  try{
   const result=await fetch(endpoint+'/'+encodeURIComponent(item.id)+'/review',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({decision,reason,version:item.version})
   });
   if(result.status===401){setView('unauthenticated');return;}
   if(result.status===403){setView('denied');return;}
   if(result.status===409){setNotice('La solicitud ya no está pendiente. Recarga para consultar la cola actual.');return;}
   if(!result.ok){setNotice('No se pudo guardar. Inténtalo de nuevo.');return;}
   setItems(rows=>rows.filter(row=>row.id!==item.id));
   setNotice(decision==='ACTIVE'?'Perfil aprobado.':'Solicitud rechazada. El motivo aparecerá en el estudio del creador.');
  }catch{setNotice('No hay conexión. Inténtalo de nuevo.');}
  finally{setBusy(false);}
 }
 if(view==='loading')return <p role="status">Cargando solicitudes…</p>;
 if(view==='unauthenticated')return <p><a href="/ingresar">Inicia sesión</a> con una cuenta de moderación.</p>;
 if(view==='denied')return <p>No tienes permisos de moderación.</p>;
 if(view==='error')return <p role="status">No se pudo cargar la cola. <a href="/moderacion">Reintentar</a>.</p>;
 return <section aria-labelledby="pending-title">
  <h2 id="pending-title">Solicitudes pendientes</h2>
  <p role="status" tabIndex={0}>{notice||(!items.length?'No hay solicitudes pendientes.':'')}</p>
  <div className="feed">{items.map(item=><article key={item.id} className="account state">
   <h3>{item.displayName}</h3><p>@{item.handle}</p>{item.bio&&<p className="body">{item.bio}</p>}
   <form onSubmit={e=>submit(e,item)}>
    <label>Decisión<select name="decision" defaultValue="" required disabled={busy}>
     <option value="" disabled>Elige una decisión</option><option value="ACTIVE">Aprobar</option><option value="REJECTED">Rechazar</option>
    </select></label>
    <label>Motivo (obligatorio al rechazar)<textarea name="reason" maxLength={500} rows={3} disabled={busy}/></label>
    <button type="submit" disabled={busy}>Guardar decisión</button>
   </form>
  </article>)}</div>
 </section>;
}
