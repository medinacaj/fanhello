import type {Metadata} from 'next';
import {readAccountConfig} from '../account-config';
import {AccountAccess} from '../ingresar/account-access';
import {RegistrationChoice,readIntent,registrationQuery} from './registration-choice';

export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Crear una cuenta | FanHello',robots:{index:false,follow:false}};
export default async function RegisterPage({searchParams}:{searchParams:Promise<{tipo?:string|string[]}>}){
 const intent=readIntent((await searchParams).tipo);
 const config=await readAccountConfig();
 return <main id="main" className="registration-page">
  <header className="registration-heading"><p className="home-label">ÚNETE A FANHELLO</p><h1>Crea tu cuenta</h1><p>Elige cómo quieres participar. Puedes ser fan y creador con la misma cuenta.</p></header>
  <RegistrationChoice intent={intent} available={Boolean(config)}/>
  <div className="registration-body">
   <div className="registration-form-panel">
    {config?<AccountAccess sandbox={config.sandbox} paypalSandbox={config.paypalSandbox} initialView="register" intent={intent}/>:<section className="state account" aria-label="Disponibilidad de registro"><h2>{intent==='creator'?'Registro de creadores':'Registro de usuarios'}</h2><p role="status">El registro aún no está habilitado.</p><a className="hero-cta" href="/explorar">Explorar publicaciones</a></section>}
    <p>¿Ya tienes cuenta? <a href={'/ingresar'+registrationQuery(intent)}>Iniciar sesión</a></p>
   </div>
   <aside className="registration-steps"><h2>{intent==='creator'?'Tu camino como creador':'Tu cuenta FanHello'}</h2><ol><li>Registra tu correo electrónico.</li><li>Confirma tu correo, elige contraseña y acepta los términos.</li>{intent==='creator'?<><li>Completa tu nombre público, usuario y biografía.</li><li>Envía tu perfil a revisión antes de publicar.</li></>:<li>Inicia sesión con tu cuenta.</li>}</ol>{intent==='creator'&&<p>La aprobación para publicar no reemplaza los controles de identidad o edad cuando correspondan.</p>}</aside>
  </div>
 </main>;
}
