import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import './site.css';
export const metadata:Metadata={title:'CreatorHub | Publicaciones de creadores',description:'Un lugar independiente para seguir el trabajo de tus creadores.'};
export default function Layout({children}:{children:ReactNode}) {
 return <html lang="es"><body><a className="skip" href="#main">Saltar al contenido</a>
   <header className="top"><a className="brand" href="/">Creator<span>Hub</span></a><a href="/#publicaciones">Publicaciones</a>{process.env.CREATORHUB_SHOW_ACCOUNTS==='true'&&<a href="/ingresar">Mi cuenta</a>}</header>
   {children}<footer>CreatorHub · Plataforma independiente de código abierto</footer>
 </body></html>;
}
