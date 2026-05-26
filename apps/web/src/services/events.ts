import { apiClient } from "@/lib/api-client"
import { Event, EventCategory, Venue } from "@/types"
import { MOCK_EVENTS, MOCK_CATEGORIES, MOCK_VENUES } from "./mock-db"

interface EventsListPayload {
  events: Event[]
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export const eventsService = {
  getAll: async (params?: {
    category?: string
    search?: string
    status?: string
  }): Promise<Event[]> => {
    try {
      const response = await apiClient.get<EventsListPayload | Event[]>("/events", {
        params: {
          search: params?.search,
          status: params?.status,
          categoryId: params?.category,
        },
      })

      const payload = response.data
      let events: Event[] = Array.isArray(payload) ? payload : payload.events ?? []

      if (params?.category && events.length > 0) {
        events = events.filter(
          (e) =>
            e.category?.slug === params.category ||
            e.categoryId === params.category
        )
      }

      return events
    } catch (error) {
      console.warn("Express API failed, loading mock events instead", error)

      let filtered = [...MOCK_EVENTS]
      if (params?.search) {
        const search = params.search.toLowerCase()
        filtered = filtered.filter(
          (e) =>
            e.title.toLowerCase().includes(search) ||
            e.description?.toLowerCase().includes(search)
        )
      }
      if (params?.category) {
        filtered = filtered.filter(
          (e) =>
            e.category?.slug === params.category || e.categoryId === params.category
        )
      }
      return filtered
    }
  },

  getBySlug: async (slug: string): Promise<Event> => {
    try {
      const response = await apiClient.get<Event>(`/events/${slug}`)
      return response.data
    } catch (error) {
      console.warn(`Express API failed for event slug: ${slug}, falling back to mock`, error)
      const event = MOCK_EVENTS.find((e) => e.slug === slug || e.id === slug)
      if (!event) throw new Error("Event not found")
      return event
    }
  },

  create: async (data: Partial<Event>): Promise<Event> => {
    try {
      const response = await apiClient.post<Event>("/events", data)
      return response.data
    } catch (error) {
      console.warn("Express API failed, running mock event create", error)
      const newEvent: Event = {
        id: `evt-${Math.random().toString(36).slice(2, 11)}`,
        title: data.title || "Untitled Event",
        description: data.description,
        slug: data.slug || "untitled-slug",
        organizerId: data.organizerId || "usr-org",
        status: "PUBLISHED",
        visibility: data.visibility || "PUBLIC",
        categoryId: data.categoryId,
        startDate: data.startDate || new Date().toISOString(),
        endDate: data.endDate || new Date().toISOString(),
        location: data.location,
        isRecurring: false,
        waitlistEnabled: true,
        isPaid: !!data.isPaid,
        basePrice: data.basePrice || 0,
        currency: "INR",
        coverImageUrl:
          data.coverImageUrl ||
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ticketTiers: data.ticketTiers || [
          {
            id: `tkt-${Math.random().toString(36).slice(2, 11)}`,
            eventId: "new-evt",
            name: "General Admission",
            price: data.basePrice || 0,
            capacity: data.capacity || 100,
            soldCount: 0,
          },
        ],
      }
      MOCK_EVENTS.push(newEvent)
      return newEvent
    }
  },

  getCategories: async (): Promise<EventCategory[]> => {
    try {
      const response = await apiClient.get<EventCategory[]>("/events/meta/categories")
      return response.data
    } catch {
      return MOCK_CATEGORIES
    }
  },

  getVenues: async (): Promise<Venue[]> => {
    try {
      const response = await apiClient.get<Venue[]>("/events/meta/venues")
      return response.data
    } catch {
      return MOCK_VENUES
    }
  },
}
