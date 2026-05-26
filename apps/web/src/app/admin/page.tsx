"use client"

import React, { useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { Users, Landmark, Activity, CreditCard, Check, X, ShieldAlert, Loader2, Sparkles } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import { MOCK_USERS, MOCK_VENUES } from "@/services/mock-db"
import toast from "react-hot-toast"
import { motion } from "framer-motion"
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"

// Sample visual charts seed data
const REVENUE_DATA = [
  { day: "Mon", revenue: 12000 },
  { day: "Tue", revenue: 15400 },
  { day: "Wed", revenue: 8900 },
  { day: "Thu", revenue: 21000 },
  { day: "Fri", revenue: 34500 },
  { day: "Sat", revenue: 42000 },
  { day: "Sun", revenue: 29000 },
]

export default function AdminDashboardPage() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState<"users" | "venues" | "logs">("users")
  
  // State management lists
  const [usersList, setUsersList] = useState(MOCK_USERS)
  
  const [reservations, setReservations] = useState([
    { id: "res-1", venue: "Main Auditorium", requester: "Archi Rautela", role: "ORGANIZER", slots: "10:00 AM - 04:00 PM", status: "PENDING" },
    { id: "res-2", venue: "Seminar Hall A", requester: "Dr. Rajesh Kumar", role: "FACULTY", slots: "02:00 PM - 05:00 PM", status: "APPROVED" },
  ])

  const [auditLogs] = useState([
    { id: "log-1", action: "USER_LOGIN", user: "akhil@unievents.edu", ip: "192.168.1.42", timestamp: new Date(Date.now() - 5 * 60000).toISOString() },
    { id: "log-2", action: "TICKET_ISSUED", user: "sneha@unievents.edu", ip: "192.168.1.18", timestamp: new Date(Date.now() - 15 * 60000).toISOString() },
    { id: "log-3", action: "VENUE_RESERVED", user: "organizer@unievents.edu", ip: "192.168.1.2", timestamp: new Date(Date.now() - 40 * 60000).toISOString() },
  ])

  // Approve Reservation action
  const handleApproveVenue = (id: string) => {
    setReservations(reservations.map(r => r.id === id ? { ...r, status: "APPROVED" } : r))
    toast.success("Venue reservation approved!")
  }

  // Reject Reservation action
  const handleRejectVenue = (id: string) => {
    setReservations(reservations.map(r => r.id === id ? { ...r, status: "REJECTED" } : r))
    toast.error("Venue reservation rejected.")
  }

  // User role toggle action
  const handleToggleRole = (id: string, currentRole: string) => {
    const nextRole = currentRole === "STUDENT" ? "ORGANIZER" : "STUDENT"
    setUsersList(usersList.map(u => u.id === id ? { ...u, role: nextRole as any } : u))
    toast.success(`Role updated successfully!`)
  }

  return (
    <ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-gradient-to-r from-violet-600/5 to-indigo-600/5 border border-primary/10 rounded-[32px] p-6 sm:p-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-foreground tracking-tight">
                  System Admin control Desk
                </h1>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Regulate user registrations, oversee venue reservations, and monitor real-time transaction graphs.
              </p>
            </div>
            
            <div className="px-4 py-2 bg-card rounded-2xl border border-border text-xs font-bold text-muted-foreground">
              Master Admin: <span className="text-primary font-extrabold">{user?.name}</span>
            </div>
          </div>

          {/* Stats Analytics Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { label: "Active User accounts", val: usersList.length, icon: Users, col: "text-primary bg-primary/10" },
              { label: "Pending Approvals", val: reservations.filter(r => r.status === "PENDING").length, icon: Landmark, col: "text-amber-500 bg-amber-500/10" },
              { label: "Global Revenue", val: formatCurrency(163200), icon: CreditCard, col: "text-emerald-500 bg-emerald-500/10" },
              { label: "Server Status", val: "99.98% Uptime", icon: Activity, col: "text-blue-500 bg-blue-500/10" },
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <div key={i} className="glass-card rounded-3xl p-6 bg-card border border-border/80 flex items-center gap-4 shadow-sm">
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${stat.col}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</div>
                    <div className="text-xl font-black text-foreground mt-0.5">{stat.val}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* DYNAMIC RECHARTS VISUAL SECTION */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 bg-card border border-border/80 shadow-md mb-10 space-y-6">
            <div>
              <h3 className="font-heading font-bold text-lg text-foreground">Global Ticket Sales Activity</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Daily ticket transactions mapped over the current week.</p>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155/10" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "0.75rem",
                      fontSize: "10px",
                      color: "#f8fafc",
                    }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex border-b border-border gap-6 mb-8 text-sm font-semibold">
            {[
              { id: "users", name: "User Directory", icon: Users },
              { id: "venues", name: "Venue Approvals", icon: Landmark },
              { id: "logs", name: "System Audit Logs", icon: Activity },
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

          {/* SUB-TAB PANELS */}
          <div>
            {/* USER MANAGEMENT */}
            {activeTab === "users" && (
              <div className="glass-card rounded-3xl bg-card border border-border/80 shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-secondary/40 text-muted-foreground font-bold uppercase border-b border-border">
                        <th className="px-6 py-4">Full Name</th>
                        <th className="px-6 py-4">University Email</th>
                        <th className="px-6 py-4">University ID</th>
                        <th className="px-6 py-4">System Role</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-foreground">
                      {usersList.map((u) => (
                        <tr key={u.id} className="hover:bg-secondary/20 transition-colors">
                          <td className="px-6 py-4 font-bold text-foreground">{u.name}</td>
                          <td className="px-6 py-4 text-muted-foreground">{u.email}</td>
                          <td className="px-6 py-4 text-muted-foreground">{u.universityId || "N/A"}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase ${
                              u.role === "SUPER_ADMIN" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                              u.role === "ORGANIZER" ? "bg-violet-500/10 text-violet-500 border border-violet-500/20" :
                              "bg-secondary border border-border text-muted-foreground"
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {u.role !== "SUPER_ADMIN" && (
                              <button
                                onClick={() => handleToggleRole(u.id, u.role)}
                                className="px-3 py-1.5 font-bold text-[10px] border border-border hover:border-primary/20 hover:text-primary rounded-lg transition-all focus:outline-none"
                              >
                                Toggle Role
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VENUE APPROVALS */}
            {activeTab === "venues" && (
              <div className="glass-card rounded-3xl bg-card border border-border/80 shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-secondary/40 text-muted-foreground font-bold uppercase border-b border-border">
                        <th className="px-6 py-4">Requested Venue</th>
                        <th className="px-6 py-4">Organizer</th>
                        <th className="px-6 py-4">Timings / Slots</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-foreground">
                      {reservations.map((r) => (
                        <tr key={r.id} className="hover:bg-secondary/20 transition-colors">
                          <td className="px-6 py-4 font-bold text-foreground">{r.venue}</td>
                          <td className="px-6 py-4 text-muted-foreground">
                            <div>{r.requester}</div>
                            <div className="text-[9px] text-muted-foreground">{r.role}</div>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{r.slots}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-md ${
                              r.status === "PENDING" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                              r.status === "APPROVED" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
                              "bg-red-500/10 text-red-500 border border-red-500/20"
                            }`}>
                              {r.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right flex justify-end gap-2 items-center">
                            {r.status === "PENDING" ? (
                              <>
                                <button
                                  onClick={() => handleApproveVenue(r.id)}
                                  className="h-7 w-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-500 flex items-center justify-center focus:outline-none"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleRejectVenue(r.id)}
                                  className="h-7 w-7 rounded-lg bg-destructive/10 hover:bg-destructive/20 border border-destructive/20 text-destructive flex items-center justify-center focus:outline-none"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-muted-foreground">Actions finalized</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* AUDIT LOGS */}
            {activeTab === "logs" && (
              <div className="glass-card rounded-3xl bg-card border border-border/80 shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-secondary/40 text-muted-foreground font-bold uppercase border-b border-border">
                        <th className="px-6 py-4">Action</th>
                        <th className="px-6 py-4">Responsible User</th>
                        <th className="px-6 py-4">IP Address</th>
                        <th className="px-6 py-4 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-foreground">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-secondary/20 transition-colors">
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 text-[9px] font-bold bg-primary/10 border border-primary/20 text-primary rounded">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{log.user}</td>
                          <td className="px-6 py-4 text-muted-foreground">{log.ip}</td>
                          <td className="px-6 py-4 text-muted-foreground text-right">{new Date(log.timestamp).toLocaleTimeString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
