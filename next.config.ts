import type { NextConfig } from "next";

// cacheComponents/partialPrefetching (bawaan template) sengaja tidak dipakai:
// hampir semua halaman bergantung pada sesi dan data per pengguna, sehingga
// halaman dirender dinamis pada setiap permintaan.
const nextConfig: NextConfig = {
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
