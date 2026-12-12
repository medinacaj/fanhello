import {notFound} from 'next/navigation';
import {getAccountConfig} from '../account-config';
import {SandboxCatalog} from './sandbox-catalog';
export const dynamic='force-dynamic';
export default async function Page(){
 if(!(await getAccountConfig()).sandbox)notFound();
 return <main id="main"><h1>Compras de prueba</h1><p>Sandbox. No se cobra dinero ni se usan tarjetas.</p><SandboxCatalog/></main>;
}
