"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { eventsService } from "@/services/events"
import { Event } from "@/types"
import { motion } from "framer-motion"
import { ArrowRight, Calendar, Users, MapPin, Sparkles, Trophy, Laptop } from "lucide-react"
import { formatDate, formatCurrency } from "@/lib/utils"

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        const data = await eventsService.getAll()
        setEvents(data.slice(0, 3)) // Get top 3 featured events
      } catch (error) {
        console.error("Failed to load featured events", error)
      } finally {
        setLoading(false)
      }
    }
    fetchFeaturedEvents()
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  }

  return (
    <>
      <Navbar />

      {/* Main Container */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 bg-background border-b border-white/5">
          {/* Neon background blurs */}
          <div className="absolute top-[10%] left-[5%] h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-[10%] right-[5%] h-[400px] w-[400px] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Hero Left Content */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold uppercase tracking-wider"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Campus Life Redefined
                </motion.div>
                
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading text-foreground leading-[1.1] tracking-tight"
                >
                  Discover, Book, and Experience the{" "}
                  <span className="text-gradient">Best Campus Events</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed"
                >
                  Join hackathons, cultural festivals, sports tournaments, and professional workshops. Connect with peers and unlock certificates of achievement.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="flex flex-wrap items-center gap-4 pt-2"
                >
                  <Link
                    href="/events"
                    className="flex items-center gap-2 px-6 py-3.5 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-2xl shadow-xl shadow-violet-500/20 hover:shadow-violet-500/30 transition-all transform hover:-translate-y-[1px]"
                  >
                    Explore All Events
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Link>
                  <Link
                    href="/register"
                    className="px-6 py-3.5 font-bold text-sm text-muted-foreground hover:text-foreground bg-secondary hover:bg-muted-foreground/5 border border-border rounded-2xl transition-all"
                  >
                    Create Account
                  </Link>
                </motion.div>
              </div>

              {/* Hero Right Decorative Cards */}
              <div className="lg:col-span-5 hidden lg:block relative">
                <motion.div
                  initial={{ opacity: 0, rotate: -5, x: 20 }}
                  animate={{ opacity: 1, rotate: -5, x: 0 }}
                  transition={{ duration: 0.6 }}
                  className="glass-card rounded-[32px] p-6 bg-card border border-border/80 shadow-2xl relative z-10 w-[350px] aspect-[4/5] overflow-hidden"
                >
                  <div className="h-48 w-full rounded-2xl overflow-hidden mb-4 bg-zinc-800">
                    <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800" alt="Concert Event" className="h-full w-full object-cover" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-500 border border-violet-500/20 uppercase tracking-widest">
                    Featured Event
                  </span>
                  <h3 className="text-lg font-bold font-heading text-foreground mt-3 leading-snug">
                    Cultural Night 2026
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    An evening of vibrant music, dramatic stage acts, and classical dance performances.
                  </p>
                </motion.div>

                {/* Second background card overlaying behind */}
                <motion.div
                  initial={{ opacity: 0, rotate: 10, x: -10 }}
                  animate={{ opacity: 0.8, rotate: 10, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="absolute top-10 left-20 glass-card rounded-[32px] p-6 bg-zinc-900/30 border border-white/5 shadow-xl w-[320px] aspect-[4/5] pointer-events-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-card/50 border-y border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">50+</div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Active Events</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">12k+</div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Registrations</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">98%</div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Satisfaction</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">20+</div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Departments</div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-20 bg-background border-b border-white/5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-xs font-bold text-primary uppercase tracking-widest">Event Categories</span>
              <h2 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight">
                Find Your Passion
              </h2>
              <p className="text-sm text-muted-foreground">
                Browse through diverse academic, extra-curricular, and technical scopes.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { name: "Technical", slug: "technical", icon: Laptop, color: "from-blue-500/20 to-cyan-500/20 text-cyan-500 border-cyan-500/30" },
                { name: "Cultural", slug: "cultural", icon: Sparkles, color: "from-pink-500/20 to-rose-500/20 text-rose-500 border-rose-500/30" },
                { name: "Sports", slug: "sports", icon: Trophy, color: "from-amber-500/20 to-orange-500/20 text-amber-500 border-amber-500/30" },
                { name: "Workshops", slug: "workshop", icon: Laptop, color: "from-emerald-500/20 to-teal-500/20 text-emerald-500 border-emerald-500/30" },
                { name: "Seminars", slug: "seminar", icon: Users, color: "from-indigo-500/20 to-purple-500/20 text-indigo-500 border-indigo-500/30" },
                { name: "Hackathons", slug: "hackathon", icon: Sparkles, color: "from-violet-500/20 to-fuchsia-500/20 text-violet-500 border-violet-500/30" },
              ].map((cat) => {
                const Icon = cat.icon
                return (
                  <Link
                    key={cat.slug}
                    href={`/events?category=${cat.slug}`}
                    className={`flex flex-col items-center justify-center p-6 rounded-2xl border bg-gradient-to-br ${cat.color} hover:scale-[1.03] transition-all text-center focus:outline-none`}
                  >
                    <Icon className="h-8 w-8 mb-3" />
                    <span className="text-sm font-bold tracking-tight text-foreground">{cat.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Featured Events Section */}
        <section className="py-20 bg-card/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
              <div className="space-y-2">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Upcoming Events</span>
                <h2 className="text-3xl sm:text-4xl font-bold font-heading tracking-tight">
                  Hand-Picked Experiences
                </h2>
              </div>
              <Link
                href="/events"
                className="group flex items-center gap-1.5 text-sm font-bold text-primary hover:underline focus:outline-none"
              >
                View all upcoming events
                <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 rounded-3xl bg-secondary animate-pulse" />
                ))}
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {events.map((event) => (
                  <motion.div
                    key={event.id}
                    variants={itemVariants}
                    className="glass-card rounded-3xl bg-card border border-border/80 flex flex-col overflow-hidden h-full"
                  >
                    {/* Event Banner */}
                    <div className="h-48 w-full bg-zinc-800 relative">
                      {event.coverImageUrl ? (
                        <img src={event.coverImageUrl} alt={event.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs">No Cover Image</div>
                      )}
                      
                      {/* Price Badge */}
                      <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-xs font-bold text-white border border-white/15">
                        {event.isPaid && event.basePrice ? formatCurrency(event.basePrice) : "Free"}
                      </div>
                    </div>

                    {/* Event Body */}
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-3">
                        <span className="px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                          {event.category?.name || "General"}
                        </span>
                        {event.department && (
                          <span className="px-2 py-0.5 rounded bg-secondary border border-border">
                            {event.department.code}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold font-heading text-foreground leading-snug line-clamp-1 mb-2 hover:text-primary transition-colors">
                        <Link href={`/events/${event.slug}`}>{event.title}</Link>
                      </h3>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-grow">
                        {event.description}
                      </p>

                      <hr className="border-border my-4" />

                      {/* Event Details Grid */}
                      <div className="space-y-2 text-xs text-muted-foreground mb-5">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(event.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="truncate">{event.location || "Campus Venue"}</span>
                        </div>
                      </div>

                      {/* View Details Action */}
                      <Link
                        href={`/events/${event.slug}`}
                        className="w-full text-center py-2.5 font-bold text-xs rounded-xl bg-secondary hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/20 transition-all focus:outline-none"
                      >
                        View Event details
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
