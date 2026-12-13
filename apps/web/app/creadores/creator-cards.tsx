import Image from 'next/image';
import type {VirtualCreator} from './catalog';
import {virtualCreators} from './catalog';
export function VirtualCreatorCards({creators=virtualCreators}:{creators?:readonly VirtualCreator[]}){
 if(!creators.length)return null;
 return <section className="virtual-creators" aria-label="Creadores virtuales"><div className="discover-heading"><h2>Creadores virtuales</h2><a className="more-link" href="/creadores">Ver todos</a></div>
 <div className="virtual-grid">{creators.map(c=><article key={c.handle} className={'virtual-card virtual-'+c.theme}>
  <a href={'/creadores/'+c.handle} className="virtual-photo"><Image src={c.photo} width={224} height={121} alt={'Retrato generado por IA de '+c.name} unoptimized/><span className="virtual-tag">Personaje IA</span></a>
  <div className="virtual-card-body"><h3><a href={'/creadores/'+c.handle}>{c.name}</a></h3><p className="virtual-handle">@{c.handle}</p><p className="virtual-category">{c.category}</p><p>{c.bio}</p><a className="virtual-link" href={'/creadores/'+c.handle}>Ver perfil de {c.name}</a></div>
 </article>)}</div></section>;
}
