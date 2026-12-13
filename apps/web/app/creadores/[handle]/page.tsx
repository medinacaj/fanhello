import Image from 'next/image';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {findVirtualCreator,virtualCreators} from '../catalog';
type Params={params:Promise<{handle:string}>};
export function generateStaticParams(){return virtualCreators.map(c=>({handle:c.handle}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const c=findVirtualCreator((await params).handle);return {title:c?c.name+' | FanHello':'Perfil no disponible | FanHello'};}
export default async function Page({params}:Params){
 const creator=findVirtualCreator((await params).handle);if(!creator)notFound();
 return <main id="main" className="explore virtual-profile"><a className="more-link" href="/creadores">Volver a creadores</a>
  <section className={'virtual-profile-header virtual-'+creator.theme}>
   <div className="virtual-profile-image"><Image src={creator.photo} width={224} height={121} alt={'Retrato generado por IA de '+creator.name} unoptimized/></div>
   <div className="virtual-profile-info"><p className="virtual-profile-label">CREADOR VIRTUAL · IA</p><h1>{creator.name}</h1><p className="virtual-handle">@{creator.handle}</p><p>{creator.bio}</p><div className="topic-links">{creator.topics.map(t=><a key={t} href={'/explorar?q='+encodeURIComponent(t)}>{t}</a>)}</div></div>
  </section>
  <section className="virtual-profile-posts"><div className="discover-heading"><h2>Publicaciones</h2></div><article className="virtual-editorial-post"><header><strong>{creator.name}</strong><span>Contenido editorial generado por IA</span></header><h3>{creator.title}</h3><p>{creator.caption}</p><Image src={creator.photo} width={224} height={121} alt={'Fotografía editorial de '+creator.name+' generada por IA'} unoptimized/></article></section>
  <p className="virtual-disclosure">Este perfil es un personaje virtual de FanHello, no una cuenta de una persona real. No admite cobros ni mensajes privados.</p>
 </main>;
}
