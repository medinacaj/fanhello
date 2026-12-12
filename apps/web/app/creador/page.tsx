import {getAccountConfig} from '../account-config';
import {Studio} from './studio';
export const dynamic='force-dynamic';
export default async function Page(){
 await getAccountConfig();
 return <main id="main"><h1>Estudio de creación</h1><Studio/></main>;
}
