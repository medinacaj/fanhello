import {readAccountConfig} from '../account-config';
import {AccountUnavailable} from '../account-unavailable';
import {Studio} from './studio';
export const dynamic='force-dynamic';
export default async function Page(){
 const config=await readAccountConfig();
 if(!config)return <AccountUnavailable kind="creador"/>;
 return <main id="main"><h1>Estudio de creación</h1><Studio sandbox={config.sandbox}/></main>;
}
