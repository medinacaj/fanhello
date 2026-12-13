import type {Metadata} from 'next';
import {publicPresentation} from '@creatorhub/api/presentation';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Comunidad | FanHello'};
export default function Community(){
 const {preview}=publicPresentation();
 const accounts=!preview&&process.env.CREATORHUB_SHOW_ACCOUNTS==='true';
 return <main id="main" className="explore">
  <header className="page-heading"><div><p className="home-label">FANHELLO</p><h1>Una comunidad creativa.</h1><p>Conecta con autores y descubre lo que comparten.</p></div></header>
  <div className="community-info community-explainer">
   <section><h2>Descubre contenido</h2><p>Consulta el feed público y busca por nombre de usuario, título o texto de una publicación.</p><a className="hero-cta" href="/explorar">Explorar publicaciones</a></section>
   <section><h2>Conoce a los creadores</h2><p>Abre el perfil desde una publicación o desde la sección de creadores del inicio.</p><a className="more-link" href="/#publicaciones">Ver publicaciones recientes</a></section>
   <section><h2>Participa en la comunidad</h2>{accounts?<><p>Crea una cuenta para acceder a las funciones disponibles.</p><a className="hero-cta" href="/registro">Crear cuenta</a><p><a href="/ingresar">Iniciar sesión</a></p></>:<><p>El registro de nuevas cuentas y las membresías aún no están disponibles.</p><a className="hero-cta" href="/registro">Crear cuenta</a><p><a href="/ingresar">Iniciar sesión</a></p></>}</section>
   <section><h2>Contenido y privacidad</h2><p>El explorador muestra publicaciones de acceso público. El contenido de acceso restringido no se incluye en el feed abierto.</p></section>
  </div>
 </main>;
}
