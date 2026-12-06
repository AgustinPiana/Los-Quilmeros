'use client'

import {useState} from 'react'
import mapa from '@/data/mapa-localidades.json'

// Ajustes a mano de los nombres dentro del mapa: dónde van y en cuántos renglones.
const ETIQUETAS: Record<string, {lineas: string[]; x?: number; y?: number}> = {
  'quilmes-oeste': {lineas: ['Quilmes', 'Oeste']},
  'bernal-oeste': {lineas: ['Bernal', 'Oeste']},
  'ezpeleta-oeste': {lineas: ['Ezpeleta', 'Oeste'], y: 668},
  'san-francisco-solano': {lineas: ['San Francisco', 'Solano'], x: 200, y: 850},
  'villa-la-florida': {lineas: ['Villa La', 'Florida'], x: 360, y: 715},
  'don-bosco': {lineas: ['Don', 'Bosco'], x: 370},
}

/** Mapa del partido que filtra la biblioteca por localidad. Tocar la elegida de nuevo la suelta. */
export default function MapaFiltro({
  elegida,
  onElegir,
  cantidades,
}: {
  elegida: string
  onElegir: (clave: string) => void
  cantidades: Record<string, number>
}) {
  const [encima, setEncima] = useState<string | null>(null)
  const elegir = (clave: string) => onElegir(elegida === clave ? '' : clave)

  return (
    <div className="mapa-filtro">
      <p className="mapa-filtro-ayuda">Tocá una localidad para ver su bibliografía.</p>
      <svg
        className="mapa-svg"
        viewBox={`-40 -20 ${mapa.ancho + 80} ${mapa.alto + 40}`}
        role="group"
        aria-label="Mapa del partido de Quilmes: elegí una localidad para filtrar la biblioteca"
      >
        <text className="mapa-rio" x={945} y={215} transform="rotate(44 945 215)">
          Río de la Plata
        </text>
        <path className="mapa-partido" d={mapa.partido} />
        {mapa.localidades.map((l) => {
          const n = cantidades[l.clave] || 0
          return (
            <path
              key={l.clave}
              d={l.path}
              className={`mapa-localidad${elegida === l.clave ? ' elegida' : ''}${encima === l.clave ? ' encima' : ''}${n ? '' : ' sin-titulos'}`}
              role="button"
              tabIndex={0}
              aria-label={`${l.nombre}: ${n} título${n === 1 ? '' : 's'}`}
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
            >
              <title>{`${l.nombre} · ${n} título${n === 1 ? '' : 's'}`}</title>
            </path>
          )
        })}
        {mapa.localidades.map((l) => {
          const et = ETIQUETAS[l.clave] || {lineas: [l.nombre]}
          const x = et.x ?? l.centro[0]
          const y = (et.y ?? l.centro[1]) - ((et.lineas.length - 1) * 30) / 2
          return (
            <text key={l.clave} className={`mapa-etiqueta${elegida === l.clave ? ' elegida' : ''}`} x={x} y={y} aria-hidden="true">
              {et.lineas.map((linea, i) => (
                <tspan key={i} x={x} dy={i ? 30 : 0}>
                  {linea}
                </tspan>
              ))}
            </text>
          )
        })}
      </svg>
      <p className="mapa-fuente">
        Límites: ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          colaboradores de OpenStreetMap
        </a>
      </p>
    </div>
  )
}
