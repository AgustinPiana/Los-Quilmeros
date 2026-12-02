import {urlFor} from './sanity'
import {urlMiniatura} from './drive'
import {TIPOS_DOCUMENTO} from './tipos-documento'


export const nombreTipo = (valor?: string) => TIPOS_DOCUMENTO.find((t) => t.value === valor)?.title

// La tapa a mostrar: la cargada en /studio o, si no hay, la miniatura que arma Drive.
export function urlTapa(doc: {tapa?: any; linkDrive?: string}, ancho = 480) {
  if (doc.tapa) return urlFor(doc.tapa).width(ancho).height(Math.round(ancho * 4 / 3)).url()
  return urlMiniatura(doc.linkDrive, ancho)
}

// Lo que necesita el estante (componente de cliente) de cada documento.
export function paraEstante(d: any) {
  return {
    titulo: d.titulo,
    slug: d.slug,
    autor: d.autor || undefined,
    anio: d.anio || undefined,
    tipo: d.tipo || undefined,
    tipoNombre: nombreTipo(d.tipo),
    tapa: urlTapa(d),
    localidad: d.localidad || undefined,
  }
}
