import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "ORGANIZER" | "FACULTY" | "STUDENT" | "EXTERNAL"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  universityId?: string | null
  departmentId?: string | null
  avatarUrl?: string | null
  bio?: string | null
  phone?: string | null
  emailVerified?: boolean
  preferences?: Record<string, any>
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (user: User, token: string) => void
  logout: () => void
  updateUser: (user: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updatedFields) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedFields } : null,
        })),
    }),
    {
      name: "unievents-auth",
      storage: createJSONStorage(() => {
        // Safe server-side window boundary guard
        if (typeof window !== "undefined") {
          return window.localStorage
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      }),
    }
  )
)
