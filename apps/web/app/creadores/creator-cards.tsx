import Image from 'next/image';
import type {VirtualCreator} from './catalog';
import {virtualCreators} from './catalog';

export function VirtualCreatorCards({creators=virtualCreators,showDirectoryLink=true}:{creators?:readonly VirtualCreator[];showDirectoryLink?:boolean}) {
 if (!creators.length) return null;
 return <section className="virtual-creators" aria-label="Creadores virtuales">
  <div className="discover-heading"><h2>Creadores virtuales</h2>{showDirectoryLink && <a className="more-link" href="/creadores">Ver todos</a>}</div>
  <div className="virtual-grid">{creators.map(c => {
   const profileHref = '/creadores/' + encodeURIComponent(c.handle);
   return <article key={c.handle} className={'virtual-card virtual-'+c.theme}>
    <a href={profileHref} className="virtual-photo" aria-label={'Abrir perfil de '+c.name}>
     <Image src={c.photo} width={224} height={121} alt={'Retrato generado por IA de '+c.name} unoptimized/>
    </a>
    <div className="virtual-card-body">
     <div className="creator-identity">
      <a href={profileHref} className="creator-identity-link">
       <h3>{c.name}</h3>
       <p className="virtual-handle">@{c.handle}</p>
      </a>
      <span className="creator-theme-dot" aria-hidden="true"/>
     </div>
     <p className="virtual-category">{c.category}</p><p>{c.bio}</p><p className="creator-post-count">{c.posts.length} publicaciones</p>
    </div>
   </article>;
  })}</div>
 </section>;
}
