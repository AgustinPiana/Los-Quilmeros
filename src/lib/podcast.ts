import {urlFor} from './sanity'
import {idYoutube} from './youtube'

export const fechaEpisodio = (fecha?: string) =>
  fecha ? new Date(fecha).toLocaleDateString('es-AR', {day: 'numeric', month: 'long', year: 'numeric'}) : ''

export const resumenEpisodio = (descripcion?: string) => (descripcion || '').split('\n\n')[0]

export function imagenEpisodio(ep: {imagen?: any}, ancho = 1280) {
  return ep.imagen ? urlFor(ep.imagen).width(ancho).height(Math.round((ancho * 9) / 16)).url() : null
}

export {idYoutube}

// Un episodio con la forma de una publicación, para mezclarlo en las listas de Publicaciones.
export function episodioComoPublicacion(ep: any) {
  const id = idYoutube(ep.linkYoutube)
  return {
    titulo: ep.titulo,
    slug: ep.slug,
    href: `/biblioteca/podcast/${ep.slug}`,
    resumen: resumenEpisodio(ep.descripcion),
    fecha: ep.fecha,
    categoria: ep.numero ? `Podcast · Episodio ${ep.numero}` : 'Podcast',
    esPodcast: true,
    imagenUrl: imagenEpisodio(ep, 480) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null),
  }
}
