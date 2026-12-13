import Image from 'next/image';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {MemberPreview} from '../member-preview';
import {findVirtualCreator,virtualCreators} from '../catalog';
type Params={params:Promise<{handle:string}>};
export function generateStaticParams(){return virtualCreators.map(c=>({handle:c.handle}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const c=findVirtualCreator((await params).handle);return {title:c?c.name+' | FanHello':'Perfil no disponible | FanHello'};}
export default async function Page({params}:Params){
 const creator=findVirtualCreator((await params).handle);if(!creator)notFound();
 const photos=creator.posts.filter(post=>post.photo);
 return <main id="main" className={'explore virtual-profile editorial-profile virtual-'+creator.theme}><a className="more-link" href="/creadores">Volver a creadores</a>
  <section className={'virtual-profile-header virtual-'+creator.theme}>
   <div className="virtual-profile-image"><Image src={creator.photo} width={224} height={121} alt={'Retrato generado por IA de '+creator.name} unoptimized/></div>
   <div className="virtual-profile-info"><p className="virtual-profile-label">CREADOR VIRTUAL · IA</p><h1>{creator.name}</h1><p className="virtual-handle">@{creator.handle}</p><p>{creator.bio}</p><div className="topic-links">{creator.topics.map(t=><a key={t} href={'/explorar?q='+encodeURIComponent(t)}>{t}</a>)}</div><div className="profile-totals"><a className="editorial-count" href="#publicaciones">{creator.posts.length} publicaciones</a><a className="editorial-count" href="#galeria">{photos.length} fotografías</a></div></div>
  </section>
  <nav className="profile-section-nav" aria-label="Secciones del perfil"><a href="#publicaciones">Publicaciones</a><a href="#galeria">Galería</a><a href="#acerca">Acerca de</a></nav>
  <section id="galeria" className="creator-gallery" aria-labelledby="gallery-heading"><div className="discover-heading"><h2 id="gallery-heading">Galería</h2><span className="editorial-total">{photos.length} fotografías</span></div><div className="creator-gallery-grid">{photos.map(post=><a className="gallery-tile" key={post.id} href={'#'+post.id}><Image src={post.photo!} width={post.photoWidth??224} height={post.photoHeight??121} alt={post.title} unoptimized/><span>{post.title}</span></a>)}</div></section>
  <section id="publicaciones" className="virtual-profile-posts" aria-labelledby="editorial-heading"><div className="discover-heading"><h2 id="editorial-heading">Publicaciones</h2><span className="editorial-total">{creator.posts.length} publicaciones</span></div>
  <div className="editorial-feed">{creator.posts.map(post=><article key={post.id} id={post.id} className="virtual-editorial-post">
   <header className="editorial-byline"><Image src={creator.photo} width={44} height={44} alt="" unoptimized/><div><strong>{creator.name}</strong><span>@{creator.handle} · Contenido editorial generado por IA</span></div><a className="editorial-topic" href={'/explorar?q='+encodeURIComponent(post.topic)}>{post.topic}</a></header>
   <h3>{post.title}</h3>
   {post.membersOnly&&post.memberPreviewPhoto&&<div className="editorial-member-media">
    <Image src={post.memberPreviewPhoto} alt="" fill sizes="(max-width: 768px) 100vw, 576px" unoptimized/>
    <span className="editorial-member-preview-label">Vista previa</span>
    <div className="editorial-member-lock">
     <span className="editorial-member-icon"><svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/></svg></span>
     <span className="editorial-member-badge">Exclusivo para suscriptores</span>
    </div>
   </div>}
   <p>{post.caption}</p>
   {post.membersOnly&&<MemberPreview handle={creator.handle} postId={post.id}/>}
   {post.photo&&<Image className="editorial-photo" src={post.photo} width={post.photoWidth??224} height={post.photoHeight??121} alt={'Fotografía editorial de '+creator.name+' generada por IA'} unoptimized/>}
   {post.highlight&&<div className="editorial-quote">{post.highlight}</div>}
  </article>)}</div></section>
  <section id="acerca" className="profile-about" aria-labelledby="about-heading"><h2 id="about-heading">Acerca de {creator.name}</h2><p>{creator.bio}</p><p className="virtual-disclosure">Este perfil es un personaje virtual de FanHello, no una cuenta de una persona real. No admite cobros ni mensajes privados.</p><a href="/creadores">Descubrir otros creadores</a></section>
 </main>;
}
