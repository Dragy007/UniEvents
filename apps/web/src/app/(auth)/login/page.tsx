"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { authService } from "@/services/auth"
import { Calendar, Mail, Lock, ArrowRight, Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import toast from "react-hot-toast"

const loginSchema = z.object({
  email: z.string().email("Please enter a valid university email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
})

type LoginFormFields = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormFields>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormFields) => {
    setLoading(true)
    try {
      const res = await authService.login(data.email, data.password)
      toast.success(`Welcome back, ${res.user.name}!`)
      
      // Redirect based on role
      if (res.user.role === "SUPER_ADMIN" || res.user.role === "ADMIN") {
        router.push("/admin")
      } else if (res.user.role === "ORGANIZER" || res.user.role === "FACULTY") {
        router.push("/organizer")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      toast.error(error.message || "Invalid credentials. Try Password123!")
    } finally {
      setLoading(false)
    }
  }

  // Value autofill helpers for rapid local evaluation
  const handleAutofill = (email: string) => {
    setValue("email", email)
    setValue("password", "Password123!")
    toast.success(`Filled ${email.split("@")[0]}'s credentials!`)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background glowing gradients */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-2 focus:outline-none">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-xl shadow-violet-500/20">
              <Calendar className="h-6 w-6 text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold font-heading text-gradient tracking-tight">
            UniEvents
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Enter your credentials to access your account
          </p>
        </div>

        {/* Login Form glass card */}
        <div className="glass-card rounded-3xl p-8 bg-card border border-border/80 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                University Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="name@unievents.edu"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive font-semibold pl-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs font-bold text-primary hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
                <input
                  {...register("password")}
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-secondary/50 text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive font-semibold pl-1">{errors.password.message}</p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Log In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Social / Sign Up Switch */}
          <p className="text-xs text-center text-muted-foreground mt-6">
            Don't have an account?{" "}
            <Link href="/register" className="font-bold text-primary hover:underline">
              Create one now
            </Link>
          </p>

          <hr className="border-border my-6" />

          {/* Seed Autofill Section */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-center uppercase tracking-wider text-muted-foreground">
              Demo Sandbox Autofills (Password: Password123!)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleAutofill("akhil@unievents.edu")}
                className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-border hover:bg-secondary text-muted-foreground hover:text-foreground text-center truncate"
              >
                Student
              </button>
              <button
                onClick={() => handleAutofill("organizer@unievents.edu")}
                className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-border hover:bg-secondary text-muted-foreground hover:text-foreground text-center truncate"
              >
                Organizer
              </button>
              <button
                onClick={() => handleAutofill("admin@unievents.edu")}
                className="py-1.5 px-2 text-[10px] font-bold rounded-lg border border-border hover:bg-secondary text-muted-foreground hover:text-foreground text-center truncate"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
