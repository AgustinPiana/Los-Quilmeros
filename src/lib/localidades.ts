// Las 9 localidades del partido de Quilmes. La clave une la ficha cargada en /studio con su
// forma en el mapa (src/data/mapa-localidades.json, generado con scripts/generar-mapa.mjs).
export const LOCALIDADES = [
  {clave: 'quilmes', nombre: 'Quilmes'},
  {clave: 'quilmes-oeste', nombre: 'Quilmes Oeste'},
  {clave: 'bernal', nombre: 'Bernal'},
  {clave: 'bernal-oeste', nombre: 'Bernal Oeste'},
  {clave: 'don-bosco', nombre: 'Don Bosco'},
  {clave: 'ezpeleta', nombre: 'Ezpeleta'},
  {clave: 'ezpeleta-oeste', nombre: 'Ezpeleta Oeste'},
  {clave: 'san-francisco-solano', nombre: 'San Francisco Solano'},
  {clave: 'villa-la-florida', nombre: 'Villa La Florida'},
] as const

export const nombreLocalidad = (clave?: string) => LOCALIDADES.find((l) => l.clave === clave)?.nombre
