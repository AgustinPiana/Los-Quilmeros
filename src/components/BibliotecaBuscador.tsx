'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import TapaDocumento from './TapaDocumento'
import MapaFiltro from './MapaFiltro'
import {nombreLocalidad} from '@/lib/localidades'

export type DocumentoLista = {
  titulo: string
  slug: string
  autor?: string
  anio?: string
  tipo?: string
  tipoNombre?: string
  tapa?: string | null
  localidad?: string
}

const sinTildes = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function BibliotecaBuscador({documentos}: {documentos: DocumentoLista[]}) {
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('')
  const [localidad, setLocalidad] = useState('')
  const resultadosRef = useRef<HTMLDivElement>(null)

  // /biblioteca?localidad=bernal: la bibliografía de una localidad (el botón de su ficha en el mapa).
  useEffect(() => {
    const l = new URLSearchParams(window.location.search).get('localidad')
    if (l && nombreLocalidad(l)) setLocalidad(l)
  }, [])

  // Elegir en el mapa (o soltar con ''). Queda en la URL para poder compartir el link.
  const elegirLocalidad = (clave: string) => {
    setLocalidad(clave)
    const url = new URL(window.location.href)
    if (clave) url.searchParams.set('localidad', clave)
    else url.searchParams.delete('localidad')
    window.history.replaceState(null, '', url)
    // En el celular el mapa queda arriba de la lista: la acercamos.
    if (clave && window.innerWidth < 860) {
      requestAnimationFrame(() => resultadosRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'}))
    }
  }
  const quitarLocalidad = () => elegirLocalidad('')

  // Cuántos títulos tiene cada localidad, para el mapa.
  const cantidades = useMemo(() => {
    const c: Record<string, number> = {}
    documentos.forEach((d) => d.localidad && (c[d.localidad] = (c[d.localidad] || 0) + 1))
    return c
  }, [documentos])

  // Solo se ofrecen como filtro los tipos que efectivamente tienen documentos.
  const tipos = useMemo(() => {
    const vistos = new Map<string, string>()
    documentos.forEach((d) => d.tipo && vistos.set(d.tipo, d.tipoNombre || d.tipo))
    return Array.from(vistos, ([valor, nombre]) => ({valor, nombre}))
  }, [documentos])

  const filtrados = useMemo(() => {
    const q = sinTildes(busqueda.trim())
    return documentos.filter(
      (d) =>
        (!tipo || d.tipo === tipo) &&
        (!localidad || d.localidad === localidad) &&
        (!q || sinTildes(d.titulo).includes(q) || sinTildes(d.autor).includes(q)),
    )
  }, [busqueda, tipo, localidad, documentos])

  return (
    <div className="biblio-con-mapa">
      <MapaFiltro elegida={localidad} onElegir={elegirLocalidad} cantidades={cantidades} />
      <div className="biblio-resultados" ref={resultadosRef}>
      {localidad && (
        <div className="biblio-localidad">
          <h3>Bibliografía de {nombreLocalidad(localidad)}</h3>
          <button onClick={quitarLocalidad}>Ver toda la biblioteca ✕</button>
        </div>
      )}

      <div className="biblio-filtros">
        <div className="archivo-buscador">
          <input
            type="text"
            placeholder="Buscar por título o autor…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar en la biblioteca por título o autor"
          />
        </div>
        {tipos.length > 1 && (
          <div className="biblio-tipos" role="group" aria-label="Filtrar por tipo">
            <button className={!tipo ? 'activo' : ''} onClick={() => setTipo('')}>
              Todos
            </button>
            {tipos.map((t) => (
              <button key={t.valor} className={tipo === t.valor ? 'activo' : ''} onClick={() => setTipo(t.valor)}>
                {t.nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="estante">
        {filtrados.map((d) => (
          <a className="libro" href={`/biblioteca/${d.slug}`} key={d.slug}>
            <div className="libro-tapa">
              <TapaDocumento src={d.tapa} titulo={d.titulo} tipo={d.tipoNombre} autor={d.autor} />
            </div>
            <div className="libro-tipo">{d.tipoNombre}</div>
            <h4>{d.titulo}</h4>
            {(d.autor || d.anio) && <p>{[d.autor, d.anio].filter(Boolean).join(' · ')}</p>}
          </a>
        ))}
      </div>

      {!filtrados.length && (
        <p className="archivo-note">
          {localidad && !busqueda && !tipo
            ? `Todavía no hay documentos sobre ${nombreLocalidad(localidad)} en la biblioteca.`
            : 'No encontramos ningún documento con esa búsqueda. Probá con otra palabra.'}
        </p>
      )}
      </div>
    </div>
  )
}
