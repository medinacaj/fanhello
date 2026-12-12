import type {Metadata} from 'next';
import {getAccountConfig} from '../account-config';
import {CreatorReviewQueue} from './review-queue';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Revisión de creadores | CreatorHub',robots:{index:false,follow:false}};

export default async function Moderation(){
 await getAccountConfig();
 return <main id="main" className="explore">
   <h1>Revisión de creadores</h1>
   <p>Decide si un perfil puede publicar. Esta revisión no verifica identidad ni edad.</p>
   <CreatorReviewQueue/>
 </main>;
}
