import Image from 'next/image';
import {publicPresentation} from '@creatorhub/api/presentation';
import {loadPublicFeed} from '../server/public-feed';
import {PublicPosts} from './public-posts';
import {registrationAvailable} from './account-config';
import {VirtualCreatorCards} from './creadores/creator-cards';
import {virtualCreators} from './creadores/catalog';

export const dynamic='force-dynamic';
export default async function Home(){
 const {fixtures}=publicPresentation();
 const [posts,showRegistration]=await Promise.all([loadPublicFeed({limit:8}),registrationAvailable()]);
 const creators=[...new Set((posts??[]).map(post=>post.creator))];
 return <main id="main" className="social-home">
  <div className="social-feed-column">
   <header className="feed-header"><h1>Inicio</h1><p>Descubre lo que comparten los creadores.</p></header>
   <div className="social-welcome"><div><p className="welcome-kicker">FANHELLO</p><h2>Conecta con <span>quienes crean.</span></h2><p>Encuentra inspiración y descubre nuevas voces.</p><div className="welcome-links">{showRegistration?<a href="/registro" className="welcome-join">Únete a FanHello</a>:<a href="/explorar" className="welcome-join">Explorar publicaciones</a>}<a href="/creadores" className="welcome-discover">Descubrir creadores <span aria-hidden="true">→</span></a></div></div>
   {fixtures?<figure className="welcome-image"><Image src="/creadora-ugc.webp" width={920} height={690} alt="Retrato de una creadora ficticia en su estudio" unoptimized/><figcaption>Retrato generado · personaje ficticio</figcaption></figure>:<div className="welcome-portraits" aria-hidden="true">{virtualCreators.map(c=><div className={"welcome-portrait portrait-"+c.theme} key={c.handle}><Image src={c.photo} width={224} height={121} alt="" unoptimized/><span>{c.name}</span></div>)}</div>}</div>
   <form className="public-search home-search social-search" action="/explorar" method="get" role="search" aria-label="Buscar publicaciones"><label htmlFor="home-search">Encuentra creadores y contenido</label><div><input id="home-search" type="search" name="q" maxLength={80} placeholder="Nombre, tema o publicación"/><button className="hero-cta" type="submit">Buscar</button></div></form>
   {!fixtures&&<VirtualCreatorCards/>}
   <section id="publicaciones" className="community-feed" aria-labelledby="feed-title" tabIndex={-1}><div className="discover-heading feed-title-row"><h2 id="feed-title">Publicaciones recientes</h2><a className="more-link" href="/explorar">Ver todo</a></div>
    <PublicPosts posts={posts} empty="Aún no hay publicaciones disponibles."/>
   </section>
  </div>
  <aside className="social-right" aria-label="Descubrimiento y cuentas">
   <section className="social-card creators-card"><div className="discover-heading"><h2>Creadores recientes</h2></div>
    {posts===null?<p role="status">No pudimos cargar los perfiles. <a href="/">Reintentar</a>.</p>:creators.length===0?<p>Aún no hay creadores con publicaciones públicas.</p>:<ul className="creator-list">{creators.map(creator=><li key={creator}><a className="creator-link" href={'/explorar/'+encodeURIComponent(creator)}><span className="story-avatar" aria-hidden="true">{creator.slice(0,1).toLocaleUpperCase('es')}</span><span><strong>@{creator}</strong><small>Ver perfil</small></span><span className="creator-arrow" aria-hidden="true">→</span></a></li>)}</ul>}
    <a className="more-link" href="/explorar">Explorar comunidad</a>
   </section>
   <section className="social-card topic-card"><p className="section-eyebrow">EXPLORA</p><h2>Descubre temas</h2><div className="topic-links">{['Arte','Música','Fitness','Moda','Fotografía','Lifestyle'].map(topic=><a key={topic} href={'/explorar?q='+encodeURIComponent(topic)}>{topic}</a>)}</div><p>Busca publicaciones relacionadas con tus intereses.</p></section>
   <section className="social-card creator-card">{showRegistration?<><p className="section-eyebrow">CREA EN FANHELLO</p><h2>¿Eres creador?</h2><p>Conoce tu espacio para publicar.</p><a href="/registro?tipo=creador" className="welcome-secondary">Registrarme como creador</a></>:<><p className="section-eyebrow">DESCUBRE</p><h2>Conoce a los creadores</h2><p>Visita sus perfiles y descubre lo que comparten.</p><a href="/creadores" className="welcome-secondary">Explorar creadores</a></>}</section>
  </aside>
 </main>;
}
