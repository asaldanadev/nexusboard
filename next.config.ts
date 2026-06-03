const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/inventory/:path*',
        destination: 'https://inventory-api-znoz.onrender.com/:path*',
      },
      {
        source: '/api/contabilidad/:path*',
        destination: 'https://contabilidad-api-5hi2.onrender.com/:path*',
      },
    ];
  },
};

export default nextConfig;