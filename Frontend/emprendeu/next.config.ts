import type { NextConfig } from "next";

/** Cabeceras de seguridad para todas las respuestas. */
const SECURITY_HEADERS = [
  // La web no se incrusta en marcos de otros sitios (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const nextConfig: NextConfig = {
  // Servidor autocontenido para la imagen Docker (ver Dockerfile).
  output: "standalone",
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  experimental: {
    // Los documentos administrativos admiten 100 MiB más el margen del formulario multipart.
    proxyClientMaxBodySize: "101mb",
    serverActions: { bodySizeLimit: "101mb" },
  },
};

export default nextConfig;
