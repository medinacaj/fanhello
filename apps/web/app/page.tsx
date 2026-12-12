export const dynamic='force-dynamic';
type FeedPost={id:string;title:string;body:string;creator:string;publishedAt:string};
async function loadFeed():Promise<{items:FeedPost[]} | null> {
 try {
   const origin=process.env.INTERNAL_API_ORIGIN ?? 'http://127.0.0.1:3001';
   const response=await fetch(new URL('/api/feed',origin),{cache:'no-store',signal:AbortSignal.timeout(4000)});
   if(!response.ok) return null;
   return await response.json() as {items:FeedPost[]};
 } catch {return null;}
}
const date=new Intl.DateTimeFormat('es',{dateStyle:'long',timeZone:'UTC'});
export default async function Home() {
 const feed=await loadFeed();
 return <main id="main">
   <section className="intro" aria-labelledby="title">
     <p className="eyebrow">CREACIÓN INDEPENDIENTE</p>
     <h1 id="title">Ideas que merecen su propio espacio.</h1>
     <p>Descubre lo que publican los creadores de esta comunidad.</p>
   </section>
   <section id="publicaciones" aria-labelledby="feed-title">
     <h2 id="feed-title">Publicaciones recientes</h2>
     {!feed ? <p className="state" role="status">No pudimos cargar las publicaciones. <a href="/">Volver a intentar</a>.</p> :
       feed.items.length===0 ? <p className="state">Todavía no hay publicaciones públicas.</p> :
       <div className="feed">{feed.items.map(p=><article key={p.id}>
         <p className="byline">@{p.creator} · <time dateTime={p.publishedAt}>{date.format(new Date(p.publishedAt))}</time></p>
         <h3>{p.title}</h3><p className="body">{p.body}</p>
       </article>)}</div>}
   </section>
 </main>;
}
