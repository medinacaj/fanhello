import type {Metadata} from 'next';
import {readAccountConfig} from '../account-config';
import {AccountUnavailable} from '../account-unavailable';
import {MembershipCheckout} from './paypal-checkout';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Membresía mensual | FanHello',robots:{index:false,follow:false}};
export default async function Membership(){
 const config=await readAccountConfig();
 if(!config)return <AccountUnavailable kind="membresia"/>;
 if(!config.paypalSandbox)return <AccountUnavailable kind="membresia"/>;
 return <main id="main">
   <h1>Membresía mensual</h1>
   <p>Esta prueba usa PayPal Sandbox. No se cobra dinero real.</p>
   <MembershipCheckout/>
 </main>;
}
