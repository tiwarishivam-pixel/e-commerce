import type { Metadata } from "next"
import { Inter, Noto_Sans_Devanagari } from "next/font/google"
import "./globals.css"
import { Providers } from "@/src/ui/providers"
import { StoreHeader } from "@/src/modules/catalog/ui/store-header"
import { StoreFooter } from "@/src/modules/catalog/ui/store-footer"
import { CommandPalette } from "@/src/ui/command-palette"
import { GuidedTour } from "@/src/ui/guided-tour"
import { PwaRegister } from "@/src/ui/pwa-register"
import { strings } from "@/src/ui/strings"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const noto = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-noto" })

export const metadata: Metadata = {
  title: "Nivaan — India's marketplace",
  description: "Shop electronics, fashion, home and more on Nivaan.",
  manifest: "/manifest.webmanifest",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className={`${inter.variable} ${noto.variable} min-h-screen antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('nivaan-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only">
            {strings.skipToContent}
          </a>
          <StoreHeader />
          <main id="main">{children}</main>
          <StoreFooter />
          <CommandPalette />
          <GuidedTour />
          <PwaRegister />
        </Providers>
      </body>
    </html>
  )
}
