import { apiClient } from "@/lib/api-client"
import { ChatMessage } from "@/types"
import { MOCK_USERS } from "./mock-db"
import { useAuthStore } from "@/store/auth-store"

// Seed initial chat messages for our main events
export let MOCK_CHAT_MESSAGES: ChatMessage[] = [
  // TechFest Chat messages
  {
    id: "msg-1",
    eventId: "evt-techfest",
    userId: "usr-org",
    content: "Welcome everyone to the TechFest 2026 channel! Ready for 36 hours of pure coding? 🚀 We will share venue check-in details here.",
    isDeleted: false,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[1]
  },
  {
    id: "msg-2",
    eventId: "evt-techfest",
    userId: "usr-std2",
    content: "Hi Priya! Can standard entry ticket holders access the computers in Lab 1 directly, or should we bring our own systems?",
    isDeleted: false,
    createdAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[4]
  },
  {
    id: "msg-3",
    eventId: "evt-techfest",
    userId: "usr-org",
    content: "Good question, Sneha! While computers are available, we strongly recommend bringing your own laptops with your dev setups fully ready. We'll have chargers and power grids setup.",
    isDeleted: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[1]
  },
  {
    id: "msg-4",
    eventId: "evt-techfest",
    userId: "usr-std1",
    content: "Awesome! I'm looking for a teammate! I specialize in React frontend and Tailwind CSS layouts. Ping me if anyone wants to team up!",
    isDeleted: false,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    user: MOCK_USERS[3]
  },

  // AI/ML Workshop Chat messages
  {
    id: "msg-5",
    eventId: "evt-aiml",
    userId: "usr-fac",
    content: "Welcome students! Please make sure to download python 3.10 and PyTorch libraries before coming to Day 1 of the workshop to avoid bandwidth issues. 📚",
    isDeleted: false,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[2]
  },
  {
    id: "msg-6",
    eventId: "evt-aiml",
    userId: "usr-std1",
    content: "Excited! Will there be a certificate provided after the 2-day session, Dr. Rajesh?",
    isDeleted: false,
    createdAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[3]
  },
  {
    id: "msg-7",
    eventId: "evt-aiml",
    userId: "usr-fac",
    content: "Yes, Akhil. A certificate of workshop completion will be instantly unlocked on your dashboard after verifying attendance on both days.",
    isDeleted: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    user: MOCK_USERS[2]
  }
]

export const chatService = {
  // Retrieve previous messages for a specific event
  getMessages: async (eventId: string): Promise<ChatMessage[]> => {
    try {
      const response = await apiClient.get<ChatMessage[]>(`/events/${eventId}/chat`)
      return response.data
    } catch (error) {
      console.warn(`Express API failed, pulling mock chat messages for event ${eventId}`, error)
      return MOCK_CHAT_MESSAGES.filter(m => m.eventId === eventId)
    }
  },

  // Send a new message
  sendMessage: async (eventId: string, content: string): Promise<ChatMessage> => {
    try {
      const response = await apiClient.post<ChatMessage>(`/events/${eventId}/chat`, { content })
      return response.data
    } catch (error) {
      console.warn("Express API failed, appending mock chat message local store", error)
      
      // Use active user (or fallback to seeded mock user)
      const active = useAuthStore.getState().user
      const currentUser =
        (active && {
          id: active.id,
          name: active.name,
          role: active.role,
          avatarUrl: active.avatarUrl ?? null,
        }) ||
        MOCK_USERS.find(u => u.email === "akhil@unievents.edu") ||
        MOCK_USERS[3]
      
      const newMessage: ChatMessage = {
        id: `msg-${Math.random().toString(36).slice(2, 11)}`,
        eventId,
        userId: currentUser.id,
        content,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        user: currentUser
      }
      
      MOCK_CHAT_MESSAGES.push(newMessage)
      return newMessage
    }
  }
}
