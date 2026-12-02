import {defineField, defineType} from 'sanity'
import {camposFoto} from './camposFoto'

// Álbum de la galería. Las fotos se pueden arrastrar varias juntas al campo "Fotos".
export default defineType({
  name: 'album',
  title: 'Galería — álbum',
  type: 'document',
  fields: [
    defineField({name: 'titulo', title: 'Título', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      options: {source: 'titulo', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({name: 'descripcion', title: 'Descripción', type: 'text', rows: 4}),
    defineField({
      name: 'fecha',
      title: 'Fecha de publicación',
      type: 'datetime',
      description: 'Define el orden: los álbumes más nuevos aparecen primero.',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'fotos',
      title: 'Fotos',
      type: 'array',
      description: 'Podés arrastrar varias fotos juntas. Después tocá cada una para cargarle epígrafe, año y localidad.',
      of: [{type: 'image', options: {hotspot: true}, fields: camposFoto}],
      options: {layout: 'grid'},
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  orderings: [{title: 'Más nuevos primero', name: 'fechaDesc', by: [{field: 'fecha', direction: 'desc'}]}],
  preview: {
    select: {title: 'titulo', fotos: 'fotos', media: 'fotos.0'},
    prepare({title, fotos, media}) {
      const n = fotos?.length || 0
      return {title, subtitle: `${n} foto${n === 1 ? '' : 's'}`, media}
    },
  },
})
