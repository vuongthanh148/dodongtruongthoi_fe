import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async redirects() {
    // Articles that were taken down (wrong sizes, prices or products): send readers to the list.
    return ['chon-tranh-theo-menh', 'kich-thuoc-tranh', 'bay-dinh-dong', 'bao-quan-do-dong', 'y-nghia-mat-trong', 'qua-tang-tan-gia'].map(
      (id) => ({ source: `/cam-nang/${id}`, destination: '/cam-nang', permanent: true }),
    )
  },
  async rewrites() {
    // In production NEXT_PUBLIC_API_URL is set, so the app calls the backend
    // directly (absolute URLs) and this rewrite is unused. Locally it proxies
    // /api/* to the dev backend so the app works without CORS.
    if (process.env.NEXT_PUBLIC_API_URL) {
      return []
    }
    const target = process.env.API_PROXY_TARGET || 'http://localhost:8080'
    return [
      {
        source: '/api/:path*',
        destination: `${target}/api/:path*`,
      },
    ]
  },
};

export default nextConfig;
