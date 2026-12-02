'use client'

import {Analytics} from '@vercel/analytics/next'

// Vercel Analytics: cuenta visitantes y páginas vistas. No cuenta el panel /studio
// (así las visitas de quienes cargan contenido no inflan los números).
export default function Estadisticas() {
  return <Analytics beforeSend={(evento) => (new URL(evento.url).pathname.startsWith('/studio') ? null : evento)} />
}
