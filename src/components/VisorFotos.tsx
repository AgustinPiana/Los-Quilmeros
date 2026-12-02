'use client'

import {useEffect, useRef} from 'react'
import type {FotoGaleria} from '@/lib/galeria'
import {anioFoto} from '@/lib/galeria'
import {nombreLocalidad} from '@/lib/localidades'

// Visor a pantalla completa: flechas, teclado (← → Esc) y deslizar con el dedo.
export default function VisorFotos({
  fotos,
  indice,
  alCambiar,
  alCerrar,
}: {
  fotos: FotoGaleria[]
  indice: number
  alCambiar: (i: number) => void
  alCerrar: () => void
}) {
  const foto = fotos[indice]
  const toque = useRef<number | null>(null)
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const anterior = () => alCambiar((indice - 1 + fotos.length) % fotos.length)
  const siguiente = () => alCambiar((indice + 1) % fotos.length)

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alCerrar()
      if (e.key === 'ArrowLeft') anterior()
      if (e.key === 'ArrowRight') siguiente()
    }
    window.addEventListener('keydown', teclas)
    return () => window.removeEventListener('keydown', teclas)
  })

  useEffect(() => {
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cerrarRef.current?.focus()
    return () => {
      document.body.style.overflow = previo
    }
  }, [])

  // Precarga la siguiente para que pasar de foto sea instantáneo.
  useEffect(() => {
    const sig = fotos[(indice + 1) % fotos.length]
    if (sig) new window.Image().src = sig.grande
  }, [indice, fotos])

  if (!foto) return null
  const datos = [anioFoto(foto), nombreLocalidad(foto.localidad), foto.fuente && `Fuente: ${foto.fuente}`].filter(Boolean)

  return (
    <div
      className="visor"
      role="dialog"
      aria-modal="true"
      aria-label={foto.epigrafe || 'Foto de la galería'}
      onClick={(e) => e.target === e.currentTarget && alCerrar()}
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current === null) return
        const dx = e.changedTouches[0].clientX - toque.current
        if (Math.abs(dx) > 50) (dx > 0 ? anterior : siguiente)()
        toque.current = null
      }}
    >
      <button className="visor-cerrar" onClick={alCerrar} aria-label="Cerrar" ref={cerrarRef}>
        ✕
      </button>
      {fotos.length > 1 && (
        <>
          <button className="visor-flecha visor-anterior" onClick={anterior} aria-label="Foto anterior">
            ←
          </button>
          <button className="visor-flecha visor-siguiente" onClick={siguiente} aria-label="Foto siguiente">
            →
          </button>
        </>
      )}

      <figure className="visor-figura" key={foto.key}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={foto.grande}
          alt={foto.epigrafe || ''}
          style={foto.lqip ? {backgroundImage: `url(${foto.lqip})`} : undefined}
          width={foto.ancho}
          height={foto.alto}
        />
        <figcaption className="visor-texto">
          <div className="visor-contador">
            {indice + 1} / {fotos.length}
          </div>
          {foto.epigrafe && <p className="visor-epigrafe">{foto.epigrafe}</p>}
          {!!datos.length && <p className="visor-datos">{datos.join(' · ')}</p>}
          {foto.descripcion && <p className="visor-descripcion">{foto.descripcion}</p>}
          {foto.album && (
            <a className="visor-album" href={`/galeria/${foto.album.slug}`}>
              Del álbum &quot;{foto.album.titulo}&quot; →
            </a>
          )}
        </figcaption>
      </figure>
    </div>
  )
}
