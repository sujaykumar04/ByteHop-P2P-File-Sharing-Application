/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/upload',
        destination: 'http://localhost:8080/api/upload',
      },
      {
        source: '/api/download/:port',
        destination: 'http://localhost:8080/api/download/:port',
      },
      {
        source: '/api/health',
        destination: 'http://localhost:8080/api/health',
      },
    ];
  },
};

module.exports = nextConfig;
