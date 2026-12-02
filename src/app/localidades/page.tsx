import type {Metadata} from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import MapaLocalidades, {type FichaLocalidad} from '@/components/MapaLocalidades'
import {getLocalidades, getGaleria} from '@/lib/queries'
import {urlFor} from '@/lib/sanity'
import {armarGaleria} from '@/lib/galeria'
import {LOCALIDADES} from '@/lib/localidades'

export const metadata: Metadata = {
  title: 'Mapa de las localidades — Asociación Los Quilmeros',
  description:
    'Mapa interactivo del partido de Quilmes: la historia de Quilmes, Bernal, Don Bosco, Ezpeleta, San Francisco Solano y el resto de sus localidades.',
}

export default async function LocalidadesPage() {
  const [localidades, galeria] = await Promise.all([
    getLocalidades().catch(() => []),
    getGaleria().catch(() => null),
  ])
  const {fotos} = armarGaleria(galeria)

  // Una ficha por localidad, aunque todavía no tenga reseña cargada (así igual muestra sus fotos).
  const fichas: FichaLocalidad[] = LOCALIDADES.map(({clave}) => {
    const l = (localidades || []).find((x: any) => x.clave === clave) || {clave}
    const suyas = fotos.filter((f) => f.localidad === clave)
    return {
      ...l,
      foto: l.foto ? urlFor(l.foto).width(900).url() : null,
      fotos: suyas.slice(0, 6).map((f) => ({src: f.chica, epigrafe: f.epigrafe})),
      totalFotos: suyas.length,
    }
  })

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
