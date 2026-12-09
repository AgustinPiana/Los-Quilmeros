import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ReproductorYoutube from '@/components/ReproductorYoutube'
import {getEpisodioPorSlug} from '@/lib/queries'
import {fechaEpisodio, idYoutube, imagenEpisodio, resumenEpisodio} from '@/lib/podcast'
import {nombreLocalidad} from '@/lib/localidades'

export async function generateMetadata({params}: {params: {slug: string}}): Promise<Metadata> {
  const ep = await getEpisodioPorSlug(params.slug).catch(() => null)
  return {
    title: ep ? `${ep.titulo} — Podcast Los Quilmeros` : 'Podcast — Agrupación de Historiadores Los Quilmeros',
    description: resumenEpisodio(ep?.descripcion).slice(0, 160) || undefined,
  }
}

export default async function EpisodioPage({params}: {params: {slug: string}}) {
  const ep = await getEpisodioPorSlug(params.slug).catch(() => null)
  if (!ep) notFound()

  const id = idYoutube(ep.linkYoutube)
  const localidad = nombreLocalidad(ep.localidad)

  return (
    <>
      <Header />
      <article className="section publicacion-detalle episodio-detalle">
        <div className="wrap wrap-angosto">
          <a className="volver" href="/biblioteca/podcast">
            ← Todos los episodios
          </a>
          <div className="cat">Podcast{ep.numero ? ` · Episodio ${ep.numero}` : ''}</div>
          <h1>{ep.titulo}</h1>
          <div className="fecha">
            {fechaEpisodio(ep.fecha)}
            {ep.invitados?.length ? ` · Con ${ep.invitados.join(', ')}` : ''}
          </div>
          {id && (
            <div className="episodio-video">
              <ReproductorYoutube id={id} titulo={ep.titulo} imagen={imagenEpisodio(ep)} />
            </div>
          )}
          {ep.descripcion && (
            <div className="cuerpo">
              {ep.descripcion.split('\n\n').map((p: string, i: number) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          <div className="documento-acciones">
            <a className="boton" href={ep.linkYoutube} target="_blank" rel="noopener">
              Ver en YouTube
            </a>
            {localidad && (
              <a className="boton-secundario" href={`/biblioteca?localidad=${ep.localidad}#documentos`}>
                Bibliografía de {localidad}
              </a>
            )}
          </div>
          {(ep.anterior || ep.siguiente) && (
            <nav className="ep-navegacion" aria-label="Otros episodios">
              {ep.anterior ? (
                <a href={`/biblioteca/podcast/${ep.anterior.slug}`}>
                  <span>← Anterior</span>
                  {ep.anterior.titulo}
                </a>
              ) : (
                <span />
              )}
              {ep.siguiente && (
                <a className="siguiente" href={`/biblioteca/podcast/${ep.siguiente.slug}`}>
                  <span>Siguiente →</span>
                  {ep.siguiente.titulo}
                </a>
              )}
            </nav>
          )}
        </div>
      </article>
      <Footer />
    </>
  )
}
