import { apiClient } from "@/lib/api-client"
import { Registration } from "@/types"
import { MOCK_REGISTRATIONS, MOCK_EVENTS } from "./mock-db"
import { useAuthStore } from "@/store/auth-store"

export const registrationsService = {
  bookTicket: async (data: {
    eventId: string
    ticketTierId?: string
    answers?: Record<string, unknown>
  }): Promise<Registration> => {
    try {
      const response = await apiClient.post<Registration>(
        `/registrations/events/${data.eventId}/register`,
        { customResponses: data.answers }
      )
      return response.data
    } catch (error) {
      console.warn("Express API failed, running mock registration booking", error)

      const event = MOCK_EVENTS.find((e) => e.id === data.eventId)
      if (!event) throw new Error("Event not found")

      const tier = event.ticketTiers?.find((t) => t.id === data.ticketTierId)
      const userId = useAuthStore.getState().user?.id || "usr-std1"

      const newReg: Registration = {
        id: `reg-${Math.random().toString(36).slice(2, 11)}`,
        eventId: data.eventId,
        userId,
        status: "APPROVED",
        ticketTierId: data.ticketTierId,
        qrCode: `UE-${event.slug}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        event,
        ticketTier: tier || null,
      }

      MOCK_REGISTRATIONS.push(newReg)
      return newReg
    }
  },

  getMyRegistrations: async (): Promise<Registration[]> => {
    try {
      const response = await apiClient.get<Registration[]>("/registrations/my")
      return response.data
    } catch (error) {
      console.warn("Express API failed, returning mock registrations list", error)
      const userId = useAuthStore.getState().user?.id
      if (userId) {
        return MOCK_REGISTRATIONS.filter((r) => r.userId === userId)
      }
      return MOCK_REGISTRATIONS
    }
  },

  checkIn: async (qrCode: string): Promise<Registration> => {
    try {
      const response = await apiClient.post<Registration>("/registrations/checkin/qr", {
        qrCode,
      })
      return response.data
    } catch (error) {
      console.warn("Express API failed, performing mock ticket scan check-in", error)

      const registration = MOCK_REGISTRATIONS.find((r) => r.qrCode === qrCode)
      if (!registration) {
        throw new Error("Invalid ticket QR Code. Registration not found.")
      }

      if (registration.status === "CHECKED_IN") {
        throw new Error("Ticket has already been scanned and checked in.")
      }

      registration.status = "CHECKED_IN"
      registration.checkedInAt = new Date().toISOString()
      return registration
    }
  },

  submitFeedback: async (
    eventId: string,
    rating: number,
    review: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.post(`/registrations/${eventId}/feedback`, {
        rating,
        review,
      })
      return response.data
    } catch (error) {
      console.warn("Express API failed, running mock feedback submission", error)
      return { success: true, message: "Feedback submitted successfully (Mock)" }
    }
  },
}
