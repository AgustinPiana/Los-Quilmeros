import {defineField} from 'sanity'

// Datos de cada foto de la galería. Se usan igual en las fotos sueltas y en las fotos de un álbum.
export const camposFoto = [
  defineField({
    name: 'epigrafe',
    title: 'Epígrafe',
    type: 'string',
    description: 'Qué se ve en la foto. Ej: "Estación Bernal, andén sur".',
  }),
  defineField({
    name: 'anio',
    title: 'Año',
    type: 'number',
    description: 'Año en que se tomó la foto (aunque sea aproximado).',
    validation: (Rule) => Rule.min(1800).max(2100).integer(),
  }),
  defineField({
    name: 'aproximado',
    title: '¿El año es aproximado?',
    type: 'boolean',
    description: 'Si está activo se muestra "c. 1910".',
    initialValue: false,
  }),
  defineField({
    name: 'localidad',
    title: 'Localidad',
    type: 'reference',
    to: [{type: 'localidad'}],
  }),
  defineField({
    name: 'fuente',
    title: 'Fuente',
    type: 'string',
    description: 'De dónde viene la foto. Ej: "Archivo de la asociación" o "Gentileza familia Pérez".',
  }),
  defineField({
    name: 'descripcion',
    title: 'Descripción (opcional)',
    type: 'text',
    rows: 3,
  }),
  defineField({
    name: 'destacada',
    title: '¿Mostrar en la home?',
    type: 'boolean',
    initialValue: false,
  }),
]
