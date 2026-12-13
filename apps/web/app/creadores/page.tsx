import type {Metadata} from 'next';
import {VirtualCreatorCards} from './creator-cards';
export const metadata:Metadata={title:'Creadores virtuales | FanHello'};
export default function Page(){return <main id="main" className="explore"><header className="page-heading"><div><p className="home-label">DESCUBRIR</p><h1>Creadores virtuales</h1><p>Personajes editoriales de FanHello, con identidad y fotografías generadas por inteligencia artificial.</p></div></header><VirtualCreatorCards showDirectoryLink={false}/></main>;}
