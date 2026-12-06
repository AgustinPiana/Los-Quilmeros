/** @type {import('next').NextConfig} */
const nextConfig = {
  // El archivo de El Quilmero pasó a ser una colección de la Biblioteca digital.
  async redirects() {
    return [
      {source: '/archivo', destination: '/biblioteca/el-quilmero', permanent: true},
      // El podcast pasó a estar dentro de la Biblioteca Digital.
      {source: '/podcast', destination: '/biblioteca/podcast', permanent: true},
      {source: '/podcast/:slug', destination: '/biblioteca/podcast/:slug', permanent: true},
      // El mapa de las localidades pasó a ser el filtro de la Biblioteca Digital.
      {source: '/localidades', has: [{type: 'query', key: 'l', value: '(?<l>.*)'}], destination: '/biblioteca?localidad=:l', permanent: false},
      {source: '/localidades', destination: '/biblioteca#documentos', permanent: false},
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: '*.blogspot.com' },
      { protocol: 'https', hostname: 'blogger.googleusercontent.com' },
    ],
  },
};

module.exports = nextConfig;
