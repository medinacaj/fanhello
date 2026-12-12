import Image from 'next/image';
import {loadPublicFeed} from '../server/public-feed';
import {PublicPosts} from './public-posts';

export const dynamic='force-dynamic';

export default async function Home(){
 const posts=await loadPublicFeed({limit:8});
 return <main id="main" className="home">
   <header className="page-heading">
     <div><p className="home-label">COMUNIDAD CREATIVA</p><h1>Descubre creadores</h1>
     <p>Conoce a quienes publican y mira cómo trabajan.</p></div>
     <a className="hero-cta" href="#publicaciones">Explorar publicaciones <span aria-hidden="true">↓</span></a>
   </header>
   <div className="home-grid">
     <figure className="ugc-feature">
       <Image src="/creadora-ugc.webp" width={920} height={690} alt="Retrato de una creadora ficticia en su estudio" unoptimized preload />
       <figcaption>Retrato generado · personaje ficticio</figcaption>
     </figure>
     <section id="publicaciones" className="discover" aria-labelledby="feed-title" tabIndex={-1}>
       <div className="discover-heading"><h2 id="feed-title">Publicaciones recientes</h2><a className="more-link" href="/explorar">Ver todo</a></div>
       <PublicPosts posts={posts}/>
     </section>
   </div>
 </main>;
}
