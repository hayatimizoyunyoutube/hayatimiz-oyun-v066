/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Kaldırılan alan sözlüğü adresi eski bağlantılar için rehbere yönlenir; 404 oluşmaz.
  async redirects() {
    return [
      { source: '/alan-sozlugu', destination: '/site-rehberi', permanent: true },
      { source: '/izleme-listesi', destination: '/profil', permanent: true },
      // YouTube çekim paneli artık yalnızca yönetimde; eski genel adres korunur.
      { source: '/youtube', destination: '/yonetim/youtube-yeni', permanent: true },
    ];
  },
};

export default nextConfig;
