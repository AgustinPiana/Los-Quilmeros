import {defineField, defineType} from 'sanity'
import {LOCALIDADES} from '../../src/lib/localidades'

// Ficha de cada localidad del mapa interactivo (/localidades).
export default defineType({
  name: 'localidad',
  title: 'Localidad (mapa)',
  type: 'document',
  fields: [
    defineField({
      name: 'clave',
      title: 'Localidad',
      type: 'string',
      description: 'Una ficha por localidad. Es la que se abre al tocarla en el mapa.',
      options: {list: LOCALIDADES.map((l) => ({title: l.nombre, value: l.clave}))},
      validation: (Rule) =>
        Rule.required().custom(async (clave, context) => {
          const {getClient, document} = context
          if (!clave || !document) return true
          const id = document._id.replace(/^drafts\./, '')
          const repetida = await getClient({apiVersion: '2024-01-01'}).fetch(
            `count(*[_type == "localidad" && clave == $clave && !(_id in [$id, "drafts." + $id])])`,
            {clave, id},
          )
          return repetida ? 'Ya hay una ficha para esta localidad.' : true
        }),
    }),
    defineField({
      name: 'fundacion',
      title: 'Fundación',
      type: 'string',
      description: 'Año o fecha de fundación. Ej: "1666" o "5 de octubre de 1909".',
    }),
    defineField({
      name: 'origenNombre',
      title: 'Origen del nombre',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'resena',
      title: 'Reseña histórica',
      type: 'text',
      rows: 10,
      description: 'Separá los párrafos con una línea en blanco.',
    }),
    defineField({
      name: 'foto',
      title: 'Fotografía',
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'epigrafe',
      title: 'Epígrafe de la foto',
      type: 'string',
      description: 'Ej: "Estación Bernal, c. 1910. Archivo de la asociación."',
    }),
  ],
  preview: {
    select: {clave: 'clave', fundacion: 'fundacion', media: 'foto'},
    prepare({clave, fundacion, media}) {
      return {
        title: LOCALIDADES.find((l) => l.clave === clave)?.nombre || 'Sin localidad',
        subtitle: fundacion ? `Fundación: ${fundacion}` : undefined,
        media,
      }
    },
  },
})
