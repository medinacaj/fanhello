import Image from 'next/image';
import {publicPresentation} from '@creatorhub/api/presentation';
import {loadPublicFeed} from '../server/public-feed';
import {PublicPosts} from './public-posts';

export const dynamic='force-dynamic';

export default async function Home(){
 const {fixtures,restricted}=publicPresentation();
 const posts=await loadPublicFeed({limit:8});
 const creators=[...new Set((posts??[]).map(post=>post.creator))];
 return <main id="main" className="home">
   <section className="welcome" aria-labelledby="welcome-title">
     <div className="welcome-copy">
       <p className="home-label">TU COMUNIDAD CREATIVA</p>
       <h1 id="welcome-title">Conecta con quienes crean.</h1>
       <p>Descubre nuevas voces, conoce sus historias y explora lo que comparten en FanHello.</p>
       <div className="welcome-actions">
         <a className="hero-cta" href="#publicaciones">Explorar publicaciones <span aria-hidden="true">↓</span></a>
         <a className="welcome-secondary" href="/comunidad">Cómo funciona</a>
       </div>
       <form className="public-search home-search" action="/explorar" method="get" role="search" aria-label="Buscar en FanHello">
         <label htmlFor="home-search">Encuentra creadores y contenido</label>
         <div><input id="home-search" type="search" name="q" maxLength={80} placeholder="Nombre, tema o publicación"/><button className="hero-cta" type="submit">Buscar</button></div>
       </form>
     </div>
     {fixtures?<figure className="welcome-image">
       <Image src="/creadora-ugc.webp" width={920} height={690} alt="Retrato de una creadora ficticia en su estudio" unoptimized preload />
       <figcaption>Retrato generado · personaje ficticio</figcaption>
     </figure>:<div className="brand-visual" aria-hidden="true"><span className="visual-orbit orbit-one"/><span className="visual-orbit orbit-two"/><div className="visual-wordmark"><span>Fan</span><strong>Hello.</strong></div><span className="visual-tag">CREATIVIDAD · COMUNIDAD</span></div>}
   </section>
   <div className="community-grid">
     <section id="publicaciones" className="community-feed" aria-labelledby="feed-title" tabIndex={-1}>
       <div className="discover-heading"><h2 id="feed-title">Publicaciones recientes</h2><a className="more-link" href="/explorar">Ver todo</a></div>
       <PublicPosts posts={posts} empty="Aún no hay publicaciones disponibles."/>
     </section>
     <aside className="community-sidebar" aria-labelledby="creators-title">
       <div className="discover-heading"><h2 id="creators-title">Creadores recientes</h2></div>
       <p className="sidebar-description">Encuentra a los creadores que comparten contenido público.</p>
       {posts===null?<p role="status">No pudimos cargar los perfiles. <a href="/">Reintentar</a>.</p>:creators.length===0?<p>Todavía no hay creadores con publicaciones públicas.</p>:<ul className="creator-list">{creators.map(creator=><li key={creator}><a className="creator-link" href={'/explorar/'+encodeURIComponent(creator)}><span className="story-avatar" aria-hidden="true">{creator.slice(0,1).toLocaleUpperCase('es')}</span><span><strong>@{creator}</strong><small>Ver perfil</small></span><span className="creator-arrow" aria-hidden="true">→</span></a></li>)}</ul>}
     </aside>
   </div>
   <section className="community-info" aria-label="Acerca de FanHello"><div><h2>Una comunidad para crear y descubrir</h2><p>Explora publicaciones abiertas, conoce a sus autores y encuentra contenido de tu interés.</p></div><div><h2>Tu espacio en FanHello</h2><p>{restricted?"La apertura de cuentas y membresías aún no está disponible.":"Consulta cómo funciona la comunidad y las opciones de participación."}</p><a className="more-link" href="/comunidad">Conoce FanHello</a></div></section>
 </main>;
}
