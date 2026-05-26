"use client"

import React, { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore, UserRole } from "@/store/auth-store"
import { ShieldAlert, Loader2 } from "lucide-react"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  // While checking auth status
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground font-medium">Checking authorization status...</p>
      </div>
    )
  }

  // If user doesn't have the required role
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 bg-background transition-colors text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive mb-6 shadow-lg shadow-destructive/5">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold font-heading text-foreground tracking-tight mb-2">
          Access Denied
        </h1>
        <p className="text-sm text-muted-foreground max-w-sm mb-6">
          Your account role (<span className="font-semibold text-foreground">{user.role}</span>) does not have the required permissions to view this dashboard.
        </p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2.5 font-semibold text-sm text-white bg-primary hover:bg-primary/95 rounded-xl shadow-lg shadow-primary/20 transition-all focus:outline-none"
        >
          Return to Home
        </button>
      </div>
    )
  }

  return <>{children}</>
}
