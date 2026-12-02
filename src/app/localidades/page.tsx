import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import MapaLocalidades, {type FichaLocalidad} from '@/components/MapaLocalidades'
import {getLocalidades} from '@/lib/queries'
import {urlFor} from '@/lib/sanity'

export const metadata: Metadata = {
  title: 'Mapa de las localidades — Asociación Los Quilmeros',
  description:
    'Mapa interactivo del partido de Quilmes: la historia de Quilmes, Bernal, Don Bosco, Ezpeleta, San Francisco Solano y el resto de sus localidades.',
}

export default async function LocalidadesPage() {
  const localidades = await getLocalidades().catch(() => [])

  const fichas: FichaLocalidad[] = (localidades || []).map((l: any) => ({
    ...l,
    foto: l.foto ? urlFor(l.foto).width(900).url() : null,
  }))

  return (
    <>
      <Header />
      <section className="section localidades-page">
        <div className="wrap">
          <div className="section-head">
            <h2>Mapa de las localidades</h2>
          </div>
          <MapaLocalidades fichas={fichas} />
        </div>
      </section>
      <Footer />
    </>
  )
}
