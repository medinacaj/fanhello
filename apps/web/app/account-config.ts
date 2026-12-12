import {notFound} from 'next/navigation';
import {readApi} from '../server/api';
export async function getAccountConfig():Promise<{termsVersion:string;termsUrl:string|null;sandbox:boolean;paypalSandbox?:boolean}> {
 const response=await readApi('/api/auth/config');
 if(response.status===404) notFound();
 if(!response.ok) throw new Error('Account settings unavailable');
 return response.json() as Promise<{termsVersion:string;termsUrl:string|null;sandbox:boolean;paypalSandbox?:boolean}>;
}
