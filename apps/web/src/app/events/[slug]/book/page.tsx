"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { eventsService } from "@/services/events"
import { Event, TicketTier } from "@/types"
import { Armchair, ChevronRight, Loader2, ArrowLeft, Ticket, Heart } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { motion } from "framer-motion"

// Form validation schema
const bookingFormSchema = z.object({
  tshirtSize: z.enum(["S", "M", "L", "XL", "XXL"]),
  dietaryPreference: z.enum(["VEG", "NON_VEG", "VEGAN"]),
  additionalNotes: z.string().optional(),
})

type BookingFormFields = z.infer<typeof bookingFormSchema>

export default function TicketBookingPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const { isAuthenticated } = useAuthStore()

  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])

  // Seeded occupied seats for visual realism
  const [occupiedSeats] = useState<string[]>(["A3", "A4", "B1", "B8", "C5", "C6"])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingFormFields>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      tshirtSize: "M",
      dietaryPreference: "VEG",
    },
  })

  // Enforce authentication
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error("Please log in to book tickets!")
      router.push("/login")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await eventsService.getBySlug(slug)
        setEvent(data)
        if (data.ticketTiers && data.ticketTiers.length > 0) {
          setSelectedTier(data.ticketTiers[0]) // Select first tier by default
        }
      } catch (error) {
        console.error("Failed to load booking details", error)
        toast.error("Failed to load booking details")
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [slug])

  // Click handler to toggle seat selection
  const handleSeatClick = (seatCode: string) => {
    if (occupiedSeats.includes(seatCode)) return // Occupied seat bypass

    if (selectedSeats.includes(seatCode)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatCode))
    } else {
      // Limit to 4 tickets per transaction
      if (selectedSeats.length >= 4) {
        toast.error("You can select up to 4 seats per booking.")
        return
      }
      setSelectedSeats([...selectedSeats, seatCode])
    }
  }

  // Calculate pricing values
  const getSubtotal = () => {
    if (!selectedTier) return 0
    const count = selectedSeats.length > 0 ? selectedSeats.length : 1
    return Number(selectedTier.price) * count
  }

  const getTax = () => getSubtotal() * 0.18 // 18% GST Tax
  const getTotal = () => getSubtotal() + getTax()

  const handleProceedToCheckout = (formData: BookingFormFields) => {
    if (event?.isPaid && selectedSeats.length === 0) {
      toast.error("Please select at least one seat before proceeding!")
      return
    }

    // Save details to SessionStorage for Checkout completion
    const bookingSummary = {
      eventId: event?.id,
      eventTitle: event?.title,
      eventSlug: event?.slug,
      tierId: selectedTier?.id,
      tierName: selectedTier?.name,
      seats: selectedSeats,
      price: selectedTier?.price,
      subtotal: getSubtotal(),
      tax: getTax(),
      total: getTotal(),
      questionnaire: formData,
    }
    sessionStorage.setItem("active_booking", JSON.stringify(bookingSummary))
    
    // Redirect to checkout
    router.push(`/events/${slug}/checkout`)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-xs text-muted-foreground">Initializing seating layout...</p>
      </div>
    )
  }

  if (!event) return null

  // Generating a 2D seating structure grid
  const seatingRows = ["A", "B", "C", "D"]
  const seatsPerRow = 8

  return (
    <>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <button
              onClick={() => router.push(`/events/${event.slug}`)}
              className="p-2 border border-border rounded-xl hover:bg-secondary transition-colors"
            >
              <ArrowLeft className="h-4.5 w-4.5 text-muted-foreground" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold font-heading text-foreground tracking-tight">
                Seating & Options
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">{event.title}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(handleProceedToCheckout)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Seating grid, questionnaire, tiers */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* TICKET TIER SELECTION */}
              {event.ticketTiers && event.ticketTiers.length > 0 && (
                <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                    <Ticket className="h-4.5 w-4.5 text-primary" />
                    Select Ticket Category
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {event.ticketTiers.map((tier) => (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTier(tier)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between h-32 ${
                          selectedTier?.id === tier.id
                            ? "bg-primary/5 border-primary shadow-lg shadow-primary/5"
                            : "bg-secondary/50 border-border hover:bg-secondary"
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold text-foreground">{tier.name}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {tier.benefits && Array.isArray(tier.benefits) ? tier.benefits.slice(0, 2).join(" • ") : "Entry Pass"}
                          </div>
                        </div>
                        <div className="text-lg font-extrabold text-primary self-end">
                          {formatCurrency(Number(tier.price))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SEAT SELECTION INTERACTIVE STAGE */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-sm flex flex-col items-center">
                <h3 className="font-bold text-sm text-foreground self-start mb-8 flex items-center gap-2">
                  <Armchair className="h-4.5 w-4.5 text-primary" />
                  Select Seats (Max 4)
                </h3>

                {/* Stage Screen Display */}
                <div className="w-full max-w-[400px] h-3 bg-gradient-to-b from-primary/30 to-transparent rounded-full shadow-lg shadow-primary/10 text-center mb-16 relative">
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Auditorium Stage Screen
                  </span>
                </div>

                {/* 2D Seats Grid Layout */}
                <div className="flex flex-col gap-4 mb-10 w-full max-w-[480px]">
                  {seatingRows.map((row) => (
                    <div key={row} className="flex items-center justify-between gap-2">
                      <span className="w-5 text-center text-xs font-bold text-muted-foreground">{row}</span>
                      <div className="flex-grow flex justify-between gap-1 sm:gap-2">
                        {Array.from({ length: seatsPerRow }).map((_, index) => {
                          const seatCode = `${row}${index + 1}`
                          const isOccupied = occupiedSeats.includes(seatCode)
                          const isSelected = selectedSeats.includes(seatCode)
                          
                          return (
                            <button
                              type="button"
                              key={seatCode}
                              onClick={() => handleSeatClick(seatCode)}
                              className={`h-7 w-7 sm:h-8 sm:w-8 rounded-lg flex items-center justify-center transition-all ${
                                isOccupied
                                  ? "bg-zinc-800 border border-zinc-700 text-zinc-600 line-through cursor-not-allowed"
                                  : isSelected
                                  ? "bg-primary border border-primary text-white shadow-md shadow-primary/30"
                                  : "bg-secondary hover:bg-muted-foreground/10 border border-border text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              <Armchair className="h-4 w-4" />
                            </button>
                          )
                        })}
                      </div>
                      <span className="w-5 text-center text-xs font-bold text-muted-foreground">{row}</span>
                    </div>
                  ))}
                </div>

                {/* Seating Map Legend Indicators */}
                <div className="flex items-center justify-center gap-6 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 bg-secondary border border-border rounded" />
                    Available
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 bg-primary rounded" />
                    Selected
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 bg-zinc-800 border border-zinc-700 rounded flex items-center justify-center text-zinc-600 line-through">
                      <Armchair className="h-3 w-3" />
                    </div>
                    Occupied
                  </div>
                </div>
              </div>

              {/* REGISTRATION QUESTIONNAIRE */}
              <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-sm space-y-5">
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Heart className="h-4.5 w-4.5 text-primary" />
                  Additional Preferences
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* T-Shirt Size */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">T-Shirt Size (Free Swag)</label>
                    <select
                      {...register("tshirtSize")}
                      className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="S">S - Small</option>
                      <option value="M">M - Medium</option>
                      <option value="L">L - Large</option>
                      <option value="XL">XL - Extra Large</option>
                      <option value="XXL">XXL - Double Extra Large</option>
                    </select>
                  </div>

                  {/* Dietary Preferences */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">Dietary preference</label>
                    <select
                      {...register("dietaryPreference")}
                      className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="VEG">Vegetarian</option>
                      <option value="NON_VEG">Non-Vegetarian</option>
                      <option value="VEGAN">Vegan</option>
                    </select>
                  </div>
                </div>

                {/* Additional notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">Special Requests / Allergies</label>
                  <textarea
                    {...register("additionalNotes")}
                    placeholder="List any medical allergies, special requirements..."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:ring-1 focus:ring-primary/50"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Order pricing details summary card */}
            <div className="lg:col-span-4">
              <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-lg space-y-6">
                <h3 className="font-bold text-sm text-foreground">Pricing Details</h3>
                
                {/* Tickets list */}
                <div className="space-y-3.5">
                  <div className="flex justify-between items-start text-xs text-muted-foreground">
                    <div>
                      <div className="font-bold text-foreground">
                        {selectedTier?.name || "General ticket"}
                      </div>
                      <div className="mt-0.5">
                        {selectedSeats.length > 0 ? `Seats: ${selectedSeats.join(", ")}` : "1 General Entry Pass"}
                      </div>
                    </div>
                    <span className="font-bold text-foreground">
                      {selectedTier ? formatCurrency(Number(selectedTier.price)) : "Free"}
                      {selectedSeats.length > 0 && ` × ${selectedSeats.length}`}
                    </span>
                  </div>

                  <hr className="border-border" />

                  {/* Calculations */}
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-foreground">{formatCurrency(getSubtotal())}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST Tax (18%)</span>
                      <span className="font-semibold text-foreground">{formatCurrency(getTax())}</span>
                    </div>
                  </div>

                  <hr className="border-border" />

                  {/* Total */}
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-foreground">Total Due</span>
                    <span className="text-lg font-extrabold text-primary">{formatCurrency(getTotal())}</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 w-full py-3.5 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all focus:outline-none"
                >
                  Proceed to Checkout
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  )
}
