import Image from 'next/image';
import {publicPresentation} from '@creatorhub/api/presentation';
import {loadPublicFeed} from '../server/public-feed';
import {PublicPosts} from './public-posts';
import {SocialIcon} from './social-nav';

export const dynamic='force-dynamic';
export default async function Home(){
 const {fixtures}=publicPresentation();
 const posts=await loadPublicFeed({limit:8});
 const creators=[...new Set((posts??[]).map(post=>post.creator))];
 return <main id="main" className="social-home">
  <div className="social-feed-column">
   <header className="feed-header"><p className="home-label">TU COMUNIDAD</p><h1>Inicio</h1><p>Descubre lo que comparten los creadores.</p></header>
   <div className="social-welcome"><div><p className="welcome-kicker">FANHELLO</p><h2>Conecta con quienes crean.</h2><p>Encuentra inspiración y descubre nuevas voces.</p><a href="/registro" className="welcome-join">Únete a FanHello</a></div>
   {fixtures?<figure className="welcome-image"><Image src="/creadora-ugc.webp" width={920} height={690} alt="Retrato de una creadora ficticia en su estudio" unoptimized/><figcaption>Retrato generado · personaje ficticio</figcaption></figure>:<div className="social-art" aria-hidden="true"><span>✦</span><span>hello.</span></div>}</div>
   <form className="public-search home-search social-search" action="/explorar" method="get" role="search" aria-label="Buscar publicaciones"><label htmlFor="home-search">Encuentra creadores y contenido</label><div><input id="home-search" type="search" name="q" maxLength={80} placeholder="Nombre, tema o publicación"/><button className="hero-cta" type="submit">Buscar</button></div></form>
   <section className="compose-entry" aria-label="Crear publicación"><div className="compose-icon"><SocialIcon name="create"/></div><div><h2>Comparte algo con tu comunidad</h2><p>Abre tu estudio de creación.</p></div><a className="compose-action" href="/creador">Crear</a></section>
   <section id="publicaciones" className="community-feed" aria-labelledby="feed-title" tabIndex={-1}><div className="discover-heading feed-title-row"><h2 id="feed-title">Publicaciones recientes</h2><a className="more-link" href="/explorar">Ver todo</a></div>
    <PublicPosts posts={posts} empty="Aún no hay publicaciones disponibles."/>
   </section>
  </div>
  <aside className="social-right" aria-label="Descubrimiento y cuentas">
   <section className="social-card join-card"><span className="join-icon"><SocialIcon name="people"/></span><h2>Tu comunidad empieza aquí</h2><p>Conoce FanHello y encuentra tu espacio.</p><a className="hero-cta" href="/registro">Crear cuenta</a><a className="join-login" href="/ingresar">Iniciar sesión</a></section>
   <section className="social-card creators-card"><div className="discover-heading"><h2>Creadores recientes</h2></div>
    {posts===null?<p role="status">No pudimos cargar los perfiles. <a href="/">Reintentar</a>.</p>:creators.length===0?<p>Aún no hay creadores con publicaciones públicas.</p>:<ul className="creator-list">{creators.map(creator=><li key={creator}><a className="creator-link" href={'/explorar/'+encodeURIComponent(creator)}><span className="story-avatar" aria-hidden="true">{creator.slice(0,1).toLocaleUpperCase('es')}</span><span><strong>@{creator}</strong><small>Ver perfil</small></span><span className="creator-arrow" aria-hidden="true">→</span></a></li>)}</ul>}
    <a className="more-link" href="/explorar">Explorar comunidad</a>
   </section>
   <section className="social-card topic-card"><h2>Descubre temas</h2><div className="topic-links">{['Arte','Música','Fitness','Moda','Fotografía','Lifestyle'].map(topic=><a key={topic} href={'/explorar?q='+encodeURIComponent(topic)}>{topic}</a>)}</div><p>Busca publicaciones relacionadas con tus intereses.</p></section>
   <section className="social-card creator-card"><h2>¿Eres creador?</h2><p>Conoce tu espacio para publicar.</p><a href="/creador" className="welcome-secondary">Estudio de creación</a></section>
  </aside>
 </main>;
}
