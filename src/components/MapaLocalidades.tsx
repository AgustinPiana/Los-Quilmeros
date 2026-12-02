'use client'

import {useEffect, useRef, useState} from 'react'
import mapa from '@/data/mapa-localidades.json'

export type FichaLocalidad = {
  clave: string
  fundacion?: string
  origenNombre?: string
  resena?: string
  foto?: string | null
  epigrafe?: string
  publicaciones?: {titulo: string; slug: string}[]
  efemerides?: {titulo: string; slug: string; dia: number; mes: number; anioHistorico?: number}[]
  documentos?: {titulo: string; slug: string; autor?: string; anio?: string}[]
  episodios?: {titulo: string; slug: string; numero?: number}[]
  fotos?: {src: string; epigrafe?: string}[]
  totalFotos?: number
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

// Ajustes a mano de los nombres dentro del mapa: dónde van y en cuántos renglones.
const ETIQUETAS: Record<string, {lineas: string[]; x?: number; y?: number}> = {
  'quilmes-oeste': {lineas: ['Quilmes', 'Oeste']},
  'bernal-oeste': {lineas: ['Bernal', 'Oeste']},
  'ezpeleta-oeste': {lineas: ['Ezpeleta', 'Oeste'], y: 668},
  'san-francisco-solano': {lineas: ['San Francisco', 'Solano'], x: 200, y: 850},
  'villa-la-florida': {lineas: ['Villa La', 'Florida'], x: 360, y: 715},
  'don-bosco': {lineas: ['Don', 'Bosco'], x: 370},
}

export default function MapaLocalidades({fichas}: {fichas: FichaLocalidad[]}) {
  const [elegida, setElegida] = useState<string | null>(null)
  const [encima, setEncima] = useState<string | null>(null)
  const fichaRef = useRef<HTMLDivElement>(null)

  // Permite compartir el link a una localidad: /localidades?l=bernal
  useEffect(() => {
    const l = new URLSearchParams(window.location.search).get('l')
    if (l && mapa.localidades.some((x) => x.clave === l)) setElegida(l)
  }, [])

  const elegir = (clave: string) => {
    setElegida(clave)
    const url = new URL(window.location.href)
    url.searchParams.set('l', clave)
    window.history.replaceState(null, '', url)
    // En pantallas angostas la ficha queda debajo del mapa: la acercamos.
    if (window.innerWidth < 860) {
      requestAnimationFrame(() => fichaRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'}))
    }
  }

  const localidad = mapa.localidades.find((l) => l.clave === elegida)
  const ficha = fichas.find((f) => f.clave === elegida)

  return (
    <div className="mapa-layout">
      <div className="mapa-col">
        <svg
          className="mapa-svg"
          viewBox={`-40 -20 ${mapa.ancho + 80} ${mapa.alto + 40}`}
          role="group"
          aria-label="Mapa del partido de Quilmes con sus localidades"
        >
          <text className="mapa-rio" x={945} y={215} transform="rotate(44 945 215)">
            Río de la Plata
          </text>
          <path className="mapa-partido" d={mapa.partido} />
          {mapa.localidades.map((l) => (
            <path
              key={l.clave}
              d={l.path}
              className={`mapa-localidad${elegida === l.clave ? ' elegida' : ''}${encima === l.clave ? ' encima' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={l.nombre}
              aria-pressed={elegida === l.clave}
              onClick={() => elegir(l.clave)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  elegir(l.clave)
                }
              }}
              onMouseEnter={() => setEncima(l.clave)}
              onMouseLeave={() => setEncima(null)}
            />
          ))}
          {mapa.localidades.map((l) => {
            const et = ETIQUETAS[l.clave] || {lineas: [l.nombre]}
            const x = et.x ?? l.centro[0]
            const y = (et.y ?? l.centro[1]) - ((et.lineas.length - 1) * 30) / 2
            return (
              <text
                key={l.clave}
                className={`mapa-etiqueta${elegida === l.clave ? ' elegida' : ''}`}
                x={x}
                y={y}
                aria-hidden="true"
              >
                {et.lineas.map((linea, i) => (
                  <tspan key={i} x={x} dy={i ? 30 : 0}>
                    {linea}
                  </tspan>
                ))}
              </text>
            )
          })}
        </svg>

        <div className="mapa-lista" role="group" aria-label="Localidades">
          {mapa.localidades.map((l) => (
            <button
              key={l.clave}
              className={elegida === l.clave ? 'activo' : ''}
              onClick={() => elegir(l.clave)}
              onMouseEnter={() => setEncima(l.clave)}
              onMouseLeave={() => setEncima(null)}
            >
              {l.nombre}
            </button>
          ))}
        </div>
        <p className="mapa-fuente">
          Límites de localidades: ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            colaboradores de OpenStreetMap
          </a>
          .
        </p>
      </div>

      <div className="ficha-col" ref={fichaRef} aria-live="polite">
        {!localidad ? (
          <div className="ficha-vacia">
            <div className="ficha-etiqueta">Partido de Quilmes</div>
            <h2>Nueve localidades, una historia</h2>
            <p>
              Tocá una localidad en el mapa para conocer su historia: cuándo se fundó, de dónde viene su nombre y
              las fotos, publicaciones, efemérides, documentos y episodios del podcast que hablan de ella.
            </p>
          </div>
        ) : (
          <article className="ficha" key={localidad.clave}>
            <div className="ficha-etiqueta">Localidad</div>
            <h2>{localidad.nombre}</h2>
            {ficha?.fundacion && (
              <div className="ficha-fundacion">
                Fundación: <strong>{ficha.fundacion}</strong>
              </div>
            )}

            {ficha?.foto && (
              <figure className="ficha-foto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ficha.foto} alt={ficha.epigrafe || localidad.nombre} />
                {ficha.epigrafe && <figcaption>{ficha.epigrafe}</figcaption>}
              </figure>
            )}

            {ficha?.origenNombre && (
              <div className="ficha-origen">
                <h3>Origen del nombre</h3>
                <p>{ficha.origenNombre}</p>
              </div>
            )}

            {ficha?.resena ? (
              <div className="ficha-resena">
                {ficha.resena.split('\n\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : (
              <p className="ficha-pendiente">
                Todavía estamos preparando la historia de {localidad.nombre}. Muy pronto va a estar acá.
              </p>
            )}

            {!!ficha?.fotos?.length && (
              <div className="ficha-relacionados">
                <h3>Fotos</h3>
                <a className="ficha-fotos" href={`/galeria?localidad=${localidad.clave}`}>
                  {ficha.fotos.map((f, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={f.src} alt={f.epigrafe || ''} loading="lazy" />
                  ))}
                </a>
                <a className="ficha-ver-mas" href={`/galeria?localidad=${localidad.clave}`}>
                  Ver {ficha.totalFotos} foto{ficha.totalFotos === 1 ? '' : 's'} de {localidad.nombre} en la galería →
                </a>
              </div>
            )}

            {!!ficha?.publicaciones?.length && (
              <div className="ficha-relacionados">
                <h3>Publicaciones</h3>
                <ul>
                  {ficha.publicaciones.map((p) => (
                    <li key={p.slug}>
                      <a href={`/publicaciones/${p.slug}`}>{p.titulo}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!!ficha?.efemerides?.length && (
              <div className="ficha-relacionados">
                <h3>Efemérides</h3>
                <ul>
                  {ficha.efemerides.map((e) => (
                    <li key={e.slug}>
                      <a href={`/efemerides/${e.slug}`}>
                        <span className="ficha-dato">
                          {e.dia} {MESES[e.mes - 1]}
                          {e.anioHistorico ? ` ${e.anioHistorico}` : ''}
                        </span>
                        {e.titulo}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!!ficha?.documentos?.length && (
              <div className="ficha-relacionados">
                <h3>En la biblioteca</h3>
                <ul>
                  {ficha.documentos.map((d) => (
                    <li key={d.slug}>
                      <a href={`/biblioteca/${d.slug}`}>
                        {d.titulo}
                        {(d.autor || d.anio) && (
                          <span className="ficha-dato-fin">{[d.autor, d.anio].filter(Boolean).join(' · ')}</span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!!ficha?.episodios?.length && (
              <div className="ficha-relacionados">
                <h3>En el podcast</h3>
                <ul>
                  {ficha.episodios.map((e) => (
                    <li key={e.slug}>
                      <a href={`/podcast/${e.slug}`}>
                        {e.numero ? <span className="ficha-dato">Episodio {e.numero}</span> : null}
                        {e.titulo}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  )
}
