import {urlFor} from './sanity'
import {idYoutube} from './youtube'

export const fechaEpisodio = (fecha?: string) =>
  fecha ? new Date(fecha).toLocaleDateString('es-AR', {day: 'numeric', month: 'long', year: 'numeric'}) : ''

export const resumenEpisodio = (descripcion?: string) => (descripcion || '').split('\n\n')[0]

export function imagenEpisodio(ep: {imagen?: any}, ancho = 1280) {
  return ep.imagen ? urlFor(ep.imagen).width(ancho).height(Math.round((ancho * 9) / 16)).url() : null
}

export {idYoutube}
