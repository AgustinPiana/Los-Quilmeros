import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import EpisodioDestacado from '@/components/EpisodioDestacado'
import {getEpisodios} from '@/lib/queries'
import {fechaEpisodio, idYoutube, imagenEpisodio, resumenEpisodio} from '@/lib/podcast'

export const metadata: Metadata = {
  title: 'Podcast — Biblioteca Digital — Agrupación de Historiadores Los Quilmeros',
  description: 'El podcast de la Agrupación de Historiadores Los Quilmeros: charlas sobre la historia del partido de Quilmes.',
}

export default async function PodcastPage() {
  const episodios = await getEpisodios().catch(() => [])
  const [ultimo, ...anteriores] = episodios || []

  return (
    <>
      <Header />
      <section className="section podcast-page">
        <div className="wrap">
          <a className="volver" href="/biblioteca">
            ← Biblioteca Digital
          </a>
          <div className="section-head">
            <h2>Podcast</h2>
          </div>
          <p className="biblio-intro">
            Charlas sobre la historia del partido de Quilmes: sus barrios, sus personajes y sus documentos, con
            historiadores, vecinos e invitados.
          </p>

          {ultimo ? (
            <EpisodioDestacado episodio={ultimo} />
          ) : (
            <p className="archivo-note">
              El primer episodio está en camino. Se cargan desde /studio, en &quot;Podcast&quot;, con el link de YouTube.
            </p>
          )}

          {!!anteriores.length && (
            <>
              <div className="biblio-sub">
                <h3>Episodios anteriores</h3>
              </div>
              <div className="ep-lista">
                {anteriores.map((ep: any) => {
                  const id = idYoutube(ep.linkYoutube)
                  const img = imagenEpisodio(ep, 480) || (id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null)
                  return (
                    <a className="ep-item" href={`/biblioteca/podcast/${ep.slug}`} key={ep.slug}>
                      <div className="ep-item-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {img && <img src={img} alt="" loading="lazy" />}
                      </div>
                      <div>
                        <div className="ep-etiqueta">
                          {ep.numero ? `Episodio ${ep.numero} · ` : ''}
                          {fechaEpisodio(ep.fecha)}
                        </div>
                        <h4>{ep.titulo}</h4>
                        {ep.descripcion && <p>{resumenEpisodio(ep.descripcion)}</p>}
                      </div>
                    </a>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </section>
      <Footer />
    </>
  )
}
