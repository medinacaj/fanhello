import Image from 'next/image';
import {readApi} from '../server/api';
import './home.css';

export const dynamic='force-dynamic';

type FeedPost={id:string;title:string;body:string;creator:string;publishedAt:string};
async function loadFeed():Promise<{items:FeedPost[]} | null> {
 try {
   const response=await readApi('/api/feed');
   if(!response.ok) return null;
   return await response.json() as {items:FeedPost[]};
 } catch {return null;}
}
const date=new Intl.DateTimeFormat('es',{dateStyle:'long',timeZone:'UTC'});
export default async function Home() {
 const feed=await loadFeed();
 return <main id="main" className="home">
   <section className="hero" aria-labelledby="title">
     <div className="hero-copy">
       <p className="home-label"><span aria-hidden="true" className="tiny-star"/> CREACIÓN INDEPENDIENTE</p>
       <h1 id="title">Más cerca de quienes crean.</h1>
       <p className="hero-description">Del primer borrador a la obra final. Descubre lo que comparten los creadores y conoce las historias detrás de su trabajo.</p>
       <a className="hero-cta" href="#publicaciones">Explorar publicaciones <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7l10 10M7 17h10V7"/></svg></a>
     </div>
     <div className="hero-art">
       <Image src="/atelier-star.webp" width={920} height={690} alt="" unoptimized preload />
       <span aria-hidden="true" className="art-index">01 / EL TALLER</span>
     </div>
   </section>
   <section id="publicaciones" className="discover" aria-labelledby="feed-title" tabIndex={-1}>
     <div className="discover-heading">
       <p className="home-label"><span aria-hidden="true" className="tiny-star"/> EXPLORA LA COMUNIDAD</p>
       <h2 id="feed-title">Publicaciones recientes</h2>
       <p>Ideas, avances y novedades, en palabras de sus creadores.</p>
     </div>
     {!feed ? <p className="state" role="status">No pudimos cargar las publicaciones. <a href="/">Volver a intentar</a>.</p> :
       feed.items.length===0 ? <p className="state">Todavía no hay publicaciones públicas.</p> :
       <div className="feed">{feed.items.map(p=><article className="story" key={p.id}>
         <header className="story-meta">
           <span className="story-avatar" aria-hidden="true">{p.creator.slice(0,1).toLocaleUpperCase('es') || '✦'}</span>
           <div><p className="story-author">@{p.creator}</p><time dateTime={p.publishedAt}>{date.format(new Date(p.publishedAt))}</time></div>
         </header>
         <h3>{p.title}</h3><p className="body">{p.body}</p>
       </article>)}</div>}
   </section>
 </main>;
}
