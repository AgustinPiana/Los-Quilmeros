import {defineField, defineType} from 'sanity'
import {camposFoto} from './camposFoto'

// Foto suelta de la galería (las que no forman parte de un álbum).
export default defineType({
  name: 'foto',
  title: 'Galería — foto suelta',
  type: 'document',
  fields: [
    defineField({
      name: 'imagen',
      title: 'Foto',
      type: 'image',
      options: {hotspot: true},
      validation: (Rule) => Rule.required(),
    }),
    ...camposFoto,
  ],
  preview: {
    select: {title: 'epigrafe', anio: 'anio', media: 'imagen'},
    prepare({title, anio, media}) {
      return {title: title || 'Sin epígrafe', subtitle: anio ? String(anio) : undefined, media}
    },
  },
})
