import { apiClient } from "@/lib/api-client"
import { getApiErrorMessage } from "@/lib/api-response"
import { useAuthStore, User } from "@/store/auth-store"
import { MOCK_USERS } from "./mock-db"

export interface AuthResponse {
  user: User
  token: string
}

interface ApiAuthPayload {
  user: User
  accessToken: string
  refreshToken?: string
}

function toAuthResponse(payload: ApiAuthPayload): AuthResponse {
  return {
    user: payload.user,
    token: payload.accessToken,
  }
}

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<ApiAuthPayload>("/auth/login", {
        email,
        password,
      })
      const result = toAuthResponse(response.data)
      useAuthStore.getState().login(result.user, result.token)
      return result
    } catch (error) {
      console.warn("Express API failed, logging in with mock credentials", error)

      const user = MOCK_USERS.find((u) => u.email === email)
      if (!user || password !== "Password123!") {
        throw new Error(
          getApiErrorMessage(error, "Invalid email or password. Use seed password: Password123!")
        )
      }

      const mockToken = `mock-jwt-token-for-${user.role}-${user.id}`
      useAuthStore.getState().login(user, mockToken)
      return { user, token: mockToken }
    }
  },

  register: async (data: {
    email: string
    passwordHash: string
    name: string
    role: string
    universityId?: string
  }): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<ApiAuthPayload>("/auth/signup", {
        email: data.email,
        password: data.passwordHash,
        name: data.name,
        universityId: data.universityId,
        role: data.role,
      })
      const result = toAuthResponse(response.data)
      useAuthStore.getState().login(result.user, result.token)
      return result
    } catch (error) {
      console.warn("Express API failed, registering with mock credentials", error)

      const newUser: User = {
        id: `usr-${Math.random().toString(36).slice(2, 11)}`,
        email: data.email,
        name: data.name,
        role: data.role as User["role"],
        universityId: data.universityId ?? null,
        avatarUrl: null,
        emailVerified: true,
      }

      MOCK_USERS.push(newUser)
      const mockToken = `mock-jwt-token-for-${newUser.role}-${newUser.id}`
      useAuthStore.getState().login(newUser, mockToken)
      return { user: newUser, token: mockToken }
    }
  },

  getProfile: async (): Promise<User> => {
    try {
      const response = await apiClient.get<User>("/auth/me")
      useAuthStore.getState().updateUser(response.data)
      return response.data
    } catch (error) {
      const activeUser = useAuthStore.getState().user
      if (!activeUser) throw new Error("No active user session")
      return activeUser
    }
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post("/auth/logout")
    } catch (error) {
      console.warn("API logout call bypassed, resetting local session", error)
    } finally {
      useAuthStore.getState().logout()
    }
  },
}
