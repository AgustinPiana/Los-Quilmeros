/** @type {import('next').NextConfig} */
const nextConfig = {
  // El archivo de El Quilmero pasó a ser una colección de la Biblioteca digital.
  async redirects() {
    return [
      {source: '/archivo', destination: '/biblioteca/el-quilmero', permanent: true},
      // El podcast pasó a estar dentro de la Biblioteca Digital.
      {source: '/podcast', destination: '/biblioteca/podcast', permanent: true},
      {source: '/podcast/:slug', destination: '/biblioteca/podcast/:slug', permanent: true},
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
