import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import {publicPresentation} from '@creatorhub/api/presentation';
import {SocialNav,MobileNav} from './social-nav';
import './site.css';
import './home.css';
import './social.css';
const {preview,fixtures}=publicPresentation();
const accounts=!preview&&process.env.CREATORHUB_SHOW_ACCOUNTS==='true';
export const metadata:Metadata={robots:preview?{index:false,follow:false}:undefined,title:'FanHello | Comunidad de creadores',description:'Un lugar independiente para descubrir el trabajo de tus creadores.'};
export default function Layout({children}:{children:ReactNode}) {
 return <html lang="es"><body><a className="skip" href="#main">Saltar al contenido</a>
 <header className="social-header"><div className="social-header-inner">
 <a className="brand" href="/"><span className="brand-symbol" aria-hidden="true">✦</span><span className="brand-name">Fan<strong>Hello</strong></span></a>
 <form action="/explorar" method="get" className="header-search" role="search" aria-label="Búsqueda global"><input aria-label="Buscar en FanHello" name="q" type="search" maxLength={80} placeholder="Busca creadores o publicaciones"/><button type="submit">Buscar</button></form>
 <nav className="header-actions" aria-label="Acceso a FanHello"><a href="/ingresar" className="header-login">Iniciar sesión</a><a href="/registro" className="hero-cta">Crear cuenta</a></nav>
 </div></header>
 <div className="social-shell"><SocialNav accounts={accounts}/><div className="social-content">
 {fixtures&&<aside className="preview-banner" role="note"><span className="preview-tag">Vista de prueba</span><span>Datos ficticios. Registro y pagos desactivados.</span></aside>}
 {children}
 <footer className="site-footer"><div><strong>FanHello</strong><p>Un espacio para la creatividad y la comunidad.</p></div><nav aria-label="Enlaces del sitio"><a href="/comunidad">Cómo funciona</a><a href="/explorar">Explorar</a></nav></footer>
 </div></div><MobileNav/>
 </body></html>;
}
