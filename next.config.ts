import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Share images read static Archivo TTFs from disk; make sure the trace carries them.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./lib/og-fonts/*.ttf"],
    "/receipts/*/opengraph-image": ["./lib/og-fonts/*.ttf"],
  },
}

export default nextConfig
