import type {FeedPost} from '@creatorhub/api/app';

const date=new Intl.DateTimeFormat('es',{dateStyle:'long',timeZone:'UTC'});
export function PublicPosts({posts,empty='Todavía no hay publicaciones públicas.',retry='/'}:{posts:FeedPost[]|null;empty?:string;retry?:string}){
 if(!posts) return <p className="state" role="status">No pudimos cargar las publicaciones. <a href={retry}>Volver a intentar</a>.</p>;
 if(posts.length===0) return <p className="state">{empty}</p>;
 return <div className="feed">{posts.map(p=><article className="story" key={p.id}>
   <header className="story-meta">
     <span className="story-avatar" aria-hidden="true">{p.creator.slice(0,1).toLocaleUpperCase('es') || '✦'}</span>
     <div><p className="story-author"><a href={'/explorar/'+encodeURIComponent(p.creator)}>@{p.creator}</a></p><time dateTime={p.publishedAt}>{date.format(new Date(p.publishedAt))}</time></div>
   </header>
   <h3>{p.title}</h3><p className="body">{p.body}</p>
 </article>)}</div>;
}
