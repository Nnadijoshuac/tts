/** @type {import('next).NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  webpack: (config, { isServer }) => {
    // Avoid including Node-only modules in browser builds
    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
      fs: false,
      path: false,
    }

    // CRITICAL: Prevent webpack from bundling pdfjs-dist at build time
    // The webpackIgnore comment in imports handles runtime loading
    if (!isServer) {
      config.externals = config.externals || []
      config.externals.push(/^pdfjs-dist/)
    }

    // Ensure pdfjs worker is loaded as asset
    config.module.rules.push({
      test: /pdf\.worker\.mjs$/,
      type: 'asset/resource',
    })

    return config
  },
}

module.exports = nextConfig
