import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import {getPublicacionesTodas, getEpisodios} from '@/lib/queries'
import {episodioComoPublicacion} from '@/lib/podcast'
import {urlFor} from '@/lib/sanity'

export const metadata: Metadata = {
  title: 'Publicaciones — Agrupación de Historiadores Los Quilmeros',
  description: 'Todas las publicaciones de la Agrupación de Historiadores Los Quilmeros sobre la historia de Quilmes.',
}

export default async function PublicacionesPage() {
  const [notas, episodios] = await Promise.all([
    getPublicacionesTodas().catch(() => []),
    getEpisodios().catch(() => []),
  ])
  // Las publicaciones y los episodios del podcast, mezclados por fecha.
  const publicaciones = [
    ...(notas || []).map((p: any) => ({
      ...p,
      href: `/publicaciones/${p.slug}`,
      imagenUrl: p.imagen ? urlFor(p.imagen).width(480).height(300).url() : null,
    })),
    ...(episodios || []).map(episodioComoPublicacion),
  ].sort((a: any, b: any) => +new Date(b.fecha) - +new Date(a.fecha))

  return (
    <>
      <Header />
      <section className="section publicaciones-page">
        <div className="wrap">
          <div className="section-head">
            <h2>Publicaciones</h2>
          </div>
          <div className="publicaciones-grid">
            {(publicaciones || []).map((p: any, i: number) => (
              <a className="publicacion-card" href={p.href} key={i}>
                <div className={`img${p.esPodcast ? ' img-podcast' : ''}`}>
                  {p.imagenUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imagenUrl} alt={p.titulo} width={480} height={300} loading="lazy" />
                  ) : (
                    p.titulo
                  )}
                </div>
                <div className="body">
                  <div className="cat">{p.categoria || 'Sin categoría'}</div>
                  <h3>{p.titulo}</h3>
                  <p>{p.resumen}</p>
                  <div className="fecha">
                    {new Date(p.fecha).toLocaleDateString('es-AR', {day: '2-digit', month: 'long', year: 'numeric'})}
                  </div>
                </div>
              </a>
            ))}
          </div>
          {!publicaciones?.length && (
            <p style={{color: '#5a7186', fontSize: 14}}>
              Todavía no hay publicaciones cargadas. Se pueden cargar desde <code>/studio</code>.
            </p>
          )}
        </div>
      </section>
      <Footer />
    </>
  )
}
