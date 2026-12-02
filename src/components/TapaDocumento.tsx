'use client'

import {useState} from 'react'

// Tapa de un documento de la biblioteca: la imagen cargada en /studio, si no la miniatura de Drive,
// y si ninguna anda, una tapa tipográfica con el título.
export default function TapaDocumento({
  src,
  titulo,
  tipo,
  autor,
}: {
  src?: string | null
  titulo: string
  tipo?: string
  autor?: string
}) {
  const [fallo, setFallo] = useState(false)

  if (src && !fallo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="tapa-img" src={src} alt={`Tapa de ${titulo}`} loading="lazy" onError={() => setFallo(true)} />
  }

  return (
    <div className="tapa-tipografica" aria-hidden="true">
      {tipo && <span className="tapa-tipo">{tipo}</span>}
      <span className="tapa-titulo">{titulo}</span>
      {autor && <span className="tapa-autor">{autor}</span>}
    </div>
  )
}
