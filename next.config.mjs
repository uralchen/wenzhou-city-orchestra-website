/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    esmExternals: true
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.aliyuncs.com' },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      { source: '/login', destination: '/academy/login', permanent: true },
      { source: '/student/:path*', destination: '/academy/student/:path*', permanent: false },
      { source: '/student', destination: '/academy/student', permanent: false },
      { source: '/students', destination: '/academy/student-affairs/students', permanent: false },
      { source: '/teacher', destination: '/academy/teacher', permanent: false },
      { source: '/admin', destination: '/academy/admin', permanent: false },
    ]
  },
};

export default nextConfig;




