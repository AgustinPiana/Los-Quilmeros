import {client} from './sanity'

// Sin esto, Next.js puede guardar en caché el resultado de una consulta (por ejemplo,
// "no hay publicaciones todavía") y seguir mostrándolo aunque después cargues contenido
// nuevo en /studio. no-store fuerza a traer siempre la última versión.
const SIN_CACHE = {cache: 'no-store' as const}

// Trae la publicación destacada + las últimas para la home.
export async function getPublicaciones() {
  return client.fetch(
    `{
    "destacada": *[_type == "publicacion" && destacada == true] | order(fecha desc)[0]{
      titulo, "slug": slug.current, resumen, fecha, categoria, imagen
    },
    "recientes": *[_type == "publicacion" && destacada != true] | order(fecha desc)[0...3]{
      titulo, "slug": slug.current, resumen, fecha, categoria
    }
  }`,
    {},
    SIN_CACHE
  )
}

// Todas las publicaciones, para la página de listado completo.
export async function getPublicacionesTodas() {
  return client.fetch(
    `*[_type == "publicacion"] | order(fecha desc){
      titulo, "slug": slug.current, resumen, fecha, categoria, imagen
    }`,
    {},
    SIN_CACHE
  )
}

// Una publicación puntual, para la página de detalle.
export async function getPublicacionPorSlug(slug: string) {
  return client.fetch(
    `*[_type == "publicacion" && slug.current == $slug][0]{
      titulo, "slug": slug.current, resumen, fecha, categoria, imagen, cuerpo
    }`,
    {slug},
    SIN_CACHE
  )
}

// Todas las efemérides del mes indicado, para pintar el calendario.
export async function getEfemeridesDelMes(mes: number) {
  return client.fetch(
    `*[_type == "efemeride" && mes == $mes] | order(dia asc){
      dia, mes, titulo, "slug": slug.current, anioHistorico, categoria
    }`,
    {mes},
    SIN_CACHE
  )
}

// Todas las efemérides del año, agrupables por mes, para la página de listado completo.
export async function getEfemeridesTodas() {
  return client.fetch(
    `*[_type == "efemeride"] | order(mes asc, dia asc){
      dia, mes, titulo, "slug": slug.current, anioHistorico, categoria
    }`,
    {},
    SIN_CACHE
  )
}

// Una efeméride puntual, para la página de detalle.
export async function getEfemeridePorSlug(slug: string) {
  return client.fetch(
    `*[_type == "efemeride" && slug.current == $slug][0]{
      dia, mes, titulo, "slug": slug.current, anioHistorico, categoria, imagen, texto
    }`,
    {slug},
    SIN_CACHE
  )
}

// Últimas entradas importadas del blogspot, para la sección Archivo de la home.
export async function getArchivoEntries(cantidad = 6) {
  return client.fetch(
    `*[_type == "archivoEntry"] | order(fecha desc)[0...$cantidad]{
      titulo, resumen, fecha, etiquetas, urlOriginal, imagen
    }`,
    {cantidad},
    SIN_CACHE
  )
}

// Todas las entradas importadas, para la página de listado + buscador del Archivo.
export async function getArchivoEntriesTodas() {
  return client.fetch(
    `*[_type == "archivoEntry"] | order(fecha desc){
      titulo, resumen, fecha, etiquetas, urlOriginal
    }`,
    {},
    SIN_CACHE
  )
}

// Historia de la fundación + bandera y su simbología. Documento único.
export async function getInstitucion() {
  return client.fetch(
    `*[_type == "institucion"][0]{
      historiaTitulo, historia, bandera, banderaIntro, simbologia
    }`,
    {},
    SIN_CACHE
  )
}

// Listado de autoridades, ordenadas manualmente desde /studio.
export async function getAutoridades() {
  return client.fetch(
    `*[_type == "autoridad"] | order(orden asc){
      nombre, cargo, foto, descripcion
    }`,
    {},
    SIN_CACHE
  )
}

// ---------- Biblioteca digital ----------

const CAMPOS_DOCUMENTO = `titulo, "slug": slug.current, autor, anio, tipo, linkDrive, tapa, fechaCarga, "localidad": localidad->clave`

// Los últimos documentos cargados, para la home.
export async function getDocumentosRecientes(cantidad = 4) {
  return client.fetch(
    `*[_type == "documentoBiblioteca" && defined(slug.current)] | order(coalesce(fechaCarga, _createdAt) desc)[0...$cantidad]{${CAMPOS_DOCUMENTO}}`,
    {cantidad},
    SIN_CACHE
  )
}

// Los últimos libros (esLibro) o los últimos de los demás tipos, para la home.
export async function getDocumentosRecientesPorTipo(esLibro: boolean, cantidad = 2) {
  return client.fetch(
    `*[_type == "documentoBiblioteca" && defined(slug.current) && (tipo == "libro") == $esLibro] | order(coalesce(fechaCarga, _createdAt) desc)[0...$cantidad]{${CAMPOS_DOCUMENTO}}`,
    {esLibro, cantidad},
    SIN_CACHE
  )
}

