// Instituciones amigas que se muestran con su logo en la home y en el footer.
// Una institución sin `url` no se muestra (así no queda un logo sin link).
// El logo va en /public/instituciones/. `invertirEnOscuro`: el logo es negro sobre transparente,
// y en el footer (fondo azul oscuro) se muestra en blanco.
export const INSTITUCIONES_AMIGAS: {nombre: string; url: string; logo: string; invertirEnOscuro?: boolean}[] = [
  {
    nombre: 'Junta de Estudios Históricos de Quilmes',
    url: 'https://jehdequilmes.com.ar/',
    logo: '/instituciones/junta-estudios-historicos-quilmes.png',
    invertirEnOscuro: true,
  },
  {
    nombre: 'Archivo Histórico de la Escuela Normal de Quilmes "Silvia Manuela Gorleri"',
    url: 'https://archivo104.blogspot.com/',
    logo: '/instituciones/archivo-escuela-normal-quilmes.png',
  },
]

export const institucionesVisibles = () => INSTITUCIONES_AMIGAS.filter((i) => i.url)
