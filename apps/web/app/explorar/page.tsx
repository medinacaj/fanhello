import type {Metadata} from 'next';
import {loadPublicFeed} from '../../server/public-feed';
import {PublicPosts} from '../public-posts';
import {publicPresentation} from '@creatorhub/api/presentation';
import {VirtualCreatorCards} from '../creadores/creator-cards';
import {searchVirtualCreators} from '../creadores/catalog';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Explorar publicaciones | FanHello'};

export default async function Explore({searchParams}:{searchParams:Promise<{q?:string|string[]}>}){
 const raw=(await searchParams).q;
 const query=typeof raw==='string'?raw.trim().slice(0,80):'';
 const posts=await loadPublicFeed({limit:30,q:query});
 return <main id="main" className="explore">
   <header className="page-heading"><div><p className="home-label">EXPLORAR</p><h1>Publicaciones</h1>
   <p>Busca en títulos, textos y nombres de usuario.</p></div></header>
   <form className="public-search" action="/explorar" method="get" role="search" aria-label="Buscar publicaciones">
     <label htmlFor="post-search">Busca por tema o creador</label>
     <div><input id="post-search" type="search" name="q" defaultValue={query} maxLength={80} placeholder="Por ejemplo: boceto"/><button className="hero-cta" type="submit">Buscar</button></div>
   </form>
   {!publicPresentation().fixtures&&<VirtualCreatorCards creators={searchVirtualCreators(query)}/>}
   <section aria-labelledby="results-title">
     <div className="discover-heading"><h2 id="results-title">{query?'Resultados':'Publicaciones recientes'}</h2>
     {query&&<a className="more-link" href="/explorar">Limpiar búsqueda</a>}</div>
     <PublicPosts posts={posts} empty={query?'No encontramos publicaciones con ese término.':'Todavía no hay publicaciones públicas.'} retry={query?'/explorar?q='+encodeURIComponent(query):'/explorar'}/>
   </section>
 </main>;
}
