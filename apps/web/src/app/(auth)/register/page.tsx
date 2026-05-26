"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { authService } from "@/services/auth"
import { Calendar, Mail, Lock, User, IdCard, ArrowRight, Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import toast from "react-hot-toast"

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Please enter a valid university email address"),
  universityId: z.string().min(3, "University ID must be at least 3 characters long"),
  role: z.enum(["STUDENT", "ORGANIZER", "FACULTY", "EXTERNAL"]),
  password: z.string().min(8, "Password must be at least 8 characters long"),
})

type RegisterFormFields = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormFields>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "STUDENT",
    },
  })

  const onSubmit = async (data: RegisterFormFields) => {
    setLoading(true)
    try {
      await authService.register({
        email: data.email,
        passwordHash: data.password,
        name: data.name,
        role: data.role,
        universityId: data.universityId,
      })
      toast.success("Account created successfully!")
      
      // Redirect based on role
      if (data.role === "ORGANIZER" || data.role === "FACULTY") {
        router.push("/organizer")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create account. Please check inputs.")
    } finally {
      setLoading(false)
    }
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
        className="w-full max-w-lg"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <Link href="/" className="flex items-center gap-2 mb-2 focus:outline-none">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-xl">
              <Calendar className="h-5 w-5 text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold font-heading text-gradient tracking-tight">
            Join UniEvents
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create an account to explore events and workshops
          </p>
        </div>

        {/* Register Form glass card */}
        <div className="glass-card rounded-3xl p-8 bg-card border border-border/80 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                  <input
                    {...register("name")}
                    type="text"
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                  />
                </div>
                {errors.name && (
                  <p className="text-[10px] text-destructive font-semibold pl-1">{errors.name.message}</p>
                )}
              </div>

              {/* University ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  University ID
                </label>
                <div className="relative">
                  <IdCard className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                  <input
                    {...register("universityId")}
                    type="text"
                    placeholder="STU12345"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                  />
                </div>
                {errors.universityId && (
                  <p className="text-[10px] text-destructive font-semibold pl-1">{errors.universityId.message}</p>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                University Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="name@unievents.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              {errors.email && (
                <p className="text-[10px] text-destructive font-semibold pl-1">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Campus Role
                </label>
                <select
                  {...register("role")}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                >
                  <option value="STUDENT">Student</option>
                  <option value="ORGANIZER">Student Organizer</option>
                  <option value="FACULTY">Faculty Coordinator</option>
                  <option value="EXTERNAL">External Guest</option>
                </select>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                  <input
                    {...register("password")}
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-foreground text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                  />
                </div>
                {errors.password && (
                  <p className="text-[10px] text-destructive font-semibold pl-1">{errors.password.message}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3 font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-violet-500/20 transition-all disabled:opacity-50 mt-4"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Register Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Login redirection */}
          <p className="text-xs text-center text-muted-foreground mt-5">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
