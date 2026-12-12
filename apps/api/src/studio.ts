import type {Sql} from 'postgres';
type CreatorProfile={id:string;handle:string;displayName:string;bio:string;status:'DRAFT'|'ACTIVE'|'SUSPENDED'};
type StudioDraft={id:string;title:string;body:string;status:'DRAFT'|'PUBLISHED';audience:'PUBLIC'|'PAID'};
export type ProfileInput={handle:string;displayName:string;bio:string};
export type DraftInput={title:string;body:string};
export type SandboxPrice={currency:'CLP'|'USD';amount:string};
type Decision='ACTIVE'|'SUSPENDED';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function connectStudio(sql:Sql) {
 return {
  async mine(userId:string) {
   const [profile]=await sql<CreatorProfile[]>`SELECT c.id::text,c.handle,c.display_name AS "displayName",c.bio,c.status
    FROM creator_profiles c JOIN users u ON c.user_id=u.id
    WHERE c.user_id=${userId} AND u.suspended_at IS NULL AND u.email_verified_at IS NOT NULL`;
   return profile ?? null;
  },
  async request(userId:string,input:ProfileInput) {
   const [profile]=await sql<CreatorProfile[]>`INSERT INTO creator_profiles (user_id,handle,display_name,bio)
    SELECT id,${input.handle},${input.displayName},${input.bio} FROM users
    WHERE id=${userId} AND suspended_at IS NULL AND email_verified_at IS NOT NULL
    ON CONFLICT DO NOTHING RETURNING id::text,handle,display_name AS "displayName",bio,status`;
   return profile ?? null;
  },
  async review(reviewerId:string,creatorId:string,decision:Decision):Promise<boolean> {
   if(!uuid.test(creatorId)||!uuid.test(reviewerId)||!['ACTIVE','SUSPENDED'].includes(decision))return false;
   return sql.begin(async(tx)=>{
    const allowed=await tx`SELECT 1 FROM users u JOIN user_roles r ON r.user_id=u.id
     WHERE u.id=${reviewerId} AND u.suspended_at IS NULL AND u.email_verified_at IS NOT NULL
      AND r.role IN ('MODERATOR','ADMIN','SUPERADMIN') FOR UPDATE OF u,r`;
    if(!allowed.length)return false;
    const [changed]=await tx`UPDATE creator_profiles SET status=${decision}::creator_status
     WHERE id=${creatorId} AND user_id<>${reviewerId} AND status<>${decision}::creator_status
     RETURNING id`;
    if(!changed)return false;
    await tx`INSERT INTO creator_review_log (creator_id,reviewer_id,decision)
     VALUES (${creatorId},${reviewerId},${decision})`;
    return true;
   });
  },
  async posts(userId:string,allowPaid=false) {
   return sql<StudioDraft[]>`SELECT p.id::text,p.title,p.body,p.status,p.audience
    FROM posts p JOIN creator_profiles c ON p.creator_id=c.id JOIN users u ON c.user_id=u.id
    WHERE c.user_id=${userId} AND u.suspended_at IS NULL AND u.email_verified_at IS NOT NULL
      AND (p.audience='PUBLIC' OR (${allowPaid} AND p.audience='PAID')) AND p.status IN ('DRAFT','PUBLISHED')
    ORDER BY p.created_at DESC,p.id DESC LIMIT 50`;
  },
  async draft(userId:string,input:DraftInput,price?:SandboxPrice) {
   if(price&&(!['CLP','USD'].includes(price.currency)||!/^[1-9][0-9]{0,9}$/.test(price.amount)||BigInt(price.amount)>1_000_000_000n))return null;
   return sql.begin(async tx=>{
    const [post]=await tx<StudioDraft[]>`WITH eligible AS (
     SELECT c.id FROM creator_profiles c JOIN users u ON u.id=c.user_id
      WHERE c.user_id=${userId} AND c.status='ACTIVE' AND u.email_verified_at IS NOT NULL
       AND u.suspended_at IS NULL FOR UPDATE OF c,u
    ) INSERT INTO posts (creator_id,title,body,audience)
    SELECT id,${input.title},${input.body},${price?'PAID':'PUBLIC'}::post_audience FROM eligible
    RETURNING id::text,title,body,status,audience`;
    if(post&&price)await tx`INSERT INTO post_prices(post_id,currency,amount_minor)
      VALUES (${post.id},${price.currency},${price.amount})`;
    return post??null;
   });
  },
  async publish(ownerId:string,postId:string,allowPaid=false):Promise<boolean> {
   if(!uuid.test(postId))return false;
   const rows=await sql`WITH eligible AS (
     SELECT c.id FROM creator_profiles c JOIN users u ON u.id=c.user_id
      WHERE c.user_id=${ownerId} AND c.status='ACTIVE' AND u.email_verified_at IS NOT NULL
       AND u.suspended_at IS NULL FOR UPDATE OF c,u
    ) UPDATE posts p SET status='PUBLISHED',published_at=now()
    FROM eligible e WHERE p.creator_id=e.id AND p.id=${postId} AND p.status='DRAFT'
      AND (p.audience='PUBLIC' OR (${allowPaid} AND p.audience='PAID' AND EXISTS(SELECT 1 FROM post_prices price WHERE price.post_id=p.id))) RETURNING p.id`;
   return rows.length===1;
  }
 };
}
