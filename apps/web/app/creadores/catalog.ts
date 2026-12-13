import photoSeries from './photo-series.json' with {type:'json'};
export type EditorialPost={id:string;title:string;caption:string;topic:string;photo?:string;photoWidth?:number;photoHeight?:number;highlight?:string;membersOnly?:true;memberPreviewPhoto?:string};
export type VirtualCreator={handle:string;name:string;category:string;bio:string;photo:string;topics:readonly string[];theme:'selenia'|'arge';posts:readonly EditorialPost[]};
const baseCreators:readonly VirtualCreator[]=[
 {handle:'selenia',name:'Selenia',category:'Lifestyle · Moda · Fotografía',bio:'Una mirada creativa al estilo personal, la fotografía y los momentos cotidianos.',photo:'/creadores/portadas/selenia-estudio.webp',topics:['Lifestyle','Moda','Fotografía'],theme:'selenia',posts:[
  {id:'luz-diferente',title:'Una luz diferente',caption:'Un retrato editorial para explorar cómo cambia el gesto cuando cambia la luz.',topic:'Fotografía',photo:'/creadores/series/selenia-luz-diferente-v2.webp',photoWidth:720,photoHeight:356},
  {id:'armario-esencial',title:'Tres básicos, muchas posibilidades',caption:'Una camisa blanca, un pantalón de corte recto y una chaqueta ligera. Cambiar los accesorios y las texturas transforma una misma combinación de día en una propuesta para la noche. El estilo también consiste en aprovechar lo que ya tienes.',topic:'Moda',highlight:'Menos piezas. Más combinaciones.'},
  {id:'paleta-atardecer',title:'Una paleta inspirada en el atardecer',caption:'Rosa empolvado, terracota y azul profundo: tres tonos que funcionan tanto en un conjunto de ropa como en una composición fotográfica. Una base neutra permite que cada color tenga su momento.',topic:'Moda',highlight:'Rosa · Terracota · Azul'},
  {id:'mirar-luz',title:'Aprender a mirar la luz',caption:'La luz lateral de una ventana puede aportar profundidad a un retrato. Prueba cambiar la posición del sujeto y observar cómo se dibujan las sombras antes de tocar los ajustes de la cámara.',topic:'Fotografía'},
  {id:'cuaderno-creativo',title:'Un cuaderno para las ideas',caption:'Guarda referencias de colores, detalles de arquitectura y pequeñas escenas cotidianas. Reunirlas en un cuaderno visual ayuda a descubrir conexiones y desarrollar una identidad creativa propia.',topic:'Lifestyle',highlight:'Observar. Guardar. Crear.'},
  {id:'detalles-cotidianos',title:'La belleza de los pequeños detalles',caption:'Una taza junto a la ventana, las sombras de una planta o el movimiento de una tela pueden convertirse en una composición. No hace falta un escenario perfecto para encontrar una imagen interesante.',topic:'Fotografía'}
 ]},
 {handle:'arge',name:'Arge',category:'Fitness · Bienestar · Lifestyle',bio:'Un espacio visual dedicado a la vida activa, la constancia y el bienestar.',photo:'/creadores/portadas/arge-estudio.webp',topics:['Fitness','Bienestar','Lifestyle'],theme:'arge',posts:[
  {id:'energia-movimiento',title:'Energía en movimiento',caption:'Un retrato editorial que abre esta serie sobre movimiento y vida activa.',topic:'Fitness',photo:'/creadores/series/arge-energia-movimiento-v2.webp',photoWidth:720,photoHeight:356},
  {id:'constancia',title:'La constancia empieza con poco',caption:'Una rutina sostenible se construye a partir de objetivos alcanzables. Reserva un momento para moverte, adapta la intensidad a tu experiencia y registra lo que puedes repetir con comodidad.',topic:'Fitness',highlight:'Progreso, no perfección.'},
  {id:'movilidad',title:'Antes de entrenar, prepara el movimiento',caption:'Dedica unos minutos a movimientos suaves y progresivos adecuados a la actividad que realizarás. Empieza sin forzar el rango de movimiento y aumenta el esfuerzo gradualmente.',topic:'Fitness'},
  {id:'descanso',title:'Descansar también forma parte del proceso',caption:'Alternar el esfuerzo con la recuperación ayuda a sostener una rutina. El descanso, el sueño y la hidratación son hábitos que merecen atención, no premios que debas ganarte.',topic:'Bienestar',highlight:'Esfuerzo + Recuperación'},
  {id:'paseo-activo',title:'El movimiento fuera del gimnasio',caption:'Caminar por un parque, elegir las escaleras cuando sea cómodo o salir a pasear son maneras de incorporar actividad al día. Busca opciones que se ajusten a tu tiempo y condición física.',topic:'Lifestyle'},
  {id:'plan-semanal',title:'Organiza una semana activa',caption:'Planifica momentos realistas para moverte y deja espacio para el descanso. Si un día cambia tu agenda, ajusta el plan sin intentar compensarlo con un esfuerzo excesivo.',topic:'Bienestar',highlight:'Un ritmo que puedas mantener.'}
 ]}
];
const memberPreviews:Record<VirtualCreator['theme'],readonly EditorialPost[]>={
 selenia:[
  {id:'paleta-editorial',title:'De la idea a la sesión',caption:'Un adelanto de cómo se prepara una sesión de fotos: el lugar, la luz y los detalles que le dan coherencia.',topic:'Fotografía',membersOnly:true},
  {id:'cuaderno-de-color',title:'Notas de mi cuaderno de color',caption:'Qué cambia cuando una paleta que funciona en papel pasa por la luz de la cámara.',topic:'Moda',membersOnly:true},
  {id:'luz-de-ventana',title:'Dos pruebas con luz de ventana',caption:'La misma silla, dos posiciones y una forma de comparar la luz sin cambiar el encuadre.',topic:'Fotografía',membersOnly:true},
  {id:'secuencia-de-edicion',title:'Cómo elijo las fotos de una serie',caption:'Tres imágenes para empezar una selección y un criterio para decidir qué se queda fuera.',topic:'Fotografía',membersOnly:true},
 ],
 arge:[
  {id:'diario-ruta',title:'Diario de una ruta',caption:'Un adelanto del diario que acompaña una caminata: qué se prepara antes de salir y qué vale la pena anotar al volver.',topic:'Lifestyle',membersOnly:true},
  {id:'cuaderno-de-entreno',title:'Apuntes después de entrenar',caption:'Qué anoto al final de una sesión para que la siguiente empiece con una idea clara.',topic:'Fitness',membersOnly:true},
  {id:'equipo-ligero',title:'Antes de cerrar la mochila',caption:'Una lista breve para distinguir lo que necesito de lo que llevo por costumbre.',topic:'Lifestyle',membersOnly:true},
  {id:'plan-de-fin-de-semana',title:'Un plan que admite cambios',caption:'Mi página del viernes: lo que quiero hacer, cómo prepararlo y qué haré si cambia el día.',topic:'Lifestyle',membersOnly:true},
 ],
};
const OPEN_POSTS_PER_MEMBER_POST=3;
export const virtualCreators:readonly VirtualCreator[]=baseCreators.map(c=>{
 const open=[...c.posts,...(photoSeries[c.theme] as readonly EditorialPost[])];
 const exclusive=memberPreviews[c.theme];
 const posts=open.flatMap((post,index)=>{
  const count=index+1;
  const next=count%OPEN_POSTS_PER_MEMBER_POST===0?exclusive[count/OPEN_POSTS_PER_MEMBER_POST-1]:undefined;
  return next?[post,{...next,memberPreviewPhoto:`/creadores/adelantos/${c.handle}-${next.id}.webp`}]:[post];
 });
 return {...c,posts};
});
export function findVirtualCreator(handle:string){return virtualCreators.find(c=>c.handle===handle);}
export function searchVirtualCreators(query=''){const q=query.trim().toLocaleLowerCase('es').replace(/^@/,'');return virtualCreators.filter(c=>!q||[c.name,c.handle,c.category,c.bio,...c.posts.flatMap(p=>[p.title,p.caption,p.topic,p.highlight??''])].join(' ').toLocaleLowerCase('es').includes(q));}
