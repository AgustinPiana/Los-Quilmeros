import {urlFor} from './sanity'

// Una foto de la galería, ya lista para mostrar (sale de una foto suelta o de un álbum).
export type FotoGaleria = {
  key: string
  chica: string
  grande: string
  ancho: number
  alto: number
  lqip?: string
  epigrafe?: string
  descripcion?: string
  anio?: number
  aproximado?: boolean
  fuente?: string
  localidad?: string
  destacada?: boolean
  album?: {titulo: string; slug: string}
}

export type AlbumGaleria = {
  titulo: string
  slug: string
  descripcion?: string
  portada?: FotoGaleria
  fotos: FotoGaleria[]
}

function armarFoto(img: any, datos: any, key: string, album?: {titulo: string; slug: string}): FotoGaleria {
  const dims = datos.meta?.dimensions || {width: 4, height: 3}
  return {
    key,
    chica: urlFor(img).width(720).fit('max').auto('format').url(),
    grande: urlFor(img).width(2000).fit('max').auto('format').url(),
    ancho: dims.width,
    alto: dims.height,
    lqip: datos.meta?.lqip,
    epigrafe: datos.epigrafe || undefined,
    descripcion: datos.descripcion || undefined,
    anio: datos.anio || undefined,
    aproximado: !!datos.aproximado,
    fuente: datos.fuente || undefined,
    localidad: datos.localidad || undefined,
    destacada: !!datos.destacada,
    album,
  }
}

// Más antiguas primero; las que no tienen año, al final.
const porAnio = (a: FotoGaleria, b: FotoGaleria) => (a.anio ?? 9999) - (b.anio ?? 9999)

export function armarGaleria(datos: any): {fotos: FotoGaleria[]; albumes: AlbumGaleria[]} {
  const albumes: AlbumGaleria[] = (datos?.albumes || []).map((a: any) => {
    const ref = {titulo: a.titulo, slug: a.slug}
    const fotos = (a.fotos || []).map((f: any) => armarFoto(f, f, `${a._id}-${f._key}`, ref))
    return {titulo: a.titulo, slug: a.slug, descripcion: a.descripcion || undefined, portada: fotos[0], fotos}
  })
  const sueltas = (datos?.sueltas || []).map((f: any) => armarFoto(f.imagen, f, f._id))
  const fotos = [...sueltas, ...albumes.flatMap((a) => a.fotos)].sort(porAnio)
  return {fotos, albumes}
}

export const anioFoto = (f: {anio?: number; aproximado?: boolean}) =>
  f.anio ? `${f.aproximado ? 'c. ' : ''}${f.anio}` : ''

// Fotos para la home: las marcadas como destacadas; si no hay, las últimas cargadas.
export function fotosParaHome(datos: any, cantidad = 6): FotoGaleria[] {
  const {fotos} = armarGaleria(datos)
  const destacadas = fotos.filter((f) => f.destacada)
  return (destacadas.length ? destacadas : fotos).slice(0, cantidad)
}
