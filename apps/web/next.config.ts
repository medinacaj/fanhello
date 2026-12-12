import type {NextConfig} from 'next';
const internal=(process.env.INTERNAL_API_ORIGIN ?? 'http://127.0.0.1:3001').replace(/\/$/,'');
const config:NextConfig={
 async rewrites(){return [{source:'/api/:path*',destination:internal+'/api/:path*'}];}
};
export default config;
