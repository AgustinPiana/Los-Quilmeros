// Ayudas para los links de Google Drive de la biblioteca digital.

export type LinkDrive = {tipo: 'archivo' | 'carpeta'; id: string} | null

export function leerLinkDrive(url?: string): LinkDrive {
  if (!url) return null
  const carpeta = url.match(/\/folders\/([\w-]+)/)
  if (carpeta) return {tipo: 'carpeta', id: carpeta[1]}
  const archivo = url.match(/\/(?:file|document|presentation|spreadsheets)\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/)
  if (archivo) return {tipo: 'archivo', id: archivo[1]}
  return null
}

// Vista previa embebible (lector de PDF de Drive, o grilla de la carpeta).
export function urlVistaPrevia(url?: string) {
  const d = leerLinkDrive(url)
  if (!d) return null
  return d.tipo === 'carpeta'
    ? `https://drive.google.com/embeddedfolderview?id=${d.id}#grid`
    : `https://drive.google.com/file/d/${d.id}/preview`
}

// Miniatura que genera Drive para archivos públicos (primera página del PDF, por ejemplo).
export function urlMiniatura(url?: string, ancho = 480) {
  const d = leerLinkDrive(url)
  return d?.tipo === 'archivo' ? `https://drive.google.com/thumbnail?id=${d.id}&sz=w${ancho}` : null
}
