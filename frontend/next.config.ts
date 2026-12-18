import type { NextConfig } from "next";

/**
 * Serveur Django (API + back-office), déduit de l'adresse de l'API : https://…/api → https://…
 * Le site relaie le back-office, son thème et les médias publics : infiniafinance.com/backoffice_infinia/
 */
const BACKEND_ORIGIN = (process.env.BACKEND_ORIGIN
  ?? (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api").replace(/\/api\/?$/, "")).replace(/\/$/, "");
const ADMIN_PATH = "backoffice_infinia";

const nextConfig: NextConfig = {
  output: "standalone", // image Docker légère
  // Django attend une barre finale (/backoffice_infinia/login/) : Next ne doit pas la retirer
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: `/${ADMIN_PATH}`, destination: `${BACKEND_ORIGIN}/${ADMIN_PATH}/` },
      // :path* perd la barre finale : règle dédiée aux adresses qui en ont une (la plupart dans Django)
      { source: `/${ADMIN_PATH}/:path+/`, destination: `${BACKEND_ORIGIN}/${ADMIN_PATH}/:path+/` },
      { source: `/${ADMIN_PATH}/`, destination: `${BACKEND_ORIGIN}/${ADMIN_PATH}/` },
      { source: `/${ADMIN_PATH}/:path*`, destination: `${BACKEND_ORIGIN}/${ADMIN_PATH}/:path*` },
      { source: "/static/:path*", destination: `${BACKEND_ORIGIN}/static/:path*` },
      { source: "/media/:path*", destination: `${BACKEND_ORIGIN}/media/:path*` },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "8000", pathname: "/media/**" },
      { protocol: "https", hostname: "**.infinia-finance.cm", pathname: "/media/**" },
    ],
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};

export default nextConfig;
