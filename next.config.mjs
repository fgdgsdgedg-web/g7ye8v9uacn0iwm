/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.telegram.org' },
      { protocol: 'https', hostname: 't.me' },
      { protocol: 'https', hostname: '**.vercel-storage.com' }
    ]
  },
  poweredByHeader: false,
  reactStrictMode: true
};

export default nextConfig;
