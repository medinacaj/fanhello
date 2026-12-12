import postgres from 'postgres';
import type { FeedPost, Repository } from './app.ts';
export function connectDatabase(url:string): Repository & {close(): Promise<void>; sql:ReturnType<typeof postgres>} {
  const sql=postgres(url,{max:8,connect_timeout:4,idle_timeout:30});
  return {
    sql,
    async ready() {
      const [row]=await sql<{healthy:boolean}[]>`SELECT
        to_regclass('public.posts') IS NOT NULL
        AND to_regclass('public.creator_profiles') IS NOT NULL AS healthy`;
      return Boolean(row?.healthy);
    },
    async listPublicPosts(limit,filters={}) {
      return sql<FeedPost[]>`SELECT p.id::text AS id,p.title,p.body,c.handle AS creator,
        to_char(p.published_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "publishedAt"
        FROM posts p JOIN creator_profiles c ON p.creator_id=c.id JOIN users u ON u.id=c.user_id
        WHERE p.audience='PUBLIC' AND p.status='PUBLISHED' AND p.published_at <= now()
          AND c.status='ACTIVE' AND u.suspended_at IS NULL
          ${filters.creator ? sql`AND c.handle=${filters.creator}` : sql``}
          ${filters.q ? sql`AND strpos(lower(concat_ws(' ',p.title,p.body,c.handle)),lower(${filters.q}))>0` : sql``}
        ORDER BY p.published_at DESC,p.id DESC LIMIT ${limit}`;
    },
    close:()=>sql.end({timeout:3})
  };
}
