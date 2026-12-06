// Carga a la Biblioteca Digital una tanda de libros y documentos que ya están en una carpeta pública de Drive.
//
//   node scripts/importar-biblioteca.mjs <fichas.json> <link de la carpeta de Drive> [carpeta de tapas] [--prueba]
//
// - fichas.json: una ficha por archivo (archivo, titulo, autor, anio, tipo, descripcion, localidad?, tapa?).
// - La carpeta de Drive tiene que estar compartida como "Cualquier persona con el enlace" (puede tener subcarpetas).
//   El link de cada archivo se busca por su nombre.
// - Tapas: si la ficha dice "tapa": true, se sube <carpeta de tapas>/<nombre del archivo sin .pdf>.jpg.
// - --prueba: solo muestra qué encontró, sin cargar nada (no necesita token).
// - --actualizar-links: si un título ya estaba cargado, le cambia el link de Drive (para mudar los archivos a otra cuenta).
// Necesita SANITY_API_TOKEN (Editor) en .env.local. No carga dos veces un mismo título.
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {createClient} from '@sanity/client'
import dotenv from 'dotenv'

dotenv.config({path: '.env.local'})
const args = process.argv.slice(2)
const prueba = args.includes('--prueba')
const [archivoFichas, linkCarpeta, carpetaTapas] = args.filter((a) => !a.startsWith('--'))
if (!archivoFichas || !linkCarpeta) {
  console.error('Uso: node scripts/importar-biblioteca.mjs <fichas.json> <link de la carpeta de Drive> [carpeta de tapas] [--prueba]')
  process.exit(2)
}

const normalizar = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase()
const entidades = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))

/** Lista los archivos de una carpeta pública de Drive (y sus subcarpetas) con la vista embebible. */
async function listarDrive(idCarpeta, visitadas = new Set()) {
  if (visitadas.has(idCarpeta)) return []
  visitadas.add(idCarpeta)
  const r = await fetch(`https://drive.google.com/embeddedfolderview?id=${idCarpeta}`)
  if (!r.ok) throw new Error(`Drive respondió ${r.status} para la carpeta ${idCarpeta}: ¿está compartida como "Cualquier persona con el enlace"?`)
  const html = await r.text()
  const salida = []
  const re = /id="entry-([\w-]+)"[\s\S]*?href="([^"]+)"[\s\S]*?class="flip-entry-title">([^<]*)</g
  for (const [, id, href, titulo] of html.matchAll(re)) {
    if (href.includes('/folders/')) salida.push(...(await listarDrive(id, visitadas)))
    else salida.push({id, nombre: entidades(titulo), link: `https://drive.google.com/file/d/${id}/view`})
  }
  return salida
}

const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)

const idCarpeta = linkCarpeta.match(/folders\/([\w-]+)/)?.[1] || linkCarpeta.match(/[?&]id=([\w-]+)/)?.[1] || linkCarpeta
const fichas = JSON.parse(await readFile(archivoFichas, 'utf8'))
const enDrive = await listarDrive(idCarpeta)
console.log(`En Drive: ${enDrive.length} archivo(s).`)

const faltan = []
for (const f of fichas) {
  f.drive = enDrive.find((d) => normalizar(d.nombre) === normalizar(f.archivo))
  if (!f.drive) faltan.push(f.archivo)
  console.log(`${f.drive ? '✔' : '✘'} ${f.titulo}${f.drive ? '' : `  (no encontré "${f.archivo}" en Drive)`}`)
}
if (faltan.length) { console.error(`\nFaltan ${faltan.length} archivo(s) en Drive; no cargo nada hasta que estén todos.`); process.exit(1) }
if (prueba) { console.log('\nModo prueba: no se cargó nada.'); process.exit(0) }

if (!process.env.SANITY_API_TOKEN) { console.error('Falta SANITY_API_TOKEN en .env.local'); process.exit(1) }
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

const localidades = {}
async function refLocalidad(clave) {
  if (!clave) return undefined
  if (!localidades[clave]) {
    let id = await client.fetch('*[_type == "localidad" && clave == $clave][0]._id', {clave})
    if (!id) id = (await client.createIfNotExists({_id: `localidad-${clave}`, _type: 'localidad', clave}))._id
    localidades[clave] = id
  }
  return {_type: 'reference', _ref: localidades[clave]}
}

for (const f of fichas) {
  const ya = await client.fetch('*[_type == "documentoBiblioteca" && titulo == $titulo][0]._id', {titulo: f.titulo})
  if (ya) {
    // Mudanza a otra cuenta de Drive: con --actualizar-links se cambia solo el link.
    if (args.includes('--actualizar-links')) {
      await client.patch(ya).set({linkDrive: f.drive.link}).commit()
      console.log(`↻ link actualizado: ${f.titulo}`)
    } else console.log(`= ya estaba: ${f.titulo}`)
    continue
  }
  let tapa
  if (f.tapa && carpetaTapas) {
    const archivo = path.join(carpetaTapas, f.archivo.replace(/\.pdf$/i, '.jpg'))
    const asset = await client.assets.upload('image', await readFile(archivo), {filename: `tapa-${slugify(f.titulo)}.jpg`})
    tapa = {_type: 'image', asset: {_type: 'reference', _ref: asset._id}}
  }
  const doc = await client.create({
    _type: 'documentoBiblioteca',
    titulo: f.titulo,
    slug: {_type: 'slug', current: slugify(f.titulo)},
    autor: f.autor,
    anio: f.anio,
    tipo: f.tipo,
    linkDrive: f.drive.link,
    descripcion: f.descripcion,
    ...(tapa ? {tapa} : {}),
    ...(f.localidad ? {localidad: await refLocalidad(f.localidad)} : {}),
    fechaCarga: new Date().toISOString(),
  })
  console.log(`+ ${doc.titulo}`)
}
console.log('\nListo.')
