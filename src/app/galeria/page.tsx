import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GaleriaFotos from '@/components/GaleriaFotos'
import {getGaleria} from '@/lib/queries'
import {armarGaleria} from '@/lib/galeria'

export const metadata: Metadata = {
  title: 'Galería — Agrupación de Historiadores Los Quilmeros',
  description: 'Fotos históricas del partido de Quilmes: sus localidades, calles, edificios y su gente.',
}

export default async function GaleriaPage() {
  const datos = await getGaleria().catch(() => null)
  const {fotos, albumes} = armarGaleria(datos)

  return (
    <>
      <Header />
      <section className="section galeria-page">
        <div className="wrap">
          <div className="section-head">
            <h2>Galería</h2>
          </div>
          <p className="biblio-intro">
            Fotos históricas del partido de Quilmes: sus calles, edificios, celebraciones y su gente. Tocá cualquier
            foto para verla grande con sus datos.
          </p>

          {!!albumes.length && (
            <>
              <div className="biblio-sub">
                <h3>Álbumes</h3>
              </div>
              <div className="albumes">
                {albumes.map((a) => (
                  <a className="album" href={`/galeria/${a.slug}`} key={a.slug}>
                    <div className="album-portada">
                      {a.portada && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.portada.chica}
                          alt=""
                          loading="lazy"
                          style={a.portada.lqip ? {backgroundImage: `url(${a.portada.lqip})`} : undefined}
                        />
                      )}
                    </div>
                    <h4>{a.titulo}</h4>
                    <p>
                      {a.fotos.length} foto{a.fotos.length === 1 ? '' : 's'}
                    </p>
                  </a>
                ))}
              </div>
            </>
          )}

          <div className="biblio-sub">
            <h3>Todas las fotos</h3>
          </div>
          {fotos.length ? (
            <GaleriaFotos fotos={fotos} filtros />
          ) : (
            <p className="archivo-note">
              Todavía no hay fotos cargadas. Se suben desde /studio, en &quot;Galería — álbum&quot; (varias juntas) o
              &quot;Galería — foto suelta&quot;.
            </p>
          )}
        </div>
      </section>
      <Footer />
    </>
  )
}
