import {getAccountConfig} from '../account-config';
import {AccountAccess} from './account-access';
export const dynamic='force-dynamic';
export default async function Page(){
 const config=await getAccountConfig();
 return <main id="main"><h1>Tu cuenta</h1><AccountAccess sandbox={config.sandbox} paypalSandbox={config.paypalSandbox}/></main>;
}
