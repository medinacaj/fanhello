import {getAccountConfig} from '../account-config';
import {VerificationForm} from './verification-form';
export const dynamic='force-dynamic';
export default async function Page(){
 const config=await getAccountConfig();
 return <main id="main"><h1>Confirma tu correo</h1><VerificationForm {...config}/></main>;
}
