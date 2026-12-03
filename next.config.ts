import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Endereços antigos continuam funcionando
  async redirects() {
    return [
      { source: "/agenda", destination: "/planejamentos", permanent: true },
      { source: "/ingredientes", destination: "/insumos", permanent: true },
      { source: "/ingredientes/:caminho*", destination: "/insumos/:caminho*", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
