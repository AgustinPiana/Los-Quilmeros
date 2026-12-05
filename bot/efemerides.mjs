// Bot de Instagram de Los Quilmeros (@ah_losquilmeros): cada mañana publica las efemérides del día.
// Las efemérides salen de /studio (las mismas de la página). Solo se publican las que tienen
// "¿Publicar en Instagram ese día?" activo. Varias el mismo día → un carrusel + una historia por cada una.
//
//   node bot/efemerides.mjs plan      [AAAA-MM-DD]   muestra qué publicaría (sin hacer nada)
//   node bot/efemerides.mjs generar   [AAAA-MM-DD]   arma las placas en placas/<día>/ (con Playwright)
//   node bot/efemerides.mjs publicar                 publica lo que armó "generar" (necesita IG_USER_ID e IG_ACCESS_TOKEN)
//   node bot/efemerides.mjs verificar                prueba las credenciales sin publicar nada
//
// Las placas se suben a la rama "placas-instagram" del repo (no a main, así no se redespliega el sitio)
// y Instagram las toma desde raw.githubusercontent.com. placas/publicado.json registra lo publicado:
// nunca se publica dos veces lo mismo.
import path from 'node:path'
import {readFile, writeFile, mkdir, readdir, rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {htmlPlaca, FORMATOS} from './placa.mjs'
import {hayCredenciales, publicarPosteo, publicarHistoria, verificar, pistaToken, diagnostico} from './instagram.mjs'

const RAIZ = fileURLToPath(new URL('../', import.meta.url))
const PLACAS = path.resolve(RAIZ, process.env.PLACAS_DIR || 'placas')
const REGISTRO = path.join(PLACAS, 'publicado.json')
const PLAN = path.join(RAIZ, '.plan-bot.json') // queda entre pasos de la misma tarea; no va al repo
const GUARDAR_DIAS = 60 // las placas más viejas se borran de la rama (quedan en el historial de git)
const LIMITE_CAPTION = 2200

const SANITY = {proyecto: 'gnz6ai2x', dataset: 'production'}
const SITIO = 'losquilmeros.com.ar'
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const LOCALIDADES = {
  quilmes: 'Quilmes', 'quilmes-oeste': 'Quilmes Oeste', bernal: 'Bernal', 'bernal-oeste': 'Bernal Oeste',
  'don-bosco': 'Don Bosco', ezpeleta: 'Ezpeleta', 'ezpeleta-oeste': 'Ezpeleta Oeste',
  'san-francisco-solano': 'San Francisco Solano', 'villa-la-florida': 'Villa La Florida',
}

const [modo, fechaArg] = process.argv.slice(2)

const leerJson = async (f, porDefecto) => { try { return JSON.parse(await readFile(f, 'utf8')) } catch { return porDefecto } }
const guardarJson = async (f, d) => { await mkdir(path.dirname(f), {recursive: true}); await writeFile(f, JSON.stringify(d, null, 2) + '\n') }

/** Fecha de hoy en Argentina (AAAA-MM-DD). Para probar: AHORA=2026-07-09T09:00-03:00 */
function hoyArgentina() {
  const ahora = process.env.AHORA ? new Date(process.env.AHORA) : new Date()
  return new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Argentina/Buenos_Aires'}).format(ahora)
}

const esBisiesto = (a) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0

async function efemeridesDelDia(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  // Las del 29 de febrero, los años que no son bisiestos, salen el 28.
  const dias = mes === 2 && dia === 28 && !esBisiesto(anio) ? [28, 29] : [dia]
  const query = `*[_type == "efemeride" && !(_id in path("drafts.**")) && mes == $mes && dia in $dias && publicarEnRedes != false]
    | order(destacada desc, anioHistorico asc, _createdAt asc){
      _id, titulo, "slug": slug.current, texto, textoRedes, dia, mes, anioHistorico, categoria,
      "localidad": localidad->clave,
      "imagen": select(defined(imagen.asset) => {"url": imagen.asset->url, "x": imagen.hotspot.x, "y": imagen.hotspot.y})
    }`
  const params = new URLSearchParams({query, $mes: JSON.stringify(mes), $dias: JSON.stringify(dias)})
  const r = await fetch(`https://${SANITY.proyecto}.api.sanity.io/v2024-01-01/data/query/${SANITY.dataset}?${params}`)
  if (!r.ok) throw new Error(`Sanity respondió ${r.status}: ${await r.text()}`)
  const {result} = await r.json()
  return result.map((e) => ({...e, localidad: LOCALIDADES[e.localidad] || null}))
}

// ——— Texto de la publicación ———

const hashtag = (s) => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '')
const recortar = (s, max) => {
  if (s.length <= max) return s
  const corte = s.slice(0, max - 1)
  return corte.slice(0, Math.max(corte.lastIndexOf(' '), max * 0.6)).replace(/[,;:.\s]+$/, '') + '…'
}

