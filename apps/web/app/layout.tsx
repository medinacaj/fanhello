import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {publicPresentation} from '@creatorhub/api/presentation';
import './site.css';
import './home.css';
const {preview,fixtures}=publicPresentation();
const accounts=!preview&&process.env.CREATORHUB_SHOW_ACCOUNTS==='true';
export const metadata:Metadata={robots:preview?{index:false,follow:false}:undefined,title:'FanHello | Publicaciones de creadores',description:'Un lugar independiente para seguir el trabajo de tus creadores.'};
export default function Layout({children}:{children:ReactNode}) {
 return <html lang="es"><body><a className="skip" href="#main">Saltar al contenido</a>
   <header className="top">
     <a className="brand" href="/"><span className="brand-symbol" aria-hidden="true">✦</span><span className="brand-name">Fan<strong>Hello</strong></span></a>
     <nav className="top-nav" aria-label="Principal"><a href="/">Inicio</a><a href="/explorar">Explorar</a><a href="/comunidad">Comunidad</a>{accounts&&<><a href="/creador">Soy creador</a><a href="/ingresar">Mi cuenta</a><a href="/registro">Crear cuenta</a></>}</nav>
   </header>
   {fixtures&&<aside className="preview-banner" role="note"><span className="preview-tag">Vista de prueba</span><span>Datos ficticios. Registro y pagos desactivados.</span></aside>}
   {children}<footer className="site-footer"><div><strong>FanHello</strong><p>Un espacio para la creatividad y la comunidad.</p></div><nav aria-label="Enlaces del sitio"><a href="/">Inicio</a><a href="/explorar">Explorar</a><a href="/comunidad">Cómo funciona</a></nav></footer>
 </body></html>;
}
