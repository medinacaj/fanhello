export const virtualCreators=[
 {handle:'selenia',name:'Selenia',category:'Lifestyle · Moda · Fotografía',bio:'Una mirada creativa al estilo personal, la fotografía y los momentos cotidianos.',photo:'/creadores/selenia.webp',title:'Una luz diferente',caption:'Retrato editorial junto al mar, inspirado en los colores del atardecer.',topics:['Lifestyle','Moda','Fotografía'],theme:'selenia'},
 {handle:'arge',name:'Arge',category:'Fitness · Bienestar · Lifestyle',bio:'Un espacio visual dedicado a la vida activa, la constancia y el bienestar.',photo:'/creadores/arge.webp',title:'Energía en movimiento',caption:'Retrato editorial de temática deportiva, con una iluminación inspirada en el gimnasio.',topics:['Fitness','Bienestar','Lifestyle'],theme:'arge'}
] as const;
export type VirtualCreator=(typeof virtualCreators)[number];
export function findVirtualCreator(handle:string){return virtualCreators.find(c=>c.handle===handle);}
export function searchVirtualCreators(query=''){const q=query.trim().toLocaleLowerCase('es');return virtualCreators.filter(c=>!q||[c.name,c.handle,c.category,c.bio,c.title,c.caption].join(' ').toLocaleLowerCase('es').includes(q.replace(/^@/,'')));}
