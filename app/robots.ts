import type { MetadataRoute } from "next"

// Every result is simulated until Season 1 runs, so nothing is indexed yet.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } }
}
