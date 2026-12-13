import {SocialIcon} from '../social-nav';

export type RegistrationIntent='fan'|'creator';
export function readIntent(value:string|string[]|undefined):RegistrationIntent{return value==='creador'?'creator':'fan';}
export function registrationQuery(intent:RegistrationIntent){return intent==='creator'?'?tipo=creador':'';}
export function RegistrationChoice({intent,available}:{intent:RegistrationIntent;available:boolean}){
 return <section className="registration-options" aria-label="Tipo de cuenta">
  <a href="/registro?tipo=fan" className={'registration-option fan-option'+(intent==='fan'?' selected':'')} aria-current={intent==='fan'?'true':undefined}><SocialIcon name="people"/><strong>Usuario / fan</strong><span>Descubre publicaciones y conecta con tus creadores.</span></a>
  <a href="/registro?tipo=creador" className={'registration-option creator-option'+(intent==='creator'?' selected':'')} aria-current={intent==='creator'?'true':undefined}><SocialIcon name="create"/><strong>Creador de contenido</strong><span>Solicita tu perfil, prepara publicaciones y construye tu comunidad.</span></a>
  <p className="registration-note">{available?'Ambas opciones utilizan una cuenta personal. Ser creador requiere aprobación adicional.':'La apertura de cuentas aún no está disponible. No se solicitan datos personales hasta habilitarla.'}</p>
 </section>;
}
