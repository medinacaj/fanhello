import Image from 'next/image';
import type {VirtualCreator} from './catalog';
import {virtualCreators} from './catalog';
export function VirtualCreatorCards({creators=virtualCreators}:{creators?:readonly VirtualCreator[]}){
 if(!creators.length)return null;
 return <section className="virtual-creators" aria-label="Creadores virtuales"><div className="discover-heading"><h2>Creadores virtuales</h2><a className="more-link" href="/creadores">Ver todos</a></div>
 <div className="virtual-grid">{creators.map(c=><article key={c.handle} className={'virtual-card virtual-'+c.theme}>
  <a href={'/creadores/'+c.handle} className="virtual-photo"><Image src={c.photo} width={224} height={121} alt={'Retrato generado por IA de '+c.name} unoptimized/></a>
  <div className="virtual-card-body"><div className="creator-identity"><div><h3><a href={'/creadores/'+c.handle}>{c.name}</a></h3><p className="virtual-handle">@{c.handle}</p></div><span className="creator-theme-dot" aria-hidden="true"/></div><p className="virtual-category">{c.category}</p><p>{c.bio}</p><p className="creator-post-count">{c.posts.length} publicaciones</p><a className="virtual-link" href={'/creadores/'+c.handle}>Ver perfil de {c.name} <span aria-hidden="true">→</span></a></div>
 </article>)}</div></section>;
}
