"use client"

import React, { useEffect, useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { notificationsService } from "@/services/notifications"
import { Notification } from "@/types"
import { Bell, BellOff, Check, Trash2, Calendar, Layout, Award, ArrowRight, Loader2, RefreshCw } from "lucide-react"
import { formatDate } from "@/lib/utils"
import Link from "next/link"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

export default function NotificationsCenterPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "unread">("all")

  const fetchNotifications = async () => {
    try {
      const data = await notificationsService.getNotifications()
      setNotifications([...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } catch (error) {
      console.error("Failed to load notifications", error)
      toast.error("Failed to fetch notification feed")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationsService.markAsRead(id)
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
      )
      toast.success("Notification marked as read")
    } catch (error) {
      toast.error("Failed to update status")
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead()
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      )
      toast.success("All notifications marked as read")
    } catch (error) {
      toast.error("Failed to update all statuses")
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await notificationsService.deleteNotification(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
      toast.success("Notification deleted")
    } catch (error) {
      toast.error("Failed to delete notification")
    }
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.isRead
    return true
  })

  const getIcon = (title: string) => {
    const text = title.toLowerCase()
    if (text.includes("ticket") || text.includes("booking")) return TicketIcon
    if (text.includes("venue") || text.includes("auditorium")) return VenueIcon
    if (text.includes("material") || text.includes("slide")) return SlidesIcon
    if (text.includes("organizer") || text.includes("register")) return MemberIcon
    return DefaultIcon
  }

  const TicketIcon = <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"><Calendar className="h-5 w-5" /></div>
  const VenueIcon = <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"><Layout className="h-5 w-5" /></div>
  const SlidesIcon = <div className="h-10 w-10 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"><Award className="h-5 w-5" /></div>
  const MemberIcon = <div className="h-10 w-10 bg-pink-500/10 border border-pink-500/20 text-pink-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"><Bell className="h-5 w-5" /></div>
  const DefaultIcon = <div className="h-10 w-10 bg-violet-500/10 border border-violet-500/20 text-violet-500 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"><Bell className="h-5 w-5" /></div>

  return (
    <ProtectedRoute allowedRoles={["STUDENT", "ORGANIZER", "FACULTY", "SUPER_ADMIN", "ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-gradient-to-r from-violet-600/5 via-indigo-600/5 to-purple-600/5 border border-primary/10 rounded-[32px] p-6 sm:p-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground tracking-tight flex items-center gap-3">
                  Notifications Center <Bell className="h-6 w-6 text-primary animate-bounce" />
                </h1>
              </div>
              <p className="text-xs text-muted-foreground">
                Stay updated with ticket approvals, event updates, venue reservations, and system alerts.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={fetchNotifications}
                className="p-2.5 rounded-xl border border-border text-muted-foreground hover:text-foreground bg-card hover:bg-secondary transition-all"
                title="Refresh Feed"
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </button>
              {notifications.some(n => !n.isRead) && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-primary/20 text-xs font-bold text-primary hover:text-white bg-primary/5 hover:bg-primary transition-all focus:outline-none"
                >
                  <Check className="h-4 w-4" />
                  Mark All Read
                </button>
              )}
            </div>
          </div>

          {/* Filtering Tabs */}
          <div className="flex justify-between items-center border-b border-border pb-4 mb-6">
            <div className="flex gap-4 text-sm font-semibold">
              {[
                { id: "all", name: "All Notifications" },
                { id: "unread", name: `Unread (${notifications.filter(n => !n.isRead).length})` },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setFilter(t.id as any)}
                  className={`pb-2 transition-all focus:outline-none relative ${
                    filter === t.id ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.name}
                  {filter === t.id && (
                    <motion.div
                      layoutId="active-notif-filter"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Feed Container */}
          {loading ? (
            <div className="flex min-h-[30vh] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {filteredNotifications.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center p-16 text-center bg-card border border-border rounded-3xl"
                  >
                    <BellOff className="h-12 w-12 text-muted-foreground/40 mb-4 animate-pulse" />
                    <h3 className="text-sm font-bold text-foreground">All Caught Up!</h3>
                    <p className="text-xs text-muted-foreground mt-1">No new alerts or messages are available at this time.</p>
                  </motion.div>
                ) : (
                  filteredNotifications.map(notification => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className={`glass-card p-5 rounded-2xl bg-card border transition-all flex items-start gap-4 ${
                        notification.isRead
                          ? "border-border/50 opacity-80"
                          : "border-primary/20 bg-primary/[0.01] shadow-sm shadow-primary/5 hover:border-primary/40"
                      }`}
                    >
                      {/* Icon */}
                      {getIcon(notification.title)}

                      {/* Content */}
                      <div className="flex-grow space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className={`text-sm font-bold leading-tight ${
                            notification.isRead ? "text-foreground/90 font-semibold" : "text-foreground font-extrabold"
                          }`}>
                            {notification.title}
                          </h3>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {notification.body}
                        </p>

                        <div className="flex items-center gap-4 pt-2">
                          {notification.actionUrl && (
                            <Link
                              href={notification.actionUrl}
                              onClick={() => {
                                if (!notification.isRead) handleMarkAsRead(notification.id)
                              }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline"
                            >
                              Go to updates <ArrowRight className="h-3 w-3" />
                            </Link>
                          )}
                          {!notification.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="text-[10px] text-muted-foreground hover:text-foreground font-semibold flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" />
                              Mark Read
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="p-1.5 rounded-lg text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-colors focus:outline-none"
                        title="Delete Alert"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
