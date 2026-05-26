import { apiClient } from "@/lib/api-client"
import { Notification } from "@/types"

// In-memory list of mock notifications
export let MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "not-1",
    userId: "usr-std1",
    channel: "IN_APP",
    title: "Ticket Confirmed! 🎫",
    body: "Your booking for TechFest 2026 Hackathon is fully approved and confirmed. See you on Day 1!",
    actionUrl: "/dashboard",
    isRead: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 mins ago
  },
  {
    id: "not-2",
    userId: "usr-std1",
    channel: "IN_APP",
    title: "AI/ML Workshop Materials 📚",
    body: "The organizers of the AI/ML Workshop have uploaded presentation slides and Git repositories.",
    actionUrl: "/events/ai-ml-workshop-zero-to-gpt",
    isRead: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
  },
  {
    id: "not-3",
    userId: "usr-std1",
    channel: "IN_APP",
    title: "New Cultural Night Event! 🎭",
    body: "Rhythm & Blues Cultural Night has been announced. Click to secure your front-row seat passes!",
    actionUrl: "/events/cultural-night-rhythm-blues",
    isRead: true,
    readAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  },
  {
    id: "not-4",
    userId: "usr-org",
    channel: "IN_APP",
    title: "Venue Request Approved! 🏛️",
    body: "Your reservation request for Main Auditorium for 'TechFest 2026' was successfully approved by Admin.",
    actionUrl: "/organizer",
    isRead: false,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 mins ago
  },
  {
    id: "not-5",
    userId: "usr-admin",
    channel: "IN_APP",
    title: "New Organizer Registration 👤",
    body: "A new organizer Archi Rautela (usr-org) has successfully registered on the campus database portal.",
    actionUrl: "/admin",
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  }
]

export const notificationsService = {
  // Retrieve notifications
  getNotifications: async (): Promise<Notification[]> => {
    try {
      const response = await apiClient.get<Notification[]>("/notifications")
      return response.data
    } catch (error) {
      console.warn("Express API failed, pulling mock notifications instead", error)
      return MOCK_NOTIFICATIONS
    }
  },

  // Mark specific notification as read
  markAsRead: async (id: string): Promise<Notification> => {
    try {
      const response = await apiClient.patch<Notification>(`/notifications/${id}/read`)
      return response.data
    } catch (error) {
      console.warn("Express API failed, marking mock notification as read", error)
      const notification = MOCK_NOTIFICATIONS.find(n => n.id === id)
      if (notification) {
        notification.isRead = true
        notification.readAt = new Date().toISOString()
      }
      return notification || {} as Notification
    }
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<void> => {
    try {
      await apiClient.post("/notifications/read-all")
    } catch (error) {
      console.warn("Express API failed, marking all mock notifications as read", error)
      MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.map(n => ({
        ...n,
        isRead: true,
        readAt: new Date().toISOString()
      }))
    }
  },

  // Delete a notification
  deleteNotification: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/notifications/${id}`)
    } catch (error) {
      console.warn("Express API failed, deleting mock notification", error)
      MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.filter(n => n.id !== id)
    }
  }
}
