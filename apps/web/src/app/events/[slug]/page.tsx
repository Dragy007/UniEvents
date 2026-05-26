"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { eventsService } from "@/services/events"
import { Event } from "@/types"
import { Calendar, MapPin, Users, Ticket, Award, Clock, ArrowLeft, Landmark, MessageSquare } from "lucide-react"
import { formatDate, formatTime, formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { motion } from "framer-motion"

export default function EventDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await eventsService.getBySlug(slug)
        setEvent(data)
      } catch (err: any) {
        console.error("Error loading event", err)
        setError("Event not found. It may have been archived or removed.")
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <Clock className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-xs text-muted-foreground">Loading event details...</p>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
          <Award className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Event Not Found</h2>
        <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-6">{error}</p>
        <button
          onClick={() => router.push("/events")}
          className="flex items-center gap-2 px-5 py-2.5 font-bold text-xs text-white bg-primary rounded-xl"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </button>
      </div>
    )
  }

  return (
    <>
      <Navbar />

      <main className="flex-grow bg-background pb-20">
        {/* Cover Banner Header with gradient overlay */}
        <section className="relative h-64 sm:h-96 w-full bg-zinc-950 overflow-hidden">
          {event.coverImageUrl ? (
            <img src={event.coverImageUrl} alt={event.title} className="h-full w-full object-cover opacity-60" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-zinc-800 to-zinc-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          
          <div className="absolute bottom-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => router.push("/events")}
              className="inline-flex items-center gap-2 text-xs font-bold text-white bg-black/40 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10 hover:bg-black/60 transition-all mb-4 focus:outline-none"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Directory
            </button>

            {/* Categorization & Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-primary/20 backdrop-blur-sm border border-primary/30 text-[10px] font-bold text-white uppercase tracking-widest">
                {event.category?.name || "Featured Event"}
              </span>
              {event.department && (
                <span className="px-2.5 py-0.5 rounded-lg bg-secondary backdrop-blur-sm border border-border text-[10px] font-bold text-white uppercase tracking-widest">
                  {event.department.code} Department
                </span>
              )}
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-white tracking-tight leading-tight max-w-4xl">
              {event.title}
            </h1>
          </div>
        </section>

        {/* Detailed Grid Layout */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Event Details & Schedule */}
            <div className="lg:col-span-8 space-y-8">
              {/* Description card */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-sm space-y-4">
                <h2 className="text-xl font-bold font-heading text-foreground">About the Event</h2>
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {event.description || "No description provided."}
                </p>
              </div>

              {/* Event Schedule Timeline */}
              {event.schedules && event.schedules.length > 0 && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-sm space-y-6">
                  <h2 className="text-xl font-bold font-heading text-foreground">Event Schedule</h2>
                  <div className="relative border-l border-border pl-6 ml-3 space-y-6">
                    {event.schedules.map((item) => (
                      <div key={item.id} className="relative">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-primary border-4 border-background" />
                        <div className="text-[10px] font-bold text-primary flex items-center gap-1.5 mb-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime(item.startTime)} - {formatTime(item.endTime)}
                        </div>
                        <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                        )}
                        {item.speakerName && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary text-[10px] font-semibold text-muted-foreground border border-border mt-2">
                            Speaker: {item.speakerName}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Chat prompt */}
              <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-violet-600/5 to-indigo-600/5 border border-primary/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Join Live Event Chat Room</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Communicate in real-time with other participants and hosts.</p>
                  </div>
                </div>
                <Link
                  href="/chat"
                  className="px-5 py-2.5 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all"
                >
                  Enter Chat
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN: Booking Sidebar Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Main Ticket Booking Card */}
              <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-lg space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Price starts from</span>
                  <div className="text-3xl font-extrabold text-foreground tracking-tight">
                    {event.isPaid && event.basePrice ? formatCurrency(event.basePrice) : "Free Admission"}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <Calendar className="h-4.5 w-4.5 text-primary" />
                    <div>
                      <div className="font-bold text-foreground">Date & Time</div>
                      <div>{formatDate(event.startDate)}</div>
                      <div>{formatTime(event.startDate)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <MapPin className="h-4.5 w-4.5 text-primary" />
                    <div>
                      <div className="font-bold text-foreground">Venue Location</div>
                      <div className="truncate max-w-[200px]">{event.location || "Main Auditorium"}</div>
                    </div>
                  </div>

                  {event.capacity && (
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Users className="h-4.5 w-4.5 text-primary" />
                      <div>
                        <div className="font-bold text-foreground">Total Capacity</div>
                        <div>{event.capacity} seats max</div>
                      </div>
                    </div>
                  )}
                </div>

                <hr className="border-border" />

                {/* Booking Trigger Link */}
                <Link
                  href={`/events/${event.slug}/book`}
                  className="flex items-center justify-center gap-2 w-full py-3.5 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all text-center"
                >
                  <Ticket className="h-4.5 w-4.5" />
                  Book Tickets Now
                </Link>
              </div>

              {/* Campus Venue specifications */}
              <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Landmark className="h-4.5 w-4.5 text-primary" />
                  Venue Information
                </h3>
                <div className="space-y-3 text-xs text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Building:</span>
                    <span className="font-bold text-foreground">Central CSE Block</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Amenities:</span>
                    <span className="font-bold text-foreground">AC, Audio System, Projector</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
