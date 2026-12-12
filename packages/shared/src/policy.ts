export type PostPolicy = {
  id: string;
  ownerId: string;
  audience: 'PUBLIC' | 'FOLLOWERS' | 'TIER' | 'PAID';
  published: boolean;
  creatorSuspended: boolean;
  tierId?: string | null;
};
export type ViewerEvidence = {
  id: string;
  blocked: boolean;
  follows: boolean;
  isSuspended: boolean;
  purchases: readonly string[];
  tierIds: readonly string[];
};
// Evidence must originate from live, object-scoped server data, never a request payload.
export function hasPostAccess(post: PostPolicy, viewer: ViewerEvidence | null): boolean {
  if (post.creatorSuspended || viewer?.isSuspended || viewer?.blocked) return false;
  if (viewer?.id === post.ownerId) return true;
  if (!post.published) return false;
  if (post.audience === 'PUBLIC') return true;
  if (!viewer) return false;
  switch (post.audience) {
    case 'FOLLOWERS': return viewer.follows;
    case 'TIER': return Boolean(post.tierId && viewer.tierIds.includes(post.tierId));
    case 'PAID': return viewer.purchases.includes(post.id);
    default: return false;
  }
}
export function paymentMode(environment: string | undefined, requested: string | undefined): 'disabled' | 'sandbox' {
  return (environment === 'development' || environment === 'test') && requested === 'sandbox' ? 'sandbox' : 'disabled';
}
