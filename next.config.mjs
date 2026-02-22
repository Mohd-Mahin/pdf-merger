/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {},
  webpack: (config) => {
    // Prevent canvas from being bundled (not available in browser)
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
