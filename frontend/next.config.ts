import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.MB_BOUNDED_BUILD === "1" && { experimental: { cpus: 1 } }),
  env: {
    NEXT_PUBLIC_MB_APP:
      process.env.NEXT_PUBLIC_MB_APP ?? "https://localhost:3000",
    NEXT_PUBLIC_MB_STAFF:
      process.env.NEXT_PUBLIC_MB_STAFF ?? "https://127.0.0.1:3443",
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default config;
