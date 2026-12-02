import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import BibliotecaBuscador from '@/components/BibliotecaBuscador'
import {getDocumentosTodos, getCantidadArchivo} from '@/lib/queries'
import {paraEstante} from '@/lib/biblioteca'

export const metadata: Metadata = {
  title: 'Biblioteca digital — Asociación Los Quilmeros',
  description:
    'Libros, revistas y documentos sobre la historia de Quilmes, digitalizados y de libre acceso. Incluye el archivo completo de "El Quilmero".',
}

export default async function BibliotecaPage() {
  const [documentos, cantidadArchivo] = await Promise.all([
    getDocumentosTodos().catch(() => []),
    getCantidadArchivo().catch(() => 0),
  ])

  return (
    <>
      <Header />
      <section className="section biblioteca-page">
        <div className="wrap">
          <div className="section-head">
            <h2>Biblioteca digital</h2>
          </div>
          <p className="biblio-intro">
            Libros, revistas, folletos y documentos sobre la historia del partido de Quilmes, digitalizados por la
            asociación para que cualquiera pueda consultarlos. Todos se leen en línea o se descargan desde Google Drive.
          </p>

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

          <div className="biblio-sub">
            <h3>Documentos digitalizados</h3>
          </div>
          {documentos?.length ? (
            <BibliotecaBuscador documentos={documentos.map(paraEstante)} />
          ) : (
            <p className="archivo-note">
              Todavía no hay documentos cargados. Se agregan desde /studio, en &quot;Biblioteca digital&quot;, con el link
              de Google Drive de cada uno.
            </p>
          )}
        </div>
      </section>
      <Footer />
    </>
  )
}
