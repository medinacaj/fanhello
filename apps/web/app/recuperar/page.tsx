import {getAccountConfig} from '../account-config';
import {RecoveryForm} from './recovery-form';
export const dynamic='force-dynamic';
export default async function Page() {
 await getAccountConfig();
 return <main id="main"><h1>Recupera tu cuenta</h1><RecoveryForm/></main>;
}
