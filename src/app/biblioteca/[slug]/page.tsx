import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import TapaDocumento from '@/components/TapaDocumento'
import {getDocumentoPorSlug} from '@/lib/queries'
import {nombreTipo, urlTapa} from '@/lib/biblioteca'
import {leerLinkDrive, urlVistaPrevia} from '@/lib/drive'
import {nombreLocalidad} from '@/lib/localidades'

export async function generateMetadata({params}: {params: {slug: string}}): Promise<Metadata> {
  const doc = await getDocumentoPorSlug(params.slug).catch(() => null)
  return {
    title: doc ? `${doc.titulo} — Biblioteca Digital` : 'Biblioteca Digital — Agrupación de Historiadores Los Quilmeros',
    description: doc?.descripcion?.slice(0, 160),
  }
}

export default async function DocumentoPage({params}: {params: {slug: string}}) {
  const doc = await getDocumentoPorSlug(params.slug).catch(() => null)
  if (!doc) notFound()

  const drive = leerLinkDrive(doc.linkDrive)
  const vistaPrevia = urlVistaPrevia(doc.linkDrive)
  const localidad = nombreLocalidad(doc.localidad)

  return (
    <>
      <Header />
      <article className="section documento-detalle">
        <div className="wrap">
          <a className="volver" href="/biblioteca">
            ← Volver a la biblioteca
          </a>
          <div className="documento-cabecera">
            <div className="documento-tapa">
              <TapaDocumento src={urlTapa(doc, 720)} titulo={doc.titulo} tipo={nombreTipo(doc.tipo)} autor={doc.autor} />
            </div>
            <div className="documento-datos">
              <div className="cat">{nombreTipo(doc.tipo) || 'Documento'}</div>
              <h1>{doc.titulo}</h1>
              {(doc.autor || doc.anio) && (
                <div className="fecha">{[doc.autor, doc.anio].filter(Boolean).join(' · ')}</div>
              )}
              {doc.descripcion && (
                <div className="cuerpo">
                  {doc.descripcion.split('\n\n').map((p: string, i: number) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              <div className="documento-acciones">
                <a className="boton" href={doc.linkDrive} target="_blank" rel="noopener">
                  {drive?.tipo === 'carpeta' ? 'Abrir la carpeta en Google Drive' : 'Abrir en Google Drive'}
                </a>
                {localidad && (
                  <a className="boton-secundario" href={`/biblioteca?localidad=${doc.localidad}#documentos`}>
                    Más sobre {localidad}
                  </a>
                )}
              </div>
            </div>
          </div>

          {vistaPrevia && (
            <div className="documento-lector">
              <iframe
                src={vistaPrevia}
                title={`Vista previa de ${doc.titulo}`}
                loading="lazy"
                allow="autoplay"
              />
            </div>
          )}
        </div>
      </article>
      <Footer />
    </>
  )
}
