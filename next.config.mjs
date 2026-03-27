/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed: eslint option (no longer supported in next.config)
  // ESLint is now handled purely via CLI / package.json scripts

  // Partial Prerendering (PPR) via Cache Components (replaces experimental.ppr)
  cacheComponents: true,

  // Recommended performance settings
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // Optional: Enable React Compiler for even better performance (Next.js 15+)
  // experimental: {
  //   reactCompiler: true,
  // },
};

export default nextConfig;
