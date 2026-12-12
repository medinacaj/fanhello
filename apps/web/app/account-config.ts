import {notFound} from 'next/navigation';
export async function getAccountConfig():Promise<{termsVersion:string;termsUrl:string|null;sandbox:boolean}> {
 const origin=process.env.INTERNAL_API_ORIGIN ?? 'http://127.0.0.1:3001';
 const response=await fetch(new URL('/api/auth/config',origin),{cache:'no-store',signal:AbortSignal.timeout(4000)});
 if(response.status===404) notFound();
 if(!response.ok) throw new Error('Account settings unavailable');
 return response.json() as Promise<{termsVersion:string;termsUrl:string|null;sandbox:boolean}>;
}
