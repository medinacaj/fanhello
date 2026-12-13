import Image from 'next/image';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {findVirtualCreator,virtualCreators} from '../catalog';
type Params={params:Promise<{handle:string}>};
export function generateStaticParams(){return virtualCreators.map(c=>({handle:c.handle}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const c=findVirtualCreator((await params).handle);return {title:c?c.name+' | FanHello':'Perfil no disponible | FanHello'};}
export default async function Page({params}:Params){
 const creator=findVirtualCreator((await params).handle);if(!creator)notFound();
 return <main id="main" className={'explore virtual-profile editorial-profile virtual-'+creator.theme}><a className="more-link" href="/creadores">Volver a creadores</a>
  <section className={'virtual-profile-header virtual-'+creator.theme}>
   <div className="virtual-profile-image"><Image src={creator.photo} width={224} height={121} alt={'Retrato generado por IA de '+creator.name} unoptimized/></div>
   <div className="virtual-profile-info"><p className="virtual-profile-label">CREADOR VIRTUAL · IA</p><h1>{creator.name}</h1><p className="virtual-handle">@{creator.handle}</p><p>{creator.bio}</p><div className="topic-links">{creator.topics.map(t=><a key={t} href={'/explorar?q='+encodeURIComponent(t)}>{t}</a>)}</div><a className="editorial-count" href="#publicaciones">{creator.posts.length} publicaciones</a></div>
  </section>
  <section id="publicaciones" className="virtual-profile-posts" aria-labelledby="editorial-heading"><div className="discover-heading"><h2 id="editorial-heading">Publicaciones</h2><span className="editorial-total">{creator.posts.length} publicaciones</span></div>
  <div className="editorial-feed">{creator.posts.map(post=><article key={post.id} id={post.id} className="virtual-editorial-post">
   <header className="editorial-byline"><Image src={creator.photo} width={44} height={44} alt="" unoptimized/><div><strong>{creator.name}</strong><span>@{creator.handle} · Contenido editorial generado por IA</span></div><a className="editorial-topic" href={'/explorar?q='+encodeURIComponent(post.topic)}>{post.topic}</a></header>
   <h3>{post.title}</h3><p>{post.caption}</p>
   {post.photo&&<Image className="editorial-photo" src={post.photo} width={224} height={121} alt={'Fotografía editorial de '+creator.name+' generada por IA'} unoptimized/>}
   {post.highlight&&<div className="editorial-quote">{post.highlight}</div>}
   <footer className="editorial-actions"><a href={'/creadores/'+creator.handle+'#'+post.id}>Enlace a publicación</a></footer>
  </article>)}</div></section>
  <p className="virtual-disclosure">Este perfil es un personaje virtual de FanHello, no una cuenta de una persona real. No admite cobros ni mensajes privados.</p>
 </main>;
}
