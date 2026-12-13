import {notFound} from 'next/navigation';
import {readApi} from '../server/api';
type AccountConfig={termsVersion:string;termsUrl:string|null;sandbox:boolean;paypalSandbox?:boolean};
export async function readAccountConfig():Promise<AccountConfig|null> {
 const response=await readApi('/api/auth/config');
 if(response.status===404) return null;
 if(!response.ok) throw new Error('Account settings unavailable');
 return response.json() as Promise<AccountConfig>;
}

export async function getAccountConfig():Promise<AccountConfig>{const config=await readAccountConfig();if(!config)notFound();return config;}
