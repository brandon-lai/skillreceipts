import type { Metadata, Viewport } from "next"
import { Archivo, Martian_Mono } from "next/font/google"

import "./globals.css"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { InkFilter } from "@/components/stamp"
import { Toaster } from "@/components/ui/sonner"
import { HEX } from "@/lib/design"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" })
const martian = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-martian", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: do agent skills do what they claim?`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // Every result on the site is simulated until Season 1 runs, so nothing should be indexed yet.
  robots: { index: false, follow: false },
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { themeColor: HEX.counter, colorScheme: "light" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${martian.variable}`}>
      <body className="flex flex-col">
        <InkFilter />
        <a
          href="#main"
          className="fixed top-2 left-2 z-50 -translate-y-[200%] rounded-md bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Toaster position="bottom-center" />
      </body>
    </html>
  )
}
