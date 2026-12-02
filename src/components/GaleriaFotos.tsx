'use client'

import {useEffect, useMemo, useState} from 'react'
import type {FotoGaleria} from '@/lib/galeria'
import {anioFoto} from '@/lib/galeria'
import {LOCALIDADES, nombreLocalidad} from '@/lib/localidades'
import VisorFotos from './VisorFotos'

const decada = (anio?: number) => (anio ? Math.floor(anio / 10) * 10 : null)

// Grilla de fotos (tipo mosaico) con filtros opcionales por localidad y década, y el visor.
// variante "tira": una fila de fotos para la home, sin filtros.
export default function GaleriaFotos({
  fotos,
  filtros = false,
  variante = 'mosaico',
}: {
  fotos: FotoGaleria[]
  filtros?: boolean
  variante?: 'mosaico' | 'tira'
}) {
  const [localidad, setLocalidad] = useState('')
  const [dec, setDec] = useState<number | null>(null)
  const [abierta, setAbierta] = useState<number | null>(null)

  // /galeria?localidad=bernal llega ya filtrada (es el link que sale del mapa).
  useEffect(() => {
    if (!filtros) return
    const l = new URLSearchParams(window.location.search).get('localidad')
    if (l && fotos.some((f) => f.localidad === l)) setLocalidad(l)
  }, [filtros, fotos])

  const localidades = useMemo(
    () => LOCALIDADES.filter((l) => fotos.some((f) => f.localidad === l.clave)),
    [fotos],
  )
  const decadas = useMemo(
    () => Array.from(new Set(fotos.map((f) => decada(f.anio)).filter((d): d is number => d !== null))).sort(),
    [fotos],
  )

  const visibles = useMemo(
    () => fotos.filter((f) => (!localidad || f.localidad === localidad) && (dec === null || decada(f.anio) === dec)),
    [fotos, localidad, dec],
  )

  return (
    <>
      {filtros && (localidades.length > 1 || decadas.length > 1) && (
        <div className="galeria-filtros">
          {localidades.length > 1 && (
            <div className="galeria-filtro">
              <span className="galeria-filtro-nombre">Localidad</span>
              <div className="biblio-tipos">
                <button className={!localidad ? 'activo' : ''} onClick={() => setLocalidad('')}>
                  Todas
                </button>
                {localidades.map((l) => (
                  <button
                    key={l.clave}
                    className={localidad === l.clave ? 'activo' : ''}
                    onClick={() => setLocalidad(l.clave)}
                  >
                    {l.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}
          {decadas.length > 1 && (
            <div className="galeria-filtro">
              <span className="galeria-filtro-nombre">Década</span>
              <div className="biblio-tipos">
                <button className={dec === null ? 'activo' : ''} onClick={() => setDec(null)}>
                  Todas
                </button>
                {decadas.map((d) => (
                  <button key={d} className={dec === d ? 'activo' : ''} onClick={() => setDec(d)}>
                    {d}s
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="galeria-cuenta">
            {visibles.length} foto{visibles.length === 1 ? '' : 's'}
          </div>
        </div>
      )}

      <div className={variante === 'tira' ? 'galeria-tira' : 'galeria-mosaico'}>
        {visibles.map((f, i) => (
          <button
            key={f.key}
            className="galeria-foto"
            onClick={() => setAbierta(i)}
            aria-label={`Ver foto${f.epigrafe ? `: ${f.epigrafe}` : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={f.chica}
              alt={f.epigrafe || ''}
              width={f.ancho}
              height={f.alto}
              loading="lazy"
              style={f.lqip ? {backgroundImage: `url(${f.lqip})`} : undefined}
            />
            {(f.epigrafe || f.anio) && (
              <span className="galeria-foto-texto">
                {f.anio && <span className="galeria-foto-anio">{anioFoto(f)}</span>}
                {f.epigrafe}
                {variante === 'mosaico' && f.localidad && !localidad && (
                  <span className="galeria-foto-lugar">{nombreLocalidad(f.localidad)}</span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtros && !visibles.length && <p className="archivo-note">No hay fotos con esos filtros.</p>}

      {abierta !== null && (
        <VisorFotos fotos={visibles} indice={abierta} alCambiar={setAbierta} alCerrar={() => setAbierta(null)} />
      )}
    </>
  )
}