function caption(efes, fecha) {
  const [, mes, dia] = fecha.split('-').map(Number)
  const etiquetas = [...new Set(['#Quilmes', '#HistoriaDeQuilmes', '#Efemérides', '#LosQuilmeros', ...efes.filter((e) => e.localidad && e.localidad !== 'Quilmes').map((e) => hashtag(e.localidad))])].join(' ')
  const cierre = `Más historia de Quilmes en ${SITIO}\n\n${etiquetas}`
  const cuerpo = (e) => (e.textoRedes || e.texto || '').trim()

  if (efes.length === 1) {
    const e = efes[0]
    const cabeza = `${dia} de ${MESES[mes - 1]}${e.anioHistorico ? ` de ${e.anioHistorico}` : ''}\n${e.titulo}\n\n`
    const lugar = LIMITE_CAPTION - cabeza.length - cierre.length - 4
    return `${cabeza}${recortar(cuerpo(e), lugar)}\n\n${cierre}`
  }
  const cabeza = `Efemérides del ${dia} de ${MESES[mes - 1]}\n\n`
  const titulos = efes.map((e, i) => `${i + 1}. ${e.anioHistorico ? `${e.anioHistorico} · ` : ''}${e.titulo}\n`)
  const lugar = Math.floor((LIMITE_CAPTION - cabeza.length - cierre.length - titulos.join('').length - efes.length * 4) / efes.length)
  return cabeza + efes.map((e, i) => `${titulos[i]}${recortar(cuerpo(e), lugar)}\n\n`).join('') + cierre
}

// ——— Plan ———

async function planificar(fecha) {
  const efes = await efemeridesDelDia(fecha)
  const placas = efes.map((e, i) => ({
    clave: `${fecha}:${e._id}`,
    archivo: (e.slug || e._id).replace(/[^a-z0-9-]+/gi, '-').slice(0, 60),
    titulo: e.titulo,
    efemeride: e,
    indice: i + 1,
  }))
  return {dia: fecha, total: efes.length, caption: efes.length ? caption(efes, fecha) : '', placas}
}

function mostrar(plan) {
  if (!plan.placas.length) { console.log(`${plan.dia}: no hay efemérides para publicar.`); return }
  console.log(`${plan.dia}: ${plan.placas.length} efeméride(s) → ${plan.placas.length > 1 ? 'carrusel' : 'posteo'} + ${plan.placas.length} historia(s)`)
  for (const p of plan.placas) console.log(`  • ${p.titulo}`)
  console.log(`\n——— Texto del posteo ———\n${plan.caption}\n————————————————`)
}

// ——— Generar placas ———

async function generar(fecha) {
  const plan = await planificar(fecha)
  await rm(PLAN, {force: true})
  await limpiarViejas(fecha)
  // Corrida de respaldo: si ya salió todo, no se vuelve a armar nada.
  const registro = await leerJson(REGISTRO, {})
  if (plan.placas.length && plan.placas.every((pl) => registro[pl.clave]?.feed && registro[pl.clave]?.historia)) {
    console.log(`${fecha}: ya está todo publicado.`)
    return
  }
  mostrar(plan)
  if (!plan.placas.length) return

  const bandera = `data:image/png;base64,${(await readFile(path.join(RAIZ, 'public', 'isotipo.png'))).toString('base64')}`
  const anioActual = Number(fecha.slice(0, 4))
  const {chromium} = await import('playwright')
  const navegador = await chromium.launch(process.env.PW_CHANNEL ? {channel: process.env.PW_CHANNEL} : {})
  const carpeta = path.join(PLACAS, fecha)
  await mkdir(carpeta, {recursive: true})
  try {
    for (const pl of plan.placas) {
      pl.listas = []
      for (const formato of Object.keys(FORMATOS)) {
        const [ancho, alto] = FORMATOS[formato]
        const pg = await navegador.newPage({viewport: {width: ancho, height: alto}})
        try {
          await pg.setContent(htmlPlaca(pl.efemeride, {formato, anioActual, indice: pl.indice, total: plan.total, bandera}), {waitUntil: 'load', timeout: 30000})
          await pg.waitForSelector('body[data-listo]', {timeout: 30000})
          await pg.screenshot({path: path.join(carpeta, `${pl.archivo}-${formato}.jpg`), type: 'jpeg', quality: 92})
          pl.listas.push(formato)
        } catch (e) {
          console.error(`✘ ${pl.titulo} (${formato}): la placa no se pudo armar (${e.message}); no se publica.`)
        } finally {
          await pg.close()
        }
      }
    }
  } finally {
    await navegador.close()
  }
  await guardarJson(PLAN, plan)
  console.log(`Placas en ${path.relative(RAIZ, carpeta)}/`)
}

