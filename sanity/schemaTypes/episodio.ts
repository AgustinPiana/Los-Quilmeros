import {defineField, defineType} from 'sanity'

// Cada episodio del podcast. El audio/video vive en YouTube: acá va la ficha y el link.
export default defineType({
  name: 'episodio',
  title: 'Podcast',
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
    defineField({name: 'numero', title: 'Número de episodio', type: 'number'}),
    defineField({
      name: 'fecha',
      title: 'Fecha de publicación',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'linkYoutube',
      title: 'Link de YouTube',
      type: 'url',
      description: 'El link del video, por ejemplo https://www.youtube.com/watch?v=… o https://youtu.be/…',
      validation: (Rule) =>
        Rule.required().custom((url) =>
          !url || /youtu\.be\/|youtube\.com\/(watch|embed|shorts|live)/.test(url) ? true : 'Tiene que ser un link de YouTube.',
        ),
    }),
    defineField({
      name: 'descripcion',
      title: 'Descripción',
      type: 'text',
      rows: 6,
      description: 'Separá los párrafos con una línea en blanco. El primero se usa como resumen.',
    }),
    defineField({
      name: 'invitados',
      title: 'Invitados (opcional)',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'localidad',
      title: 'Localidad relacionada (opcional)',
      type: 'reference',
      to: [{type: 'localidad'}],
      description: 'Si el episodio trata sobre una localidad, aparece en su ficha del mapa.',
    }),
    defineField({
      name: 'imagen',
      title: 'Imagen (opcional)',
      type: 'image',
      description: 'Si no cargás una, se usa la miniatura del video de YouTube.',
      options: {hotspot: true},
    }),
  ],
  orderings: [{title: 'Más nuevos primero', name: 'fechaDesc', by: [{field: 'fecha', direction: 'desc'}]}],
  preview: {
    select: {title: 'titulo', numero: 'numero', fecha: 'fecha', media: 'imagen'},
    prepare({title, numero, fecha, media}) {
      const f = fecha ? new Date(fecha).toLocaleDateString('es-AR') : ''
      return {title: numero ? `${numero}. ${title}` : title, subtitle: f, media}
    },
  },
})
