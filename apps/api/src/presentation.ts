// Fixture visibility is opt-in, independent of authentication and payment gates.
export function publicPresentation(env:Record<string,string|undefined>=process.env){
 const preview=env.CREATORHUB_PUBLIC_PREVIEW==='true';
 const fixtures=preview&&env.CREATORHUB_SHOW_FIXTURES==='true';
 return {preview,fixtures,restricted:preview&&!fixtures};
}
