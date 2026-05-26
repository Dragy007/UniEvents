import type { Metadata } from "next"
import { Inter, Outfit } from "next/font/google"
import "@/styles/globals.css"
import { Providers } from "./providers"

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800"],
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "UniEvents | Premium University Event Management System",
  description: "Discover, register, and experience campus life. Join hackathons, workshops, and concerts at your university.",
  keywords: ["university events", "event management", "campus life", "hackathons", "workshops", "concerts"],
  authors: [{ name: "UniEvents Team" }],
  openGraph: {
    title: "UniEvents | Campus Event Hub",
    description: "Experience the vibrant campus life. Register and book tickets for all technical, cultural, and sports events.",
    type: "website",
    locale: "en_US",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground selection:bg-primary/20 transition-colors duration-300 min-h-screen flex flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
