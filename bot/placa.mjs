// Placa de la efeméride para Instagram: HTML que Playwright convierte en JPG.
// Mismos colores y tipografías que el sitio (Libre Baskerville + Montserrat).

export const FORMATOS = {feed: [1080, 1350], historia: [1080, 1920]}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c])

/**
 * @param ef        efeméride (titulo, texto, dia, mes, anioHistorico, categoria, imagen {url, x, y}, localidad)
 * @param opciones  formato ('feed' | 'historia'), anioActual, indice y total (carrusel), bandera (data URI)
 */
export function htmlPlaca(ef, {formato, anioActual, indice = 1, total = 1, bandera}) {
  const [ancho, alto] = FORMATOS[formato]
  const historia = formato === 'historia'
  const hace = ef.anioHistorico && ef.anioHistorico < anioActual ? anioActual - ef.anioHistorico : null
  const foto = ef.imagen?.url
    ? (/^https?:/.test(ef.imagen.url) ? `${ef.imagen.url}?w=${ancho}&q=85&auto=format` : ef.imagen.url)
    : null
  const posicion = ef.imagen ? `${Math.round((ef.imagen.x ?? 0.5) * 100)}% ${Math.round((ef.imagen.y ?? 0.5) * 100)}%` : '50% 50%'
  const pie = [ef.localidad, total > 1 && !historia ? `${indice} / ${total}` : null].filter(Boolean)

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;500;600;700&display=block" rel="stylesheet">
<style>
  :root{--azul:#1268A8;--profundo:#12344A;--marfil:#F5F1E8;--rojo:#A22929;--dorado:#E5A928;--linea:#d8cfba;--texto:#3b4752}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:${ancho}px;height:${alto}px;overflow:hidden}
  body{background:var(--marfil);color:var(--profundo);font-family:Montserrat,sans-serif;-webkit-font-smoothing:antialiased}
  .placa{height:100%;display:flex;flex-direction:column;padding:${historia ? '190px 84px 230px' : '72px 80px 64px'}}

  .cabeza{display:flex;align-items:center;gap:20px;padding-bottom:26px;border-bottom:2px solid var(--profundo)}
  .cabeza img{height:${historia ? 46 : 40}px;width:auto;display:block}
  .cabeza .nombre{font-weight:700;font-size:${historia ? 25 : 22}px;letter-spacing:.2em;text-transform:uppercase}
  .cabeza .seccion{margin-left:auto;font-weight:600;font-size:${historia ? 22 : 19}px;letter-spacing:.24em;text-transform:uppercase;color:var(--rojo)}

  .fecha{display:flex;align-items:flex-end;gap:30px;margin-top:${historia ? 64 : 44}px}
  .dia{font-family:'Libre Baskerville',serif;font-weight:700;color:var(--azul);font-size:${foto ? (historia ? 230 : 178) : historia ? 300 : 240}px;line-height:.78;letter-spacing:-.04em}
  .mes{padding-bottom:${foto ? 4 : 10}px}
  .mes .nombre-mes{font-family:'Libre Baskerville',serif;font-style:italic;font-size:${foto ? (historia ? 58 : 48) : historia ? 70 : 58}px;line-height:1}
  .mes .anio{margin-top:16px;font-weight:600;font-size:${historia ? 30 : 26}px;letter-spacing:.08em;color:var(--rojo)}
  .mes .anio span{color:var(--texto);font-weight:500;letter-spacing:.02em}

  .foto{margin-top:${historia ? 56 : 40}px;flex:${historia ? '0 0 620px' : '0 0 440px'};overflow:hidden;background:#e9e2d2}
  .foto img{width:100%;height:100%;object-fit:cover;object-position:${posicion};display:block}

  .cuerpo{flex:1;min-height:0;display:flex;flex-direction:column;${foto ? "" : "justify-content:center;"}margin-top:${historia ? 56 : 40}px}
  h1{font-family:'Libre Baskerville',serif;font-weight:700;line-height:1.14;letter-spacing:-.01em;font-size:${foto ? (historia ? 66 : 54) : historia ? 82 : 70}px}
  .bajada{${foto ? "flex:1;" : "flex:0 1 auto;"}min-height:0;overflow:hidden;margin-top:${historia ? 34 : 26}px;font-size:${foto ? (historia ? 33 : 28) : historia ? 38 : 32}px;line-height:1.55;color:var(--texto)}

  .pie{display:flex;align-items:center;gap:24px;padding-top:24px;margin-top:24px;border-top:1px solid var(--linea);font-size:${historia ? 24 : 21}px;font-weight:500;letter-spacing:.04em;color:var(--texto)}
  .pie .web{font-weight:600;color:var(--profundo)}
  .pie .extra{margin-left:auto;display:flex;gap:24px}
  .pie .extra span+span{padding-left:24px;border-left:1px solid var(--linea)}
</style></head>
<body><div class="placa">
  <div class="cabeza">
    ${bandera ? `<img src="${bandera}" alt="">` : ''}
    <div class="nombre">Los Quilmeros</div>
    <div class="seccion">Efemérides</div>
  </div>

  <div class="fecha">
    <div class="dia">${ef.dia}</div>
    <div class="mes">
      <div class="nombre-mes">de ${MESES[ef.mes - 1]}</div>
      ${ef.anioHistorico ? `<div class="anio">${ef.anioHistorico}${hace ? ` <span>· hace ${hace} año${hace === 1 ? '' : 's'}</span>` : ''}</div>` : ''}
    </div>
  </div>

  ${foto ? `<div class="foto"><img src="${esc(foto)}" alt=""></div>` : ''}

  <div class="cuerpo">
    <h1 data-ajustar>${esc(ef.titulo)}</h1>
    <p class="bajada">${esc((ef.texto || '').replace(/\s+/g, ' ').trim())}</p>
  </div>

  <div class="pie">
    <span class="web">losquilmeros.com.ar</span>
    ${pie.length ? `<span class="extra">${pie.map((p) => `<span>${esc(p)}</span>`).join('')}</span>` : ''}
  </div>
</div>
<script>
(async () => {
  await document.fonts.ready
  await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r })))
  const foto = document.querySelector('.foto img')
  if (foto && !foto.naturalWidth) document.querySelector('.foto').remove()
  // El título achica la letra hasta entrar en 3 renglones.
  const h1 = document.querySelector('h1')
  let tam = parseFloat(getComputedStyle(h1).fontSize)
  while (h1.scrollHeight > tam * 1.14 * 3 + 4 && tam > 30) { tam -= 2; h1.style.fontSize = tam + 'px' }
  // La bajada corta en una palabra entera y termina con "…" si no entra.
  const b = document.querySelector('.bajada')
  if (b.scrollHeight > b.clientHeight + 1) {
    const palabras = b.textContent.split(' ')
    let lo = 0, hi = palabras.length
    while (lo < hi) {
      const m = Math.ceil((lo + hi) / 2)
      b.textContent = palabras.slice(0, m).join(' ').replace(/[,;:.\\s]+$/, '') + '…'
      if (b.scrollHeight > b.clientHeight + 1) hi = m - 1; else lo = m
    }
    b.textContent = palabras.slice(0, lo).join(' ').replace(/[,;:.\\s]+$/, '') + '…'
    // Con muy poco lugar, mejor sin bajada que con media frase.
    if (lo < 6) b.remove()
  }
  document.body.dataset.listo = 'ok'
})()
</script>
</body></html>`
}
