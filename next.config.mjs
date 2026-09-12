/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        aggregateTimeout: 300,
        ignored: /[\\/](node_modules|\.git|\.next|docs)[\\/]/,
      };
    }
    return config;
  },
};

export default nextConfig;
