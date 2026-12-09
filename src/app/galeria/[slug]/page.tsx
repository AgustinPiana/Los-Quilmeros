import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GaleriaFotos from '@/components/GaleriaFotos'
import {getGaleria} from '@/lib/queries'
import {armarGaleria} from '@/lib/galeria'

async function buscarAlbum(slug: string) {
  const datos = await getGaleria().catch(() => null)
  return armarGaleria(datos).albumes.find((a) => a.slug === slug)
}

export async function generateMetadata({params}: {params: {slug: string}}): Promise<Metadata> {
  const album = await buscarAlbum(params.slug)
  return {
    title: album ? `${album.titulo} — Galería Los Quilmeros` : 'Galería — Agrupación de Historiadores Los Quilmeros',
    description: album?.descripcion?.slice(0, 160),
    openGraph: album?.portada ? {images: [album.portada.chica]} : undefined,
  }
}

export default async function AlbumPage({params}: {params: {slug: string}}) {
  const album = await buscarAlbum(params.slug)
  if (!album) notFound()

  return (
    <>
      <Header />
      <section className="section galeria-page">
        <div className="wrap">
          <a className="volver" href="/galeria">
            ← Galería
          </a>
          <div className="section-head">
            <h2>{album.titulo}</h2>
            <span className="galeria-cuenta">
              {album.fotos.length} foto{album.fotos.length === 1 ? '' : 's'}
            </span>
          </div>
          {album.descripcion && (
            <div className="biblio-intro album-descripcion">
              {album.descripcion.split('\n\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          <GaleriaFotos fotos={album.fotos} />
        </div>
      </section>
      <Footer />
    </>
  )
}