// Todos los documentos, para la página de la biblioteca (con buscador).
export async function getDocumentosTodos() {
  return client.fetch(
    `*[_type == "documentoBiblioteca" && defined(slug.current)] | order(coalesce(fechaCarga, _createdAt) desc){${CAMPOS_DOCUMENTO}}`,
    {},
    SIN_CACHE
  )
}

// Un documento puntual, para su página de detalle.
export async function getDocumentoPorSlug(slug: string) {
  return client.fetch(
    `*[_type == "documentoBiblioteca" && slug.current == $slug][0]{
      ${CAMPOS_DOCUMENTO}, descripcion
    }`,
    {slug},
    SIN_CACHE
  )
}

// Cantidad de episodios y el último, para presentar el podcast como colección de la biblioteca.
export async function getResumenPodcast() {
  return client.fetch(
    `{
      "cantidad": count(*[_type == "episodio" && defined(slug.current)]),
      "ultimo": *[_type == "episodio" && defined(slug.current)] | order(fecha desc)[0]{titulo, numero}
    }`,
    {},
    SIN_CACHE
  )
}

// Cantidad de notas de El Quilmero, para presentarlo como colección de la biblioteca.
export async function getCantidadArchivo() {
  return client.fetch(`count(*[_type == "archivoEntry"])`, {}, SIN_CACHE)
}

// ---------- Mapa de localidades ----------

// Las fichas de las localidades con lo relacionado a cada una (publicaciones, efemérides, documentos).
export async function getLocalidades() {
  return client.fetch(
    `*[_type == "localidad" && defined(clave)]{
      clave, fundacion, origenNombre, resena, foto, epigrafe,
      "publicaciones": *[_type == "publicacion" && references(^._id)] | order(fecha desc)[0...6]{
        titulo, "slug": slug.current
      },
      "efemerides": *[_type == "efemeride" && references(^._id)] | order(mes asc, dia asc)[0...6]{
        titulo, "slug": slug.current, dia, mes, anioHistorico
      },
      "documentos": *[_type == "documentoBiblioteca" && references(^._id)] | order(titulo asc)[0...6]{
        titulo, "slug": slug.current, autor, anio
      },
      "episodios": *[_type == "episodio" && references(^._id)] | order(fecha desc)[0...6]{
        titulo, "slug": slug.current, numero
      }
    }`,
    {},
    SIN_CACHE
  )
}

// ---------- Podcast ----------

const CAMPOS_EPISODIO = `titulo, "slug": slug.current, numero, fecha, linkYoutube, descripcion, imagen`

// Todos los episodios, del más nuevo al más viejo.
export async function getEpisodios() {
  return client.fetch(
    `*[_type == "episodio" && defined(slug.current)] | order(fecha desc){${CAMPOS_EPISODIO}}`,
    {},
    SIN_CACHE
  )
}

// El último episodio, para la home.
export async function getUltimoEpisodio() {
  return client.fetch(
    `*[_type == "episodio" && defined(slug.current)] | order(fecha desc)[0]{${CAMPOS_EPISODIO}}`,
    {},
    SIN_CACHE
  )
}

// Un episodio puntual con su anterior y siguiente.
export async function getEpisodioPorSlug(slug: string) {
  return client.fetch(
    `*[_type == "episodio" && slug.current == $slug][0]{
      ${CAMPOS_EPISODIO}, invitados, "localidad": localidad->clave,
      "anterior": *[_type == "episodio" && fecha < ^.fecha] | order(fecha desc)[0]{titulo, "slug": slug.current, numero},
      "siguiente": *[_type == "episodio" && fecha > ^.fecha] | order(fecha asc)[0]{titulo, "slug": slug.current, numero}
    }`,
    {slug},
    SIN_CACHE
  )
}

// ---------- Galería ----------

const CAMPOS_FOTO = `epigrafe, anio, aproximado, fuente, descripcion, destacada, "localidad": localidad->clave`

// Fotos sueltas + álbumes con sus fotos. lib/galeria.ts las junta en una sola lista.
export async function getGaleria() {
  return client.fetch(
    `{
      "sueltas": *[_type == "foto" && defined(imagen.asset)] | order(_createdAt desc){
        _id, _createdAt, imagen, "meta": imagen.asset->metadata{lqip, dimensions}, ${CAMPOS_FOTO}
      },
      "albumes": *[_type == "album" && defined(slug.current)] | order(coalesce(fecha, _createdAt) desc){
        _id, titulo, "slug": slug.current, descripcion,
        "fotos": fotos[defined(asset)]{
          _key, asset, hotspot, crop, "meta": asset->metadata{lqip, dimensions}, ${CAMPOS_FOTO}
        }
      }
    }`,
    {},
    SIN_CACHE
  )
}
