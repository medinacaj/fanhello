import type {Metadata} from 'next';
import {readAccountConfig} from '../account-config';
import {AccountUnavailable} from '../account-unavailable';
import {AccountAccess} from '../ingresar/account-access';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Crear una cuenta | FanHello'};

export default async function RegisterPage(){
 const config=await readAccountConfig();
 if(!config)return <AccountUnavailable kind="registro"/>;
 return <main id="main">
   <h1>Crea tu cuenta</h1>
   <p>La misma cuenta te sirve para explorar y para solicitar un perfil de creador.</p>
   <AccountAccess sandbox={config.sandbox} paypalSandbox={config.paypalSandbox} initialView="register"/>
 </main>;
}
