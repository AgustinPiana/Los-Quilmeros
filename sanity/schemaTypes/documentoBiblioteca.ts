import {defineField, defineType} from 'sanity'
import {TIPOS_DOCUMENTO} from '../../src/lib/tipos-documento'

// Cada libro o documento digitalizado de la Biblioteca digital. El archivo vive en Google Drive:
// acá solo va la ficha y el link (el archivo o carpeta tiene que estar compartido como
// "Cualquier persona con el enlace").
export default defineType({
  name: 'documentoBiblioteca',
  title: 'Biblioteca digital',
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
    defineField({name: 'autor', title: 'Autor/a', type: 'string'}),
    defineField({
      name: 'anio',
      title: 'Año',
      type: 'string',
      description: 'Ej: "1936", "c. 1910" o "1950-1960".',
    }),
    defineField({
      name: 'tipo',
      title: 'Tipo',
      type: 'string',
      options: {list: TIPOS_DOCUMENTO},
      initialValue: 'libro',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'linkDrive',
      title: 'Link de Google Drive',
      type: 'url',
      description:
        'El link de "Compartir" del archivo (o de la carpeta). En Drive tiene que estar compartido como "Cualquier persona con el enlace".',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'descripcion',
      title: 'Descripción',
      type: 'text',
      rows: 5,
    }),
    defineField({
      name: 'tapa',
      title: 'Tapa (opcional)',
      type: 'image',
      description: 'Si no cargás una, se usa la vista previa de Drive cuando existe.',
      options: {hotspot: true},
    }),
    defineField({
      name: 'localidad',
      title: 'Localidad relacionada (opcional)',
      type: 'reference',
      to: [{type: 'localidad'}],
      description: 'Si el documento trata sobre una localidad, aparece en su ficha del mapa.',
    }),
    defineField({
      name: 'fechaCarga',
      title: 'Fecha de carga',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
  ],
  orderings: [
    {title: 'Últimos cargados', name: 'cargaDesc', by: [{field: 'fechaCarga', direction: 'desc'}]},
    {title: 'Título', name: 'tituloAsc', by: [{field: 'titulo', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'titulo', autor: 'autor', anio: 'anio', media: 'tapa'},
    prepare({title, autor, anio, media}) {
      return {title, subtitle: [autor, anio].filter(Boolean).join(' · '), media}
    },
  },
})
