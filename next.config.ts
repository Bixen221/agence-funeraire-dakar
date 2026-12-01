import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // L'espace admin (Sveltia CMS) est une page statique dans public/admin/.
  async redirects() {
    return [
      { source: "/admin", destination: "/admin/index.html", permanent: false },
      { source: "/admin/", destination: "/admin/index.html", permanent: false },
    ];
  },
};

export default nextConfig;
