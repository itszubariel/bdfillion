import type { NextConfig } from "next";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'self' https://bdtools.xyz https://*.bdtools.xyz; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const config: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers }],
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ["192.168.*.*"],
  turbopack: { root: import.meta.dirname },
};

export default config;
