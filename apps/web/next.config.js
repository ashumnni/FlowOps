/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@flowops/shared', '@flowops/ui'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'date-fns', 'framer-motion'],
  },
  images: {
    domains: ['images.unsplash.com', 'lh3.googleusercontent.com'],
  },
};

module.exports = nextConfig;
