import {notFound} from 'next/navigation';
import {cache} from 'react';
import {readApi} from '../server/api';
type AccountConfig={termsVersion:string;termsUrl:string|null;sandbox:boolean;paypalSandbox?:boolean};
export async function readAccountConfig():Promise<AccountConfig|null> {
 const response=await readApi('/api/auth/config');
 if(response.status===404) return null;
 if(!response.ok) throw new Error('Account settings unavailable');
 return response.json() as Promise<AccountConfig>;
}

// Use the registration page's actual API gate, not a separate marketing flag.
export const registrationAvailable=cache(async():Promise<boolean>=>{
 try{return Boolean(await readAccountConfig());}
 catch{return false;} // Keep public navigation available during auth API outages.
});

export async function getAccountConfig():Promise<AccountConfig>{const config=await readAccountConfig();if(!config)notFound();return config;}
