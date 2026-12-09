import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BibliotecaBuscador from '@/components/BibliotecaBuscador'
import {getDocumentosTodos, getCantidadArchivo, getResumenPodcast} from '@/lib/queries'
import {paraEstante} from '@/lib/biblioteca'

export const metadata: Metadata = {
  title: 'Biblioteca Digital — Agrupación de Historiadores Los Quilmeros',
  description:
    'Libros, revistas y documentos sobre la historia de Quilmes, digitalizados y de libre acceso. Incluye el archivo completo de "El Quilmero".',
}

export default async function BibliotecaPage() {
  const [documentos, cantidadArchivo, podcast] = await Promise.all([
    getDocumentosTodos().catch(() => []),
    getCantidadArchivo().catch(() => 0),
    getResumenPodcast().catch(() => null),
  ])

  return (
    <>
      <Header />
      <section className="section biblioteca-page">
        <div className="wrap">
          <div className="section-head">
            <h2>Biblioteca Digital</h2>
          </div>
          <p className="biblio-intro">
            Libros, revistas, folletos y documentos sobre la historia del partido de Quilmes, digitalizados por la
            agrupación para que cualquiera pueda consultarlos, junto con el archivo de &quot;El Quilmero&quot; y nuestro
            podcast.
          </p>

          <div className="biblio-sub biblio-sub-primera" id="documentos">
            <h3>Nuestra biblioteca</h3>
          </div>
          {documentos?.length ? (
            <BibliotecaBuscador documentos={documentos.map(paraEstante)} />
          ) : (
            <p className="archivo-note">
              Todavía no hay documentos cargados. Se agregan desde /studio, en &quot;Biblioteca Digital&quot;, con el link
              de Google Drive de cada uno.
            </p>
          )}

          <div className="colecciones">
            <a className="coleccion" href="/biblioteca/podcast">
              <div className="coleccion-texto">
                <div className="coleccion-etiqueta">Colección</div>
                <h3>Podcast</h3>
                <p>
                  {podcast?.cantidad
                    ? `${podcast.cantidad} episodio${podcast.cantidad === 1 ? '' : 's'} — el último: "${podcast.ultimo?.titulo}".`
                    : 'Charlas sobre la historia de Quilmes. Muy pronto, el primer episodio.'}
                </p>
              </div>
              <span className="coleccion-ir">Escuchar el podcast →</span>
            </a>

            <a className="coleccion" href="/biblioteca/el-quilmero">
              <div className="coleccion-texto">
                <div className="coleccion-etiqueta">Colección</div>
                <h3>Archivo &quot;El Quilmero&quot;</h3>
                <p>
                  Las notas del blog &quot;El Quilmero&quot;, buscables por título
                  {cantidadArchivo ? ` — ${cantidadArchivo} notas` : ''}.
                </p>
              </div>
              <span className="coleccion-ir">Entrar al archivo →</span>
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