async function limpiarViejas(fecha) {
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - GUARDAR_DIAS)
  const corte = d.toISOString().slice(0, 10)
  for (const c of await readdir(PLACAS).catch(() => [])) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(c) && c < corte) await rm(path.join(PLACAS, c), {recursive: true, force: true})
  }
}

// ——— Publicar ———

/** Espera a que la imagen esté disponible en su URL pública (recién subida al repo). */
async function disponible(url, intentos = 12) {
  for (let i = 0; i < intentos; i++) {
    const r = await fetch(url, {method: 'HEAD'}).catch(() => null)
    if (r?.ok) return
    await new Promise((res) => setTimeout(res, 10000))
  }
  throw new Error(`La imagen no está disponible en ${url}`)
}

async function publicar() {
  const plan = await leerJson(PLAN, null)
  if (!plan?.placas?.length) { console.log('No hay placas para publicar.'); return }
  if (!hayCredenciales()) {
    console.log('Modo prueba: faltan IG_USER_ID / IG_ACCESS_TOKEN. Las placas quedaron en la rama placas-instagram pero no se publicaron.')
    return
  }
  const repo = process.env.GITHUB_REPOSITORY || 'AgustinPiana/Los-Quilmeros'
  const ref = process.env.PLACAS_REF || 'placas-instagram'
  const url = (pl, formato) => `https://raw.githubusercontent.com/${repo}/${ref}/${plan.dia}/${pl.archivo}-${formato}.jpg`

  const registro = await leerJson(REGISTRO, {})
  const anotar = async (pl, campo, id) => {
    registro[pl.clave] = {...registro[pl.clave], titulo: pl.titulo, [campo]: id, cuando: new Date().toISOString()}
    await guardarJson(REGISTRO, registro) // después de cada publicación, por si algo falla en el medio
  }
  let fallas = 0

  // Posteo: una placa o carrusel (de a 10)
  const feed = plan.placas.filter((pl) => pl.listas?.includes('feed') && !registro[pl.clave]?.feed)
  for (let i = 0; i < feed.length; i += 10) {
    const grupo = feed.slice(i, i + 10)
    try {
      const urls = grupo.map((pl) => url(pl, 'feed'))
      for (const u of urls) await disponible(u)
      const id = await publicarPosteo(urls, plan.caption)
      for (const pl of grupo) await anotar(pl, 'feed', id)
      console.log(`✔ posteo (${grupo.length} placa/s): ${id}`)
    } catch (e) { fallas++; console.error(`✘ posteo: ${e.message}`) }
  }
  // Historias: una por efeméride
  for (const pl of plan.placas.filter((x) => x.listas?.includes('historia') && !registro[x.clave]?.historia)) {
    try {
      await disponible(url(pl, 'historia'))
      const id = await publicarHistoria(url(pl, 'historia'))
      await anotar(pl, 'historia', id)
      console.log(`✔ historia "${pl.titulo}": ${id}`)
    } catch (e) { fallas++; console.error(`✘ historia "${pl.titulo}": ${e.message}`) }
  }
  if (fallas) process.exitCode = 1
}

// ——— Entrada ———

const fecha = fechaArg || hoyArgentina()
if (fechaArg && !/^\d{4}-\d{2}-\d{2}$/.test(fechaArg)) { console.error('La fecha va como AAAA-MM-DD'); process.exit(2) }

if (modo === 'plan') mostrar(await planificar(fecha))
else if (modo === 'generar') await generar(fecha)
else if (modo === 'publicar') await publicar()
else if (modo === 'verificar') {
  if (!hayCredenciales()) { console.error('Faltan los secretos IG_USER_ID / IG_ACCESS_TOKEN en GitHub.'); process.exit(1) }
  try {
    const v = await verificar()
    console.log(`✔ Credenciales OK: cuenta @${v.username} (id ${v.id}), servidor ${v.host}${v.cupo ? `, publicaciones usadas hoy: ${v.cupo.quota_usage}` : ''}`)
    if (v.distinto) console.log(`  Nota: IG_USER_ID no era el de la cuenta; usé la cuenta ${v.origen}. Podés cambiar el secreto IG_USER_ID por ${v.id}.`)
  } catch (e) {
    console.error(`✘ Instagram rechazó las credenciales (${pistaToken()}): ${e.message}`)
    const d = await diagnostico()
    console.error(`\nDiagnóstico del token:\n  Usuario:  ${d.quien}\n  Permisos: ${d.permisos}`)
    if (d.faltan.length) console.error(`  FALTAN:   ${d.faltan.join(', ')} → volvé a generar el token tildando esos permisos`)
    console.error(`  Páginas:  ${d.paginas}`)
    process.exit(1)
  }
} else { console.error('Uso: node bot/efemerides.mjs plan|generar|publicar|verificar [AAAA-MM-DD]'); process.exit(2) }
