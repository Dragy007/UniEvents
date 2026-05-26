"use client"

import React, { useEffect, useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { registrationsService } from "@/services/registrations"
import { Registration } from "@/types"
import { Calendar, Ticket, Award, MessageSquare, QrCode, Download, Star, Loader2, Sparkles } from "lucide-react"
import { formatDate, formatTime } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

export default function StudentDashboardPage() {
  const { user } = useAuthStore()
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)
  
  // Tab control state
  const [activeTab, setActiveTab] = useState<"tickets" | "feedback" | "certificates">("tickets")
  
  // Dialog state
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null)
  
  // Feedback submission state
  const [reviewingEventId, setReviewingEventId] = useState<string | null>(null)
  const [feedbackRating, setFeedbackRating] = useState<number>(5)
  const [feedbackText, setFeedbackText] = useState<string>("")
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false)

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const data = await registrationsService.getMyRegistrations()
        setRegistrations(data)
      } catch (error) {
        console.error("Failed to load registrations", error)
        toast.error("Failed to load dashboard tickets")
      } finally {
        setLoading(false)
      }
    }
    fetchRegistrations()
  }, [])

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewingEventId) return
    
    setFeedbackSubmitting(true)
    try {
      await registrationsService.submitFeedback(reviewingEventId, feedbackRating, feedbackText)
      toast.success("Thank you for your valuable feedback review!")
      setReviewingEventId(null)
      setFeedbackText("")
      setFeedbackRating(5)
    } catch (error) {
      toast.error("Failed to submit feedback")
    } finally {
      setFeedbackSubmitting(false)
    }
  }

  return (
    <ProtectedRoute allowedRoles={["STUDENT", "ORGANIZER", "FACULTY", "SUPER_ADMIN", "ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Welcome User Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-gradient-to-r from-violet-600/5 to-indigo-600/5 border border-primary/10 rounded-[32px] p-6 sm:p-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground tracking-tight">
                  Welcome back, {user?.name}!
                </h1>
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              </div>
              <p className="text-xs text-muted-foreground">
                Manage your event tickets, certificates, and reviews from your campus dashboard.
              </p>
            </div>
            
            <div className="px-4 py-2 bg-card rounded-2xl border border-border text-xs font-bold text-muted-foreground">
              Role: <span className="text-primary font-extrabold">{user?.role}</span>
            </div>
          </div>

          {/* Navigation Tab Toggles */}
          <div className="flex border-b border-border gap-6 mb-8 text-sm font-semibold">
            {[
              { id: "tickets", name: "My Tickets", icon: Ticket },
              { id: "feedback", name: "Feedback & Reviews", icon: MessageSquare },
              { id: "certificates", name: "Certificates", icon: Award },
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
                    <motion.div
                      layoutId="active-dashboard-tab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* TAB CONTENTS */}
          {loading ? (
            <div className="flex min-h-[40vh] items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div>
              {/* TICKETS TAB */}
              {activeTab === "tickets" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {registrations.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center p-12 text-center bg-card border border-border rounded-3xl">
                      <Ticket className="h-10 w-10 text-muted-foreground mb-4" />
                      <h3 className="text-sm font-bold text-foreground">No Tickets Purchased Yet</h3>
                      <p className="text-xs text-muted-foreground mt-1 mb-6">Explore the event directory to book tickets.</p>
                    </div>
                  ) : (
                    registrations.map((reg) => (
                      <div key={reg.id} className="glass-card rounded-3xl bg-card border border-border/80 p-6 flex flex-col justify-between h-72">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-3">
                            <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-primary/10 border border-primary/20 text-primary">
                              {reg.status}
                            </span>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              {reg.ticketTier?.name || "Entry Pass"}
                            </span>
                          </div>
                          <h3 className="text-base font-bold font-heading text-foreground leading-snug line-clamp-2 hover:text-primary transition-colors">
                            {reg.event?.title || "Event details"}
                          </h3>
                        </div>

                        <div>
                          <hr className="border-border my-4" />
                          <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5" />
                              <span>{reg.event?.startDate ? formatDate(reg.event.startDate) : "Upcoming"}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedTicket(reg)}
                              className="flex items-center justify-center gap-1.5 w-full py-2.5 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md focus:outline-none"
                            >
                              <QrCode className="h-4 w-4" />
                              Display QR Pass
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* FEEDBACK TAB */}
              {activeTab === "feedback" && (
                <div className="space-y-6">
                  {registrations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center bg-card border border-border rounded-3xl">
                      <MessageSquare className="h-10 w-10 text-muted-foreground mb-4" />
                      <h3 className="text-sm font-bold text-foreground">No Attended Events</h3>
                      <p className="text-xs text-muted-foreground mt-1">Submit feedback reviews after attending booked events.</p>
                    </div>
                  ) : (
                    <div className="glass-card rounded-3xl bg-card border border-border/80 p-6 sm:p-8 space-y-6">
                      <h3 className="font-bold text-sm text-foreground">Write a Review</h3>
                      <p className="text-xs text-muted-foreground">Select an event below that you registered for and share your feedback rating.</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {registrations.map((reg) => (
                          <div
                            key={reg.id}
                            onClick={() => setReviewingEventId(reg.eventId)}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                              reviewingEventId === reg.eventId
                                ? "bg-primary/5 border-primary"
                                : "bg-secondary/50 border-border hover:bg-secondary"
                            }`}
                          >
                            <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Registered Event</span>
                            <h4 className="text-xs font-bold text-foreground line-clamp-1">{reg.event?.title}</h4>
                          </div>
                        ))}
                      </div>

                      <AnimatePresence>
                        {reviewingEventId && (
                          <motion.form
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={handleSubmitFeedback}
                            className="space-y-4 pt-4 border-t border-border"
                          >
                            {/* Star Selector */}
                            <div className="space-y-2">
                              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Event Rating</label>
                              <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    onClick={() => setFeedbackRating(star)}
                                    className="focus:outline-none"
                                  >
                                    <Star className={`h-6 w-6 transition-all ${
                                      star <= feedbackRating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
                                    }`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Text Input */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Review & Suggestions</label>
                              <textarea
                                required
                                value={feedbackText}
                                onChange={(e) => setFeedbackText(e.target.value)}
                                placeholder="What did you like or dislike? Help us improve next time..."
                                rows={4}
                                className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:ring-1 focus:ring-primary/50"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={feedbackSubmitting}
                              className="px-6 py-2.5 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                            >
                              {feedbackSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                              Submit Review
                            </button>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              )}

              {/* CERTIFICATES TAB */}
              {activeTab === "certificates" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Seeded dynamic achievements */}
                  <div className="glass-card rounded-3xl bg-card border border-border/80 p-6 flex flex-col justify-between h-52">
                    <div>
                      <div className="flex h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-xl items-center justify-center mb-4">
                        <Award className="h-5 w-5" />
                      </div>
                      <h3 className="text-sm font-bold text-foreground">TechFest 2026 - Certificate of Participation</h3>
                      <p className="text-[10px] text-muted-foreground mt-1">Verification Code: UE-CERT-TF26-982</p>
                    </div>
                    <button
                      onClick={() => toast.success("Downloading Certificate PDF badge...")}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all focus:outline-none"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DISPLAY QR TICKET DIALOG MODAL PANEL */}
          <AnimatePresence>
            {selectedTicket && (
              <>
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setSelectedTicket(null)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-card border border-border p-6 rounded-3xl shadow-2xl z-50 text-center space-y-6"
                >
                  <div>
                    <h3 className="font-bold text-base text-foreground font-heading">Digital Gate Pass</h3>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Show this barcode at the venue entrance</p>
                  </div>

                  <div className="mx-auto h-48 w-48 bg-white border border-zinc-200 rounded-2xl p-4 flex items-center justify-center shadow-inner">
                    <QrCode className="h-full w-full text-black" />
                  </div>

                  <div className="space-y-1 bg-secondary/50 rounded-xl py-3 px-4 text-xs">
                    <div className="font-bold text-foreground truncate max-w-[280px]">
                      {selectedTicket.event?.title}
                    </div>
                    <div className="text-muted-foreground text-[10px]">
                      {selectedTicket.ticketTier?.name || "Attendee ticket"} Pass
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedTicket(null)}
                    className="w-full py-2.5 font-bold text-xs bg-secondary text-foreground hover:bg-muted-foreground/10 rounded-xl"
                  >
                    Close Pass
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
