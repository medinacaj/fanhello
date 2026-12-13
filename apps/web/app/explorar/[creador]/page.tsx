import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {loadPublicFeed,loadPublicCreator} from '../../../server/public-feed';
import {PublicPosts} from '../../public-posts';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Publicaciones de un creador | FanHello'};

export default async function CreatorArchive({params}:{params:Promise<{creador:string}>}){
 const {creador}=await params;
 if(!/^[a-z0-9_]{3,32}$/.test(creador)) notFound();
 const result=await loadPublicCreator(creador);
 if(result.state==='missing')notFound();
 if(result.state!=='found')return <main id="main" className="explore"><h1>Perfil no disponible</h1><p role="status">No pudimos cargar el perfil. <a href={'/explorar/'+creador}>Volver a intentar</a>.</p></main>;
 const {profile}=result;
 const posts=await loadPublicFeed({limit:30,creator:creador});
 return <main id="main" className="explore">
   <header className="page-heading">
     <div><p className="home-label">ARCHIVO PÚBLICO</p><h1>@{creador}</h1>
     <h2>{profile.displayName}</h2>
     {profile.bio&&<p className="body">{profile.bio}</p>}</div>
     <a className="more-link" href="/explorar">Volver a Explorar</a>
   </header>
   <section aria-labelledby="archive-title"><div className="discover-heading"><h2 id="archive-title">Publicaciones de este creador</h2></div>
   <PublicPosts posts={posts} retry={'/explorar/'+creador}/></section>
 </main>;
}
