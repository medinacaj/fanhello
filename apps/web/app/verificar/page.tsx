import {getAccountConfig} from '../account-config';
import {readIntent} from '../registro/registration-choice';
import {VerificationForm} from './verification-form';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{tipo?:string|string[]}>}){
 const intent=readIntent((await searchParams).tipo);
 const config=await getAccountConfig();
 return <main id="main"><h1>Confirma tu correo</h1><VerificationForm {...config} intent={intent}/></main>;
}
