import type {Metadata} from 'next';
import {getAccountConfig} from '../account-config';
import {AccountAccess} from '../ingresar/account-access';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Crear una cuenta | CreatorHub'};

export default async function RegisterPage(){
 const config=await getAccountConfig();
 return <main id="main">
   <h1>Crea tu cuenta</h1>
   <p>La misma cuenta te sirve para explorar y para solicitar un perfil de creador.</p>
   <AccountAccess sandbox={config.sandbox} paypalSandbox={config.paypalSandbox} initialView="register"/>
 </main>;
}
