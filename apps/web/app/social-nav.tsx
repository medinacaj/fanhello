'use client';
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';

type SymbolName='home'|'search'|'people'|'person'|'create'|'login'|'star'|'feed';
const paths:Record<SymbolName,ReactNode>={
 home:<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 people:<><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/></>,
 person:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 create:<><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/></>,
 login:<><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7M3 12h13m-5-5 5 5-5 5"/></>,
 star:<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>,
 feed:<><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 8h10M7 12h10M7 16h6"/></>
};
export function SocialIcon({name}:{name:SymbolName}){return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;}
export function SocialNav({accounts}:{accounts:boolean}){
 const path=usePathname();
 const links:{href:string;label:string;icon:SymbolName}[]=[{href:'/',label:'Inicio',icon:'home'},{href:'/explorar',label:'Explorar',icon:'search'},{href:'/creadores',label:'Creadores',icon:'people'},{href:'/comunidad',label:'Comunidad',icon:'people'},{href:'/creador',label:'Soy creador',icon:'create'},{href:'/membresia',label:'Membresía',icon:'star'},{href:'/ingresar',label:accounts?'Mi cuenta':'Iniciar sesión',icon:'person'}];
 return <aside className="social-rail"><nav aria-label="Principal">{links.map(l=>{
  const active=l.href==='/'?path==='/':path===l.href||path.startsWith(l.href+'/');
  return <a key={l.href} href={l.href} aria-current={active?'page':undefined} className={active?'nav-active':undefined}><SocialIcon name={l.icon}/><span>{l.label}</span></a>;
 })}</nav><a className="rail-create" href="/registro"><SocialIcon name="person"/>Crear cuenta</a></aside>;
}
export function MobileNav(){const path=usePathname();const links:{href:string;label:string;icon:SymbolName}[]=[{href:'/',label:'Inicio',icon:'home'},{href:'/explorar',label:'Explorar',icon:'search'},{href:'/creador',label:'Crear',icon:'create'},{href:'/comunidad',label:'Comunidad',icon:'people'},{href:'/ingresar',label:'Cuenta',icon:'person'}];return <nav className="mobile-nav" aria-label="Navegación móvil">{links.map(l=><a key={l.href} href={l.href} aria-current={(l.href==='/'?path==='/':path===l.href||path.startsWith(l.href+'/'))?'page':undefined}><SocialIcon name={l.icon}/><span>{l.label}</span></a>)}</nav>;}
