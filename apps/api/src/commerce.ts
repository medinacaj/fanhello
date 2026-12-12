import {randomUUID} from 'node:crypto';
import type {Sql} from 'postgres';
import {splitSale,type Currency,type PaymentProvider} from '@creatorhub/payments/sandbox';
type Preview={id:string;title:string;creator:string;currency:Currency;amount:string};
type Purchase={id:string;currency:Currency;amount:string;provider:'SANDBOX'};
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function connectCommerce(sql:Sql,provider:PaymentProvider,commissionBps:number) {
 splitSale(1n,commissionBps);
 return {
  async catalog():Promise<Preview[]>{
   return sql<Preview[]>`SELECT p.id::text,p.title,c.handle AS creator,price.currency,price.amount_minor::text AS amount
    FROM posts p JOIN post_prices price ON price.post_id=p.id JOIN creator_profiles c ON c.id=p.creator_id
      JOIN users owner ON owner.id=c.user_id
    WHERE p.status='PUBLISHED' AND p.audience='PAID' AND p.published_at<=now()
     AND c.status='ACTIVE' AND owner.suspended_at IS NULL
    ORDER BY p.published_at DESC,p.id DESC LIMIT 30`;
  },
  async preview(postId:string):Promise<Preview|null>{
   if(!uuid.test(postId))return null;
   const [post]=await sql<Preview[]>`SELECT p.id::text,p.title,c.handle AS creator,price.currency,price.amount_minor::text AS amount
    FROM posts p JOIN post_prices price ON price.post_id=p.id JOIN creator_profiles c ON c.id=p.creator_id
     JOIN users owner ON owner.id=c.user_id
    WHERE p.id=${postId} AND p.status='PUBLISHED' AND p.audience='PAID' AND p.published_at<=now()
      AND c.status='ACTIVE' AND owner.suspended_at IS NULL`;
   return post??null;
  },
  async buy(buyerId:string,postId:string):Promise<Purchase|null>{
   if(!uuid.test(postId)||!uuid.test(buyerId))return null;
   return sql.begin(async tx=>{
    const [product]=await tx<{currency:Currency;amount:string}[]>`SELECT price.currency,price.amount_minor::text AS amount
     FROM posts p JOIN post_prices price ON price.post_id=p.id JOIN creator_profiles c ON c.id=p.creator_id
      JOIN users owner ON owner.id=c.user_id JOIN users buyer ON buyer.id=${buyerId}
     WHERE p.id=${postId} AND p.status='PUBLISHED' AND p.audience='PAID' AND p.published_at<=now()
       AND c.status='ACTIVE' AND owner.id<>buyer.id AND owner.suspended_at IS NULL
       AND buyer.suspended_at IS NULL AND buyer.email_verified_at IS NOT NULL FOR UPDATE OF p,price,c,owner,buyer`;
    if(!product)return null;
    const [previous]=await tx<Purchase[]>`SELECT id::text,currency,amount_minor::text AS amount,provider
     FROM purchases WHERE buyer_id=${buyerId} AND post_id=${postId}`;
    if(previous)return previous;
    const amount=BigInt(product.amount),reference=randomUUID();
    const receipt=await provider.capture({reference,currency:product.currency,amount});
    if(receipt.reference!==reference||receipt.currency!==product.currency||receipt.amount!==amount||receipt.provider!=='SANDBOX')throw new Error('sandbox_capture_mismatch');
    const [purchase]=await tx<Purchase[]>`INSERT INTO purchases(buyer_id,post_id,currency,amount_minor,provider,provider_reference)
     VALUES (${buyerId},${postId},${receipt.currency},${amount.toString()},${receipt.provider},${receipt.reference})
     RETURNING id::text,currency,amount_minor::text AS amount,provider`;
    const [entry]=await tx<{id:string}[]>`INSERT INTO ledger_entries(purchase_id) VALUES (${purchase.id}) RETURNING id::text`;
    const {commission,creatorNet}=splitSale(amount,commissionBps);
    const lines=[{entry_id:entry.id,account:'CLEARING',amount_minor:amount.toString()}];
    if(creatorNet>0n)lines.push({entry_id:entry.id,account:'CREATOR_PAYABLE',amount_minor:(-creatorNet).toString()});
    if(commission>0n)lines.push({entry_id:entry.id,account:'PLATFORM_REVENUE',amount_minor:(-commission).toString()});
    await tx`INSERT INTO ledger_lines ${tx(lines,'entry_id','account','amount_minor')}`;
    return purchase;
   });
  },
  async unlocked(viewerId:string,postId:string):Promise<{id:string;title:string;body:string}|null>{
   if(!uuid.test(postId)||!uuid.test(viewerId))return null;
   const [post]=await sql<{id:string;title:string;body:string}[]>`SELECT p.id::text,p.title,p.body
    FROM posts p JOIN creator_profiles c ON c.id=p.creator_id JOIN users owner ON owner.id=c.user_id
      JOIN users buyer ON buyer.id=${viewerId} JOIN purchases s ON s.post_id=p.id AND s.buyer_id=buyer.id
    WHERE p.id=${postId} AND p.status='PUBLISHED' AND p.audience='PAID' AND p.published_at<=now()
     AND c.status='ACTIVE' AND owner.suspended_at IS NULL AND buyer.suspended_at IS NULL
     AND buyer.email_verified_at IS NOT NULL AND s.provider='SANDBOX'`;
   return post??null;
  }
 };
}
