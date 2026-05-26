"use client"

import React, { useEffect, useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { eventsService } from "@/services/events"
import { Event, Venue } from "@/types"
import { LayoutDashboard, Plus, Landmark, HardDrive, BarChart3, Loader2, Users, Receipt, CalendarRange } from "lucide-react"
import { formatDate, formatCurrency } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { motion } from "framer-motion"

// Event draft validator
const eventSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long"),
  description: z.string().min(10, "Description must be at least 10 characters long"),
  location: z.string().min(3, "Location details are required"),
  basePrice: z.coerce.number().min(0, "Price cannot be negative"),
  capacity: z.coerce.number().min(5, "Capacity must be at least 5 people"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
})

type EventFormFields = z.infer<typeof eventSchema>

// Resource booking validator
const bookingSchema = z.object({
  venueId: z.string().min(1, "Please select a venue"),
  startTime: z.string().min(1, "Select booking start date"),
  endTime: z.string().min(1, "Select booking end date"),
  notes: z.string().optional(),
})

type BookingFormFields = z.infer<typeof bookingSchema>

export default function OrganizerDashboardPage() {
  const { user } = useAuthStore()
  const [events, setEvents] = useState<Event[]>([])
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"list" | "create" | "booking">("list")

  const { register: regEvent, handleSubmit: handleEventSubmit, reset: resetEventForm } = useForm<EventFormFields>({
    resolver: zodResolver(eventSchema),
  })

  const { register: regBooking, handleSubmit: handleBookingSubmit, reset: resetBookingForm } = useForm<BookingFormFields>({
    resolver: zodResolver(bookingSchema),
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [evts, vnues] = await Promise.all([
          eventsService.getAll(),
          eventsService.getVenues()
        ])
        setEvents(evts.filter(e => e.organizerId === user?.id || e.organizerId === "usr-org")) // Match mock
        setVenues(vnues)
      } catch (error) {
        console.error("Failed to load organizer dashboard data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  // Handles event draft submission
  const onSubmitDraft = async (data: EventFormFields) => {
    try {
      const draftSlug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      const newEvent = await eventsService.create({
        ...data,
        slug: draftSlug,
        organizerId: user?.id || "usr-org",
        isPaid: data.basePrice > 0,
      })
      toast.success("Event created successfully!")
      setEvents([newEvent, ...events])
      resetEventForm()
      setActiveTab("list")
    } catch (error) {
      toast.error("Failed to compile event draft")
    }
  }

  // Handles Resource / Venue Booking submission
  const onSubmitResourceBooking = async (data: BookingFormFields) => {
    setTimeout(() => {
      const selectedVenue = venues.find(v => v.id === data.venueId)
      toast.success(`Resource reservation sent for ${selectedVenue?.name || "Venue"}! Pending faculty head review.`)
      resetBookingForm()
      setActiveTab("list")
    }, 1500)
  }

  return (
    <ProtectedRoute allowedRoles={["ORGANIZER", "FACULTY", "SUPER_ADMIN", "ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-gradient-to-r from-violet-600/5 to-indigo-600/5 border border-primary/10 rounded-[32px] p-6 sm:p-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground tracking-tight">
                Organizer Desk
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Draft new university events, request hall reservations, and review attendees.
              </p>
            </div>
            
            <div className="px-4 py-2 bg-card rounded-2xl border border-border text-xs font-bold text-muted-foreground">
              Coordinator: <span className="text-primary font-extrabold">{user?.name}</span>
            </div>
          </div>

          {/* Core Analytics Grid Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 flex items-center gap-4 shadow-sm">
              <div className="h-12 w-12 bg-primary/10 rounded-2xl border border-primary/20 text-primary flex items-center justify-center">
                <LayoutDashboard className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Organized Events</div>
                <div className="text-2xl font-black text-foreground mt-0.5">{events.length}</div>
              </div>
            </div>
            
            <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 flex items-center gap-4 shadow-sm">
              <div className="h-12 w-12 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-500 flex items-center justify-center">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Seats Booked</div>
                <div className="text-2xl font-black text-foreground mt-0.5">487</div>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 flex items-center gap-4 shadow-sm">
              <div className="h-12 w-12 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500 flex items-center justify-center">
                <Receipt className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Event Earnings</div>
                <div className="text-2xl font-black text-foreground mt-0.5">{formatCurrency(48900)}</div>
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex border-b border-border gap-6 mb-8 text-sm font-semibold">
            {[
              { id: "list", name: "Organized Events", icon: CalendarRange },
              { id: "create", name: "Draft Event", icon: Plus },
              { id: "booking", name: "Resource Bookings", icon: Landmark },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 pb-4 transition-all focus:outline-none relative ${
                    activeTab === tab.id
                      ? "text-primary font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {tab.name}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              )
            })}
          </div>

          {/* TAB CONTENT SECTIONS */}
          {loading ? (
            <div className="flex min-h-[30vh] items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div>
              {/* TAB 1: LISTING */}
              {activeTab === "list" && (
                <div className="glass-card rounded-3xl bg-card border border-border/80 shadow-md overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-secondary/40 text-muted-foreground font-bold uppercase border-b border-border">
                          <th className="px-6 py-4">Event details</th>
                          <th className="px-6 py-4">Event Date</th>
                          <th className="px-6 py-4">Seating Price</th>
                          <th className="px-6 py-4">Total Capacity</th>
                          <th className="px-6 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border text-foreground">
                        {events.map((e) => (
                          <tr key={e.id} className="hover:bg-secondary/20 transition-colors">
                            <td className="px-6 py-4 font-bold text-foreground max-w-[280px] truncate">{e.title}</td>
                            <td className="px-6 py-4 text-muted-foreground">{formatDate(e.startDate)}</td>
                            <td className="px-6 py-4 text-muted-foreground">{e.isPaid && e.basePrice ? formatCurrency(e.basePrice) : "Free"}</td>
                            <td className="px-6 py-4 text-muted-foreground">{e.capacity || "N/A"} seats</td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-md">
                                {e.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: CREATE EVENT DRAFT */}
              {activeTab === "create" && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md">
                  <form onSubmit={handleEventSubmit(onSubmitDraft)} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Event Title */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Event Title</label>
                        <input
                          {...regEvent("title")}
                          type="text"
                          placeholder="CS Hackathon 2026"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>

                      {/* Location Details */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Event Venue / Location</label>
                        <input
                          {...regEvent("location")}
                          type="text"
                          placeholder="Computer Lab 1 & 2"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">Event Description</label>
                      <textarea
                        {...regEvent("description")}
                        placeholder="Detail the theme, rules, prizes, and instructions of the event..."
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Price */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Entry Ticket Price (INR)</label>
                        <input
                          {...regEvent("basePrice")}
                          type="number"
                          placeholder="0"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>

                      {/* Seat Capacity */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Max Seating Capacity</label>
                        <input
                          {...regEvent("capacity")}
                          type="number"
                          placeholder="100"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Start Date */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Start Date & Time</label>
                        <input
                          {...regEvent("startDate")}
                          type="datetime-local"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>

                      {/* End Date */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">End Date & Time</label>
                        <input
                          {...regEvent("endDate")}
                          type="datetime-local"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3.5 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl shadow-lg shadow-primary/10 transition-all"
                    >
                      Publish Event Draft
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: RESOURCE BOOKINGS */}
              {activeTab === "booking" && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md space-y-6">
                  <div>
                    <h3 className="font-heading font-bold text-lg text-foreground">Request Hall Reservations</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Submit slot reservations for campus auditoriums and seminar spaces.</p>
                  </div>

                  <form onSubmit={handleBookingSubmit(onSubmitResourceBooking)} className="space-y-5">
                    {/* Venue select */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">Select Venue Space</label>
                      <select
                        {...regBooking("venueId")}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                      >
                        <option value="">Choose space...</option>
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>{v.name} (Building: {v.building || "Campus"})</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Start Time */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Reservation Start</label>
                        <input
                          {...regBooking("startTime")}
                          type="datetime-local"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                        />
                      </div>

                      {/* End Time */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">Reservation End</label>
                        <input
                          {...regBooking("endTime")}
                          type="datetime-local"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                        />
                      </div>
                    </div>

                    {/* notes */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">Notes & Equipment Demands</label>
                      <textarea
                        {...regBooking("notes")}
                        placeholder="Detail any speaker systems, double mics, secondary projectors needed..."
                        rows={3}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3.5 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md"
                    >
                      Submit Reservation Request
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
