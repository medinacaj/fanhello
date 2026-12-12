import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import './site.css';
const preview=process.env.CREATORHUB_PUBLIC_PREVIEW==='true';
export const metadata:Metadata={robots:preview?{index:false,follow:false}:undefined,title:'CreatorHub | Publicaciones de creadores',description:'Un lugar independiente para seguir el trabajo de tus creadores.'};
export default function Layout({children}:{children:ReactNode}) {
 return <html lang="es"><body><a className="skip" href="#main">Saltar al contenido</a>
   <header className="top"><a className="brand" href="/">Creator<span>Hub</span></a><a href="/#publicaciones">Publicaciones</a>{process.env.CREATORHUB_SHOW_ACCOUNTS==='true'&&<a href="/ingresar">Mi cuenta</a>}</header>
   {preview&&<aside className="preview-banner" role="note">Vista de prueba · Datos ficticios · Registro y pagos desactivados</aside>}
   {children}<footer>CreatorHub · Plataforma independiente de código abierto</footer>
 </body></html>;
}
