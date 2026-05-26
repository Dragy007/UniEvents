"use client"

import React, { useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { useAuthStore } from "@/store/auth-store"
import { User, Bell, Lock, ShieldCheck, Mail, Phone, Award, Sparkles, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"
import { motion } from "framer-motion"

// Profile form schema
const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  phone: z.string().optional(),
  bio: z.string().optional(),
  department: z.string().optional(),
})

type ProfileFormFields = z.infer<typeof profileSchema>

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [activeSubTab, setActiveSubTab] = useState<"profile" | "notifications" | "security">("profile")

  // Notification states
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    inApp: true,
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormFields>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
    },
  })

  const onSubmitProfile = async (data: ProfileFormFields) => {
    setLoading(true)
    setTimeout(() => {
      updateUser(data)
      toast.success("Profile settings updated successfully!")
      setLoading(false)
    }, 1200)
  }

  const handleToggleNotification = (channel: keyof typeof notifications) => {
    setNotifications({ ...notifications, [channel]: !notifications[channel] })
    toast.success("Notification preferences updated!")
  }

  return (
    <ProtectedRoute>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h1 className="text-2xl font-extrabold font-heading text-foreground tracking-tight mb-8">
            Account Settings
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDEBAR NAVIGATION */}
            <aside className="md:col-span-3 flex flex-row md:flex-col gap-2 border-b md:border-b-0 border-border pb-4 md:pb-0 overflow-x-auto text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {[
                { id: "profile", name: "Edit Profile", icon: User },
                { id: "notifications", name: "Notifications", icon: Bell },
                { id: "security", name: "Security & Pass", icon: Lock },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSubTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all text-left whitespace-nowrap focus:outline-none ${
                      activeSubTab === tab.id
                        ? "bg-primary/5 text-primary border border-primary/10"
                        : "hover:bg-secondary border border-transparent"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {tab.name}
                  </button>
                )
              })}
            </aside>

            {/* RIGHT SIDEBAR CONTENT PANEL */}
            <section className="md:col-span-9">
              {/* PROFILE TAB */}
              {activeSubTab === "profile" && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md">
                  <h3 className="font-heading font-bold text-base text-foreground mb-6">Profile Information</h3>
                  
                  <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-4">
                    {/* Name field */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Full Name</label>
                      <input
                        {...register("name")}
                        type="text"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                      />
                      {errors.name && (
                        <p className="text-[10px] text-destructive font-semibold pl-1">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Email address (readonly) */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Email Address (Read-Only)</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <input
                            disabled
                            type="text"
                            value={user?.email || ""}
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-muted/30 text-muted-foreground text-xs outline-none cursor-not-allowed"
                          />
                        </div>
                      </div>

                      {/* Phone number */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Phone number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                          <input
                            {...register("phone")}
                            type="text"
                            placeholder="+91 99283 18273"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bio */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Bio details</label>
                      <textarea
                        {...register("bio")}
                        placeholder="CS Coordinator | Tech enthusiast..."
                        rows={4}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none focus:border-primary/50 transition-all"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                    >
                      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                      Save Updates
                    </button>
                  </form>
                </div>
              )}

              {/* NOTIFICATIONS TAB */}
              {activeSubTab === "notifications" && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md space-y-6">
                  <div>
                    <h3 className="font-heading font-bold text-base text-foreground">Notification Channels</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Toggle notification channels where you want to receive alerts.</p>
                  </div>

                  <div className="divide-y divide-border">
                    {/* Email Toggles */}
                    <div className="flex items-center justify-between py-4">
                      <div>
                        <div className="text-xs font-bold text-foreground">Email Notifications</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Get tickets, confirmations, and billing receipts.</div>
                      </div>
                      <button
                        onClick={() => handleToggleNotification("email")}
                        className={`h-6 w-11 rounded-full p-1 transition-all ${
                          notifications.email ? "bg-primary flex justify-end" : "bg-secondary flex justify-start border border-border"
                        }`}
                      >
                        <div className="h-4 w-4 rounded-full bg-white shadow-sm" />
                      </button>
                    </div>

                    {/* SMS Toggles */}
                    <div className="flex items-center justify-between py-4">
                      <div>
                        <div className="text-xs font-bold text-foreground">SMS Alerts</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Urgent event warnings and check-in reminders.</div>
                      </div>
                      <button
                        onClick={() => handleToggleNotification("sms")}
                        className={`h-6 w-11 rounded-full p-1 transition-all ${
                          notifications.sms ? "bg-primary flex justify-end" : "bg-secondary flex justify-start border border-border"
                        }`}
                      >
                        <div className="h-4 w-4 rounded-full bg-white shadow-sm" />
                      </button>
                    </div>

                    {/* Push Toggles */}
                    <div className="flex items-center justify-between py-4">
                      <div>
                        <div className="text-xs font-bold text-foreground">Push Notifications</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Instant alerts in your browser when events open.</div>
                      </div>
                      <button
                        onClick={() => handleToggleNotification("push")}
                        className={`h-6 w-11 rounded-full p-1 transition-all ${
                          notifications.push ? "bg-primary flex justify-end" : "bg-secondary flex justify-start border border-border"
                        }`}
                      >
                        <div className="h-4 w-4 rounded-full bg-white shadow-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SECURITY & PASS */}
              {activeSubTab === "security" && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md space-y-6">
                  <div>
                    <h3 className="font-heading font-bold text-base text-foreground">Password Update</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Ensure your password is strong and updated.</p>
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); toast.success("Password updated successfully!") }} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">Current Password</label>
                      <input
                        required
                        type="password"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-foreground uppercase tracking-wider">New Password</label>
                      <input
                        required
                        type="password"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-xs outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 font-bold text-xs text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                    >
                      <ShieldCheck className="h-4.5 w-4.5" />
                      Update Password
                    </button>
                  </form>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
