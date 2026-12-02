import ReproductorYoutube from './ReproductorYoutube'
import {fechaEpisodio, idYoutube, imagenEpisodio, resumenEpisodio} from '@/lib/podcast'

// El último episodio con su reproductor: se usa en la home y arriba de todo en /biblioteca/podcast.
export default function EpisodioDestacado({episodio, enHome = false}: {episodio: any; enHome?: boolean}) {
  const id = idYoutube(episodio.linkYoutube)
  return (
    <div className="ep-destacado">
      <div className="ep-destacado-video">
        {id && <ReproductorYoutube id={id} titulo={episodio.titulo} imagen={imagenEpisodio(episodio)} />}
      </div>
      <div className="ep-destacado-texto">
        <div className="ep-etiqueta">
          {enHome ? 'Podcast · ' : ''}Último episodio
          {episodio.numero ? ` · N.º ${episodio.numero}` : ''}
        </div>
        <h3>
          <a href={`/biblioteca/podcast/${episodio.slug}`}>{episodio.titulo}</a>
        </h3>
        <div className="ep-fecha">{fechaEpisodio(episodio.fecha)}</div>
        {episodio.descripcion && <p>{resumenEpisodio(episodio.descripcion)}</p>}
        <div className="documento-acciones">
          {enHome ? (
            <a className="boton" href="/biblioteca/podcast">Todos los episodios</a>
          ) : (
            <a className="boton" href={`/biblioteca/podcast/${episodio.slug}`}>Ver el episodio</a>
          )}
          <a className="boton-secundario" href={episodio.linkYoutube} target="_blank" rel="noopener">
            Ver en YouTube
          </a>
        </div>
      </div>
    </div>
  )
}
