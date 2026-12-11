import type { NextConfig } from "next"

// The browser only talks to this Next.js app. Calls to /api/* are forwarded to the
// Spring Boot backend, so the session cookie works on one origin (docs/adr/0002).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080"

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }]
  },
}

export default nextConfig
