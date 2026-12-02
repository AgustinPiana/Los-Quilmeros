'use client'

import {useState} from 'react'

// Muestra la miniatura con un botón de play y recién al tocarlo carga el reproductor de YouTube
// (así la página no carga YouTube entero de entrada).
export default function ReproductorYoutube({id, titulo, imagen}: {id: string; titulo: string; imagen?: string | null}) {
  const [activo, setActivo] = useState(false)

  return (
    <div className="reproductor">
      {activo ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={titulo}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button className="reproductor-portada" onClick={() => setActivo(true)} aria-label={`Reproducir: ${titulo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagen || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="reproductor-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
}
