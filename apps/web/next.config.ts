import type {NextConfig} from 'next';
const internal=(process.env.INTERNAL_API_ORIGIN ?? 'http://127.0.0.1:3001').replace(/\/$/,'');
const embedded=process.env.CREATORHUB_EMBEDDED_API==='true'||process.env.VERCEL==='1';
const config:NextConfig={
 transpilePackages:['@creatorhub/api','@creatorhub/auth','@creatorhub/shared','@creatorhub/payments'],
 async rewrites(){return {beforeFiles:embedded?[]:[{source:'/api/:path*',destination:internal+'/api/:path*'}]};}
};
export default config;
