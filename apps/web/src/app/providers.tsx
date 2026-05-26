"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/query-client"
import { Toaster } from "react-hot-toast"

type Theme = "dark" | "light"

type ThemeContextType = {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within a ThemeProvider")
  return context
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark") // Dark theme by default

  useEffect(() => {
    // Check localStorage or browser preferences
    const savedTheme = localStorage.getItem("unievents-theme") as Theme | null
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light")
    setTheme(initialTheme)
    
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(initialTheme)
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark"
    setTheme(nextTheme)
    
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(nextTheme)
    localStorage.setItem("unievents-theme", nextTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: theme === "dark" ? "#1e293b" : "#ffffff",
              color: theme === "dark" ? "#f8fafc" : "#0f172a",
              border: theme === "dark" ? "1px solid #334155" : "1px solid #e2e8f0",
              backdropFilter: "blur(8px)",
              fontSize: "0.875rem",
              borderRadius: "0.75rem",
            },
          }}
        />
      </QueryClientProvider>
    </ThemeContext.Provider>
  )
}
