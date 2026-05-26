import React from "react"
import Link from "next/link"
import { Calendar, Github, Twitter, Linkedin } from "lucide-react"

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-card py-12 transition-all">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
                <Calendar className="h-4 w-4 text-white" />
              </div>
              <span className="font-heading text-lg font-bold bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">
                UniEvents
              </span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-[240px]">
              Discover, organize, and experience the best academic, cultural, and technical events at your university.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Discover</h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/events" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  All Events
                </Link>
              </li>
              <li>
                <Link href="/events?category=technical" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  Technical events
                </Link>
              </li>
              <li>
                <Link href="/events?category=cultural" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  Cultural events
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Resources</h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/venues" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  Campus Venues
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  FAQs & Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-xs text-muted-foreground hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-foreground">Connect with us</h3>
            <div className="flex items-center gap-3">
              <a href="#" className="p-2.5 rounded-xl border border-border bg-secondary hover:bg-muted-foreground/10 hover:text-primary text-muted-foreground transition-all">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" className="p-2.5 rounded-xl border border-border bg-secondary hover:bg-muted-foreground/10 hover:text-primary text-muted-foreground transition-all">
                <Github className="h-4 w-4" />
              </a>
              <a href="#" className="p-2.5 rounded-xl border border-border bg-secondary hover:bg-muted-foreground/10 hover:text-primary text-muted-foreground transition-all">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <hr className="border-border my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-muted-foreground">
            &copy; {new Date().getFullYear()} UniEvents Inc. All rights reserved.
          </p>
          <p className="text-[10px] text-muted-foreground">
            Crafted for university excellence.
          </p>
        </div>
      </div>
    </footer>
  )
}
