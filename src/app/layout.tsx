import type {Metadata} from 'next'
import {Libre_Baskerville, Montserrat} from 'next/font/google'
import './globals.css'
import Revelar from '@/components/Revelar'
import Estadisticas from '@/components/Estadisticas'

const baskerville = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-serif',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://losquilmeros.com.ar'),
  title: 'Agrupación de Historiadores Los Quilmeros',
  description: 'Investigación, historia y patrimonio del partido de Quilmes.',
  openGraph: {
    title: 'Agrupación de Historiadores Los Quilmeros',
    description: 'Investigación, historia y patrimonio del partido de Quilmes.',
    url: '/',
    siteName: 'Agrupación de Historiadores Los Quilmeros',
    locale: 'es_AR',
    type: 'website',
    images: ['/isotipo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

const datosEstructurados = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Agrupación de Historiadores Los Quilmeros',
  alternateName: ['Los Quilmeros', 'Agrupación Los Quilmeros'],
  url: 'https://losquilmeros.com.ar',
  logo: 'https://losquilmeros.com.ar/isotipo.png',
  description: 'Investigación, historia y patrimonio del partido de Quilmes.',
  sameAs: [
    'https://www.facebook.com/groups/589317591242180/',
    'https://www.instagram.com/ah_losquilmeros/',
  ],
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="es">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: JSON.stringify(datosEstructurados)}}
        />
      </head>
      <body className={`${baskerville.variable} ${montserrat.variable}`}>
        {children}
        <Revelar />
        <Estadisticas />
      </body>
    </html>
  )
}
