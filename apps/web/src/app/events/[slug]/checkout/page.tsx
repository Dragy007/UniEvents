"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { registrationsService } from "@/services/registrations"
import { ShieldCheck, CreditCard, Loader2, Landmark, CheckCircle, ArrowRight, Download, QrCode } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

// Card validation schema
const cardFormSchema = z.object({
  cardholderName: z.string().min(3, "Cardholder name must be at least 3 characters long"),
  cardNumber: z.string().regex(/^\d{16}$/, "Card number must be exactly 16 digits"),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Expiry must be in MM/YY format"),
  cvv: z.string().regex(/^\d{3}$/, "CVV must be exactly 3 digits"),
})

type CardFormFields = z.infer<typeof cardFormSchema>

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  // State hooks
  const [booking, setBooking] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<"checkout" | "success">("checkout")
  const [createdTicket, setCreatedTicket] = useState<any>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CardFormFields>({
    resolver: zodResolver(cardFormSchema),
  })

  useEffect(() => {
    // Load booking summary from SessionStorage
    const data = sessionStorage.getItem("active_booking")
    if (!data) {
      toast.error("No active booking session found.")
      router.push(`/events/${slug}`)
      return
    }
    setBooking(JSON.parse(data))
  }, [slug, router])

  const onSubmitPayment = async (data: CardFormFields) => {
    setLoading(true)
    
    // Simulate minor authorization latency
    setTimeout(async () => {
      try {
        const ticket = await registrationsService.bookTicket({
          eventId: booking.eventId,
          ticketTierId: booking.tierId,
          answers: booking.questionnaire,
        })
        
        setCreatedTicket(ticket)
        setStep("success")
        toast.success("Payment authorized successfully!")
        sessionStorage.removeItem("active_booking") // Clean state
      } catch (error) {
        toast.error("Failed to complete ticket booking.")
      } finally {
        setLoading(false)
      }
    }, 2500)
  }

  if (!booking) return null

  return (
    <>
      <Navbar />

      <main className="flex-grow bg-background py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <AnimatePresence mode="wait">
            
            {step === "checkout" ? (
              <motion.div
                key="checkout-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
              >
                {/* LEFT: PAYMENT DETAILS CARD */}
                <div className="md:col-span-7 glass-card rounded-3xl p-6 bg-card border border-border/85 shadow-lg space-y-6">
                  <div className="flex items-center gap-2.5 pb-4 border-b border-border">
                    <div className="h-10 w-10 bg-primary/10 border border-primary/20 text-primary flex items-center justify-center rounded-xl">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Secure Payment Gateway</h2>
                      <p className="text-[10px] text-muted-foreground mt-0.5">SSL Encrypted Transaction</p>
                    </div>
                  </div>

                  {/* Payment credit card input form */}
                  <form onSubmit={handleSubmit(onSubmitPayment)} className="space-y-4">
                    {/* Cardholder Name */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Cardholder Name</label>
                      <input
                        {...register("cardholderName")}
                        type="text"
                        placeholder="Johnathan Doe"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                      />
                      {errors.cardholderName && (
                        <p className="text-[10px] text-destructive font-semibold pl-1">{errors.cardholderName.message}</p>
                      )}
                    </div>

                    {/* Card Number */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Card Number</label>
                      <div className="relative">
                        <CreditCard className="absolute right-3.5 top-3 h-4.5 w-4.5 text-muted-foreground" />
                        <input
                          {...register("cardNumber")}
                          type="text"
                          maxLength={16}
                          placeholder="4111222233334444"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                      </div>
                      {errors.cardNumber && (
                        <p className="text-[10px] text-destructive font-semibold pl-1">{errors.cardNumber.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Expiry Date */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Expiry (MM/YY)</label>
                        <input
                          {...register("expiryDate")}
                          type="text"
                          placeholder="12/28"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                        {errors.expiryDate && (
                          <p className="text-[10px] text-destructive font-semibold pl-1">{errors.expiryDate.message}</p>
                        )}
                      </div>

                      {/* CVV */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">CVV Code</label>
                        <input
                          {...register("cvv")}
                          type="password"
                          maxLength={3}
                          placeholder="•••"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                        />
                        {errors.cvv && (
                          <p className="text-[10px] text-destructive font-semibold pl-1">{errors.cvv.message}</p>
                        )}
                      </div>
                    </div>

                    {/* Pay Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center justify-center gap-2 w-full py-3.5 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl shadow-lg shadow-violet-500/20 disabled:opacity-50 mt-6 transition-all"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Authorizing Funds...
                        </>
                      ) : (
                        <>
                          Authorize & Pay {formatCurrency(booking.total)}
                          <ShieldCheck className="h-4.5 w-4.5" />
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* RIGHT: ORDER TRANSACTION SUMMARY */}
                <div className="md:col-span-5 space-y-6">
                  <div className="glass-card rounded-3xl p-6 bg-card border border-border/80 shadow-md space-y-4">
                    <h3 className="font-bold text-sm text-foreground">Order Breakdown</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-bold text-foreground leading-snug">{booking.eventTitle}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {booking.tierName} Entry Pass
                        </div>
                      </div>

                      {booking.seats && booking.seats.length > 0 && (
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Allocated Seats:</span>
                          <span className="font-semibold text-foreground">{booking.seats.join(", ")}</span>
                        </div>
                      )}

                      <hr className="border-border" />

                      <div className="space-y-1.5 text-xs text-muted-foreground">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="font-semibold text-foreground">{formatCurrency(booking.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GST Tax (18%)</span>
                          <span className="font-semibold text-foreground">{formatCurrency(booking.tax)}</span>
                        </div>
                      </div>

                      <hr className="border-border" />

                      <div className="flex justify-between items-center text-sm">
                        <span className="font-bold text-foreground">Charged Amount</span>
                        <span className="text-lg font-extrabold text-primary">{formatCurrency(booking.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* PAYMENT SUCCESS RECEIPT SCREEN */
              <motion.div
                key="success-panel"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center p-8 sm:p-12 text-center glass-card bg-card border border-border max-w-lg mx-auto rounded-[32px] shadow-2xl space-y-6"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shadow-lg shadow-emerald-500/5 animate-bounce">
                  <CheckCircle className="h-9 w-9" />
                </div>
                
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold font-heading text-foreground tracking-tight">Booking Confirmed!</h2>
                  <p className="text-xs text-muted-foreground">Your transaction has been securely processed and tickets are issued.</p>
                </div>

                {/* Printable receipt ticket layout */}
                <div className="w-full border border-dashed border-border bg-secondary/30 rounded-2xl p-6 text-left relative overflow-hidden">
                  {/* Visual cutouts */}
                  <div className="absolute top-1/2 -translate-y-1/2 -left-3 h-6 w-6 rounded-full bg-card border-r border-border" />
                  <div className="absolute top-1/2 -translate-y-1/2 -right-3 h-6 w-6 rounded-full bg-card border-l border-border" />

                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">UniEvents Digital Pass</h4>
                      <h3 className="text-sm font-bold text-foreground mt-2 line-clamp-1">{booking.eventTitle}</h3>
                      <div className="text-[10px] text-muted-foreground mt-1">Ticket Category: {booking.tierName}</div>
                      {booking.seats && booking.seats.length > 0 && (
                        <div className="text-[10px] text-muted-foreground">Assigned Seats: {booking.seats.join(", ")}</div>
                      )}
                    </div>
                    {/* Simulated Ticket QR Code placement */}
                    <div className="h-16 w-16 bg-white border border-zinc-200 rounded-lg p-1.5 flex items-center justify-center shadow-sm">
                      <QrCode className="h-full w-full text-black" />
                    </div>
                  </div>

                  <hr className="border-border border-dashed my-4" />

                  <div className="flex justify-between items-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                    <span>Gate Code: UE-FEST</span>
                    <span>TICKET ID: {createdTicket?.qrCode ? createdTicket.qrCode.substring(0, 14) : "UE-99283-FEST"}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="flex items-center justify-center gap-2 w-full py-3 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md shadow-primary/10"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-2 w-full py-3 font-bold text-xs text-muted-foreground bg-secondary hover:text-foreground rounded-xl transition-all border border-border"
                  >
                    <Download className="h-4 w-4" />
                    Print / Download PDF
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </>
  )
}
