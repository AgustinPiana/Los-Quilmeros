// Genera src/data/mapa-localidades.json: los contornos de las localidades del partido de Quilmes
// como paths SVG, a partir de los límites de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL).
// Solo hace falta correrlo de nuevo si cambian los límites: `node scripts/generar-mapa.mjs`

import {writeFileSync, mkdirSync} from 'node:fs'

// id de la relación en OSM → clave y nombre con que se muestra (la clave es la que se usa en /studio)
const LOCALIDADES = [
  {osm: 2067960, clave: 'quilmes', nombre: 'Quilmes'},
  {osm: 9848177, clave: 'quilmes-oeste', nombre: 'Quilmes Oeste'},
  {osm: 9868566, clave: 'bernal', nombre: 'Bernal'},
  {osm: 9868567, clave: 'bernal-oeste', nombre: 'Bernal Oeste'},
  {osm: 2067564, clave: 'don-bosco', nombre: 'Don Bosco'},
  {osm: 2066753, clave: 'ezpeleta', nombre: 'Ezpeleta'},
  {osm: 19734399, clave: 'ezpeleta-oeste', nombre: 'Ezpeleta Oeste'},
  {osm: 2067928, clave: 'san-francisco-solano', nombre: 'San Francisco Solano'},
  {osm: 2067901, clave: 'villa-la-florida', nombre: 'Villa La Florida'},
]
const PARTIDO = 2068012

const ANCHO = 1000
const DECIMALES = 1

const ids = [...LOCALIDADES.map((l) => l.osm), PARTIDO].join(',')
const consulta = `[out:json][timeout:120];rel(id:${ids});out geom;`
const res = await fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  headers: {'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'mapa-localidades/1.0'},
  body: 'data=' + encodeURIComponent(consulta),
})
if (!res.ok) throw new Error(`Overpass respondió ${res.status}`)
const {elements} = await res.json()

// Une las vías "outer" de una relación en anillos cerrados.
function anillos(rel) {
  const tramos = rel.members
    .filter((m) => m.type === 'way' && m.role !== 'inner' && m.geometry)
    .map((m) => m.geometry.map((p) => [p.lon, p.lat]))
  const iguales = (a, b) => a[0] === b[0] && a[1] === b[1]
  const resultado = []
  while (tramos.length) {
    let anillo = tramos.shift()
    let avanzo = true
    while (!iguales(anillo[0], anillo[anillo.length - 1]) && avanzo) {
      avanzo = false
      for (let i = 0; i < tramos.length; i++) {
        const t = tramos[i]
        const fin = anillo[anillo.length - 1]
        if (iguales(t[0], fin)) anillo = anillo.concat(t.slice(1))
        else if (iguales(t[t.length - 1], fin)) anillo = anillo.concat(t.slice(0, -1).reverse())
        else continue
        tramos.splice(i, 1)
        avanzo = true
        break
      }
    }
    resultado.push(anillo)
  }
  return resultado
}

const porId = new Map(elements.map((e) => [e.id, e]))
const todos = [PARTIDO, ...LOCALIDADES.map((l) => l.osm)].map((id) => {
  const rel = porId.get(id)
  if (!rel) throw new Error(`Falta la relación ${id}`)
  return anillos(rel)
})

// Proyección equirectangular corregida por la latitud media (a esta escala alcanza).
const puntos = todos.flat(2)
const lonMin = Math.min(...puntos.map((p) => p[0]))
const lonMax = Math.max(...puntos.map((p) => p[0]))
const latMin = Math.min(...puntos.map((p) => p[1]))
const latMax = Math.max(...puntos.map((p) => p[1]))
const k = Math.cos((((latMin + latMax) / 2) * Math.PI) / 180)
const escala = ANCHO / ((lonMax - lonMin) * k)
const ALTO = Math.round((latMax - latMin) * escala)
const proyectar = ([lon, lat]) => [(lon - lonMin) * k * escala, (latMax - lat) * escala]
const r = (n) => Number(n.toFixed(DECIMALES))

const aPath = (rings) =>
  rings
    .map((ring) => {
      const pts = ring.map(proyectar)
      return 'M' + pts.map(([x, y]) => `${r(x)} ${r(y)}`).join('L') + 'Z'
    })
    .join('')

// Centroide del anillo más grande, para ubicar el nombre.
function centro(rings) {
  const area = (pts) => pts.reduce((s, p, i) => {
    const q = pts[(i + 1) % pts.length]
    return s + p[0] * q[1] - q[0] * p[1]
  }, 0) / 2
  const pts = rings.map((ring) => ring.map(proyectar)).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]
  const A = area(pts)
  let cx = 0
  let cy = 0
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]
    const f = p[0] * q[1] - q[0] * p[1]
    cx += (p[0] + q[0]) * f
    cy += (p[1] + q[1]) * f
  })
  return [r(cx / (6 * A)), r(cy / (6 * A))]
}

const salida = {
  ancho: ANCHO,
  alto: ALTO,
  partido: aPath(todos[0]),
  localidades: LOCALIDADES.map((l, i) => ({
    clave: l.clave,
    nombre: l.nombre,
    path: aPath(todos[i + 1]),
    centro: centro(todos[i + 1]),
  })),
}

mkdirSync('src/data', {recursive: true})
writeFileSync('src/data/mapa-localidades.json', JSON.stringify(salida))
console.log(`Listo: ${salida.localidades.length} localidades, ${ANCHO}x${ALTO}`)
