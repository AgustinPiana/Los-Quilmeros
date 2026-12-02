import {institucionesVisibles} from '@/lib/instituciones-amigas'

// Franja de logos de instituciones amigas. `compacta` es la versión del footer.
export default function InstitucionesAmigas({compacta = false}: {compacta?: boolean}) {
  const instituciones = institucionesVisibles()
  if (!instituciones.length) return null

  const logos = (
    <div className="amigas-logos">
      {instituciones.map((i) => (
        <a key={i.nombre} href={i.url} target="_blank" rel="noopener" title={i.nombre}>
          {i.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={i.logo} alt={i.nombre} className={i.invertirEnOscuro ? 'invertir-en-oscuro' : undefined} />
          ) : (
            <span className="amigas-nombre">{i.nombre}</span>
          )}
        </a>
      ))}
    </div>
  )

  if (compacta) return <div className="amigas amigas-compacta">{logos}</div>

  return (
    <section className="amigas" aria-label="Instituciones amigas">
      <div className="wrap amigas-inner">
        <h2 className="amigas-titulo">Instituciones amigas</h2>
        {logos}
      </div>
    </section>
  )
}
