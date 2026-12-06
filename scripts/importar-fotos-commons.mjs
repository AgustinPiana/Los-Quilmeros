// Crea un álbum de la galería con fotos de dominio público de Wikimedia Commons.
//   node scripts/importar-fotos-commons.mjs scripts/album-quilmes-de-antes.json
// Necesita SANITY_API_TOKEN (Editor) en .env.local. Si el álbum ya existe (mismo título), no hace nada.
import {readFile} from 'node:fs/promises'
import {createClient} from '@sanity/client'
import dotenv from 'dotenv'

dotenv.config({path: '.env.local'})
const album = JSON.parse(await readFile(process.argv[2], 'utf8'))
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})
const UA = {'User-Agent': 'LosQuilmerosSitio/1.0 (sitio de historia local)'}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

if (await client.fetch('*[_type == "album" && titulo == $t][0]._id', {t: album.titulo})) {
  console.log(`El álbum "${album.titulo}" ya existe.`)
  process.exit(0)
}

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

const fotos = []
for (const f of album.fotos) {
  // URL del archivo original en Commons
  const info = await (await fetch(`https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url&titles=${encodeURIComponent(f.commons)}`, {headers: UA})).json()
  const url = Object.values(info.query.pages)[0].imageinfo[0].url
  await dormir(3000)
  const r = await fetch(url, {headers: UA})
  if (!r.ok) throw new Error(`No pude bajar ${f.commons}: ${r.status}`)
  const asset = await client.assets.upload('image', Buffer.from(await r.arrayBuffer()), {filename: f.commons.replace(/^File:/, '')})
  fotos.push({
    _type: 'image',
    _key: slugify(f.commons).slice(0, 40),
    asset: {_type: 'reference', _ref: asset._id},
    epigrafe: f.epigrafe,
    anio: f.anio,
    aproximado: !!f.aproximado,
    ...(f.localidad ? {localidad: await refLocalidad(f.localidad)} : {}),
    fuente: `Wikimedia Commons, dominio público (${f.commons.replace(/^File:/, '')})`,
    ...(f.descripcion ? {descripcion: f.descripcion} : {}),
    destacada: !!f.destacada,
  })
  console.log(`✔ ${f.epigrafe}`)
  await dormir(3000)
}

await client.create({
  _type: 'album',
  titulo: album.titulo,
  slug: {_type: 'slug', current: slugify(album.titulo)},
  descripcion: album.descripcion,
  fecha: new Date().toISOString(),
  fotos,
})
console.log(`\nÁlbum "${album.titulo}" creado con ${fotos.length} fotos.`)
