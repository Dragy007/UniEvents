"use client"

import React, { useEffect, useState, useTransition } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { eventsService } from "@/services/events"
import { Event, EventCategory } from "@/types"
import { Search, Calendar, MapPin, SlidersHorizontal, Loader2, ArrowRight } from "lucide-react"
import { formatDate, formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"

function EventsListContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  // State hooks
  const [events, setEvents] = useState<Event[]>([])
  const [categories, setCategories] = useState<EventCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "")
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all")
  const [selectedDept, setSelectedDept] = useState(searchParams.get("dept") || "all")
  const [selectedPrice, setSelectedPrice] = useState(searchParams.get("price") || "all")

  // Load Categories & Initial Events
  useEffect(() => {
    const bootstrapData = async () => {
      try {
        const [catsData, evtsData] = await Promise.all([
          eventsService.getCategories(),
          eventsService.getAll(),
        ])
        setCategories(catsData)
        setEvents(evtsData)
      } catch (error) {
        console.error("Error loading events listing", error)
      } finally {
        setLoading(false)
      }
    }
    bootstrapData()
  }, [])

  // Apply filters triggers
  const handleApplyFilters = () => {
    setLoading(true)
    const newParams = new URLSearchParams()
    if (searchQuery) newParams.set("search", searchQuery)
    if (selectedCategory !== "all") newParams.set("category", selectedCategory)
    if (selectedDept !== "all") newParams.set("dept", selectedDept)
    if (selectedPrice !== "all") newParams.set("price", selectedPrice)

    startTransition(async () => {
      try {
        const data = await eventsService.getAll({
          search: searchQuery || undefined,
          category: selectedCategory !== "all" ? selectedCategory : undefined,
        })

        // Perform additional client-side filters for finer parameters
        let results = [...data]
        if (selectedDept !== "all") {
          results = results.filter(e => e.departmentId === selectedDept || e.department?.code === selectedDept)
        }
        if (selectedPrice === "free") {
          results = results.filter(e => !e.isPaid)
        } else if (selectedPrice === "paid") {
          results = results.filter(e => e.isPaid)
        }

        setEvents(results)
        router.push(`/events?${newParams.toString()}`)
      } catch (error) {
        console.error("Failed to refilter", error)
      } finally {
        setLoading(false)
      }
    })
  }

  // Clear filters
  const handleClearFilters = () => {
    setSearchQuery("")
    setSelectedCategory("all")
    setSelectedDept("all")
    setSelectedPrice("all")
    router.push("/events")
    
    setLoading(true)
    eventsService.getAll().then((data) => {
      setEvents(data)
      setLoading(false)
    })
  }

  return (
    <>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Page Title & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-extrabold font-heading text-foreground tracking-tight">
                All Campus Events
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Explore hackathons, sports tournaments, and professional seminars.
              </p>
            </div>
            
            {/* Direct Search Bar input */}
            <div className="flex items-center gap-2 max-w-md w-full">
              <div className="relative flex-grow">
                <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search events by title, description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyFilters()}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all shadow-sm"
                />
              </div>
              <button
                onClick={handleApplyFilters}
                className="px-5 py-3 font-bold text-sm text-white bg-primary hover:bg-primary/95 rounded-xl shadow-md transition-all"
              >
                Search
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Sidebar Filters (Desktop) */}
            <aside className="hidden lg:block lg:col-span-3 glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-md space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <SlidersHorizontal className="h-4.5 w-4.5" />
                  Filter Selection
                </h3>
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* Category Filter */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:ring-1 focus:ring-primary/50"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Department Filter */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Department</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                >
                  <option value="all">All Departments</option>
                  <option value="CSE">Computer Science</option>
                  <option value="ECE">Electronics</option>
                  <option value="MBA">Business School</option>
                  <option value="ME">Mechanical Engineering</option>
                  <option value="DS">Data Science & AI</option>
                </select>
              </div>

              {/* Ticket Price Filter */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Entry Price</label>
                <div className="flex flex-col gap-2">
                  {["all", "free", "paid"].map((p) => (
                    <label key={p} className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                      <input
                        type="radio"
                        name="price"
                        value={p}
                        checked={selectedPrice === p}
                        onChange={() => setSelectedPrice(p)}
                        className="rounded-full border-border text-primary focus:ring-primary/50"
                      />
                      <span className="capitalize">{p}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={handleApplyFilters}
                className="w-full py-3 font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl shadow-lg transition-all"
              >
                Apply Active Filters
              </button>
            </aside>

            {/* Mobile Filter Trigger Button */}
            <div className="lg:hidden flex justify-end mb-4">
              <button
                onClick={() => setShowMobileFilters(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold border border-border bg-card rounded-xl text-muted-foreground"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Refine Selection
              </button>
            </div>

            {/* RIGHT COLUMN: Event Grids */}
            <section className="lg:col-span-9">
              {loading ? (
                <div className="flex min-h-[40vh] items-center justify-center">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
              ) : events.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-card rounded-3xl border border-border">
                  <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground mb-4">
                    <Calendar className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">No Events Found</h3>
                  <p className="text-xs text-muted-foreground max-w-xs mt-1.5 mb-6">
                    We couldn't find any events matching your selected criteria. Try adjusting filters or search parameters.
                  </p>
                  <button
                    onClick={handleClearFilters}
                    className="px-5 py-2 font-bold text-xs text-white bg-primary rounded-xl"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map((event) => (
                    <motion.div
                      layout
                      key={event.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="glass-card rounded-3xl bg-card border border-border/80 flex flex-col overflow-hidden h-full"
                    >
                      {/* Cover Banner */}
                      <div className="h-44 w-full bg-zinc-800 relative">
                        {event.coverImageUrl ? (
                          <img src={event.coverImageUrl} alt={event.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs">No Cover Image</div>
                        )}
                        <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white border border-white/10">
                          {event.isPaid && event.basePrice ? formatCurrency(event.basePrice) : "Free"}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="p-5 flex flex-col flex-grow">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary mb-3.5">
                          <span className="px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                            {event.category?.name || "General"}
                          </span>
                          {event.department && (
                            <span className="px-2 py-0.5 rounded bg-secondary border border-border text-muted-foreground">
                              {event.department.code}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold font-heading text-foreground line-clamp-1 leading-snug mb-2 hover:text-primary transition-colors">
                          <Link href={`/events/${event.slug}`}>{event.title}</Link>
                        </h3>

                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-grow">
                          {event.description}
                        </p>

                        <hr className="border-border my-4" />

                        {/* Event Details info */}
                        <div className="space-y-1.5 text-[11px] text-muted-foreground mb-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{formatDate(event.startDate)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="truncate">{event.location || "Campus Venue"}</span>
                          </div>
                        </div>

                        {/* Button Action */}
                        <Link
                          href={`/events/${event.slug}`}
                          className="w-full text-center py-2.5 font-bold text-xs rounded-xl bg-secondary hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/20 transition-all"
                        >
                          View Event details
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Mobile Drawer Filters Modal Panel */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden" onClick={() => setShowMobileFilters(false)} />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-80 max-w-full bg-card border-l border-border p-6 shadow-2xl z-50 overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Refine Options
                </h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>

              {/* Filters content same as sidebar */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>{cat.icon} {cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Department</label>
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs"
                  >
                    <option value="all">All Departments</option>
                    <option value="CSE">Computer Science</option>
                    <option value="ECE">Electronics</option>
                    <option value="MBA">Business School</option>
                    <option value="ME">Mechanical Engineering</option>
                    <option value="DS">Data Science & AI</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price</label>
                  <div className="flex flex-col gap-2">
                    {["all", "free", "paid"].map((p) => (
                      <label key={p} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <input
                          type="radio"
                          name="price-mobile"
                          value={p}
                          checked={selectedPrice === p}
                          onChange={() => setSelectedPrice(p)}
                          className="text-primary focus:ring-primary/50"
                        />
                        <span className="capitalize">{p}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    handleApplyFilters()
                    setShowMobileFilters(false)
                  }}
                  className="w-full py-3 font-bold text-xs text-white bg-primary rounded-xl mt-6 shadow-md"
                >
                  Apply Filters
                </button>
                
                <button
                  onClick={() => {
                    handleClearFilters()
                    setShowMobileFilters(false)
                  }}
                  className="w-full py-3 font-bold text-xs text-muted-foreground bg-secondary hover:text-foreground rounded-xl"
                >
                  Clear All Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Footer />
    </>
  )
}

export default function EventsListingPage() {
  return (
    <React.Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <EventsListContent />
    </React.Suspense>
  )
}
