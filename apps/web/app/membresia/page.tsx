import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {getAccountConfig} from '../account-config';
import {MembershipCheckout} from './paypal-checkout';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Membresía mensual | CreatorHub',robots:{index:false,follow:false}};
export default async function Membership(){
 const config=await getAccountConfig();
 if(!config.paypalSandbox)notFound();
 return <main id="main">
   <h1>Membresía mensual</h1>
   <p>Esta prueba usa PayPal Sandbox. No se cobra dinero real.</p>
   <MembershipCheckout/>
 </main>;
}
