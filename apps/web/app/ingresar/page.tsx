import {readAccountConfig} from '../account-config';
import {AccountUnavailable} from '../account-unavailable';
import {readIntent} from '../registro/registration-choice';
import {AccountAccess} from './account-access';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{tipo?:string|string[]}>}){
 const intent=readIntent((await searchParams).tipo);
 const config=await readAccountConfig();
 if(!config)return <AccountUnavailable kind="ingresar"/>;
 return <main id="main"><h1>Tu cuenta</h1><AccountAccess sandbox={config.sandbox} paypalSandbox={config.paypalSandbox} intent={intent}/></main>;
}
