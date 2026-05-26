"use client"

import React, { useEffect, useState, useRef } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { ProtectedRoute } from "@/components/shared/protected-route"
import { chatService, MOCK_CHAT_MESSAGES } from "@/services/chat"
import { registrationsService } from "@/services/registrations"
import { ChatMessage, Registration, Event } from "@/types"
import { useAuthStore } from "@/store/auth-store"
import { Send, Hash, MessageSquare, Search, Sparkles, Loader2, User, ShieldAlert } from "lucide-react"
import { formatTime } from "@/lib/utils"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

export default function RealTimeEventChatPage() {
  const { user } = useAuthStore()
  
  // Channels derived from registered events
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  
  // Messages and Input
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState("")
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  
  const chatBottomRef = useRef<HTMLDivElement | null>(null)

  // Fetch user's registered events to construct chat channels
  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      try {
        const registrations = await registrationsService.getMyRegistrations()
        // Extract unique events
        const uniqueEventsMap = new Map<string, Event>()
        registrations.forEach(r => {
          if (r.event) {
            uniqueEventsMap.set(r.event.id, r.event)
          }
        })
        const eventsList = Array.from(uniqueEventsMap.values())
        setEvents(eventsList)
        
        if (eventsList.length > 0) {
          setSelectedEvent(eventsList[0])
        }
      } catch (error) {
        console.error("Failed to load registered events for chat", error)
        toast.error("Failed to load your event chat channels")
      } finally {
        setLoadingEvents(false)
      }
    }
    fetchRegisteredEvents()
  }, [])

  // Load chat messages when selectedEvent changes
  useEffect(() => {
    if (!selectedEvent) return

    const loadMessages = async () => {
      setLoadingMessages(true)
      try {
        const data = await chatService.getMessages(selectedEvent.id)
        setMessages(data)
      } catch (error) {
        console.error("Failed to load messages", error)
      } finally {
        setLoadingMessages(false)
      }
    }
    loadMessages()
  }, [selectedEvent])

  // Scroll to bottom helper
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Simulated WebSocket Reply Engine
  // Adds live interactivity by answering user queries with mock answers after 3.5 seconds
  useEffect(() => {
    if (messages.length === 0 || !selectedEvent) return
    const lastMessage = messages[messages.length - 1]
    
    // Only respond if the last message was sent by standard student Akhil (usr-std1)
    if (lastMessage.userId !== "usr-std1") return

    const timer = setTimeout(() => {
      let replyContent = "Thanks for your input! Let's check with our team and update you shortly."
      let replier: { id: string; name: string; role: any; avatarUrl: string | null } = {
        id: "usr-org",
        name: "Archi Rautela (Organizer)",
        role: "ORGANIZER",
        avatarUrl: null
      }

      if (selectedEvent.id === "evt-techfest") {
        replyContent = "Hi Akhil! We've pinned the standard Dev environment checklists at the top. Let us know if you face any issues setting up the Docker containers!"
      } else if (selectedEvent.id === "evt-aiml") {
        replyContent = "Excellent question. The datasets are already seeded in the Jupyter Notebook links in the workshop summary."
        replier = {
          id: "usr-fac",
          name: "Dr. Rajesh Kumar (Faculty)",
          role: "FACULTY",
          avatarUrl: null
        }
      }

      const replyMessage: ChatMessage = {
        id: `msg-reply-${Math.random().toString(36).substr(2, 9)}`,
        eventId: selectedEvent.id,
        userId: replier.id,
        content: replyContent,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        user: replier as any
      }

      // Sync mock reply
      MOCK_CHAT_MESSAGES.push(replyMessage)
      setMessages(prev => [...prev, replyMessage])
      toast("New message from event channel coordinator!", { icon: "💬" })
    }, 3500)

    return () => clearTimeout(timer)
  }, [messages, selectedEvent])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !selectedEvent) return

    const messageText = inputText.trim()
    setInputText("")

    try {
      const response = await chatService.sendMessage(selectedEvent.id, messageText)
      setMessages(prev => [...prev, response])
    } catch (error) {
      toast.error("Failed to post message")
    }
  }

  const filteredEvents = events.filter(e =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getUserBadgeColor = (role?: string) => {
    switch (role) {
      case "SUPER_ADMIN":
      case "ADMIN":
        return "bg-rose-500/10 text-rose-500 border border-rose-500/20"
      case "ORGANIZER":
      case "FACULTY":
        return "bg-amber-500/10 text-amber-500 border border-amber-500/20"
      default:
        return "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
    }
  }

  return (
    <ProtectedRoute allowedRoles={["STUDENT", "ORGANIZER", "FACULTY", "SUPER_ADMIN", "ADMIN"]}>
      <Navbar />

      <main className="flex-grow bg-background py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="h-[80vh] flex flex-col md:flex-row border border-border bg-card rounded-[32px] overflow-hidden shadow-2xl">
            
            {/* LEFT CHANNELS PANEL */}
            <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border flex flex-col h-1/3 md:h-full shrink-0 bg-secondary/10">
              <div className="p-4 border-b border-border space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <span className="font-heading font-extrabold text-sm text-foreground">Event Channels</span>
                  <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-primary/10 text-primary rounded-md">
                    {events.length}
                  </span>
                </div>
                
                {/* Search Channel */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search channel..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-1 focus:ring-primary/50"
                  />
                </div>
              </div>

              {/* Channel list */}
              <div className="flex-grow overflow-y-auto p-2 space-y-1">
                {loadingEvents ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : filteredEvents.length === 0 ? (
                  <div className="text-center py-10 px-4">
                    <p className="text-xs text-muted-foreground font-semibold">No active channels.</p>
                    <p className="text-[10px] text-muted-foreground/70 mt-1">Book ticket for an event to join its conversation channel.</p>
                  </div>
                ) : (
                  filteredEvents.map(event => (
                    <button
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`flex items-center gap-3 w-full p-3 rounded-2xl transition-all text-left focus:outline-none ${
                        selectedEvent?.id === event.id
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/60 border border-transparent"
                      }`}
                    >
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        selectedEvent?.id === event.id ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                      }`}>
                        <Hash className="h-4 w-4" />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-xs font-extrabold truncate text-foreground">{event.title}</div>
                        <div className="text-[10px] text-muted-foreground/75 truncate mt-0.5">Click to join chat</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* RIGHT CONVERSATION CHAT PANEL */}
            <div className="flex-grow flex flex-col h-2/3 md:h-full bg-card">
              {selectedEvent ? (
                <>
                  {/* Channel Header */}
                  <div className="p-4 border-b border-border flex items-center justify-between bg-secondary/10">
                    <div className="flex items-center gap-2">
                      <Hash className="h-5 w-5 text-primary" />
                      <div className="overflow-hidden max-w-[280px] sm:max-w-md">
                        <h2 className="text-sm font-extrabold font-heading text-foreground truncate">{selectedEvent.title}</h2>
                        <p className="text-[10px] text-muted-foreground truncate">{selectedEvent.location || "Online"}</p>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-primary/10 bg-primary/5 text-[10px] font-bold text-primary">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      Interactive Room
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="flex-grow overflow-y-auto p-4 sm:p-6 space-y-4">
                    {loadingMessages ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : (
                      messages.map((message) => {
                        const isMe = message.userId === "usr-std1" // Mock standard student user Akhil
                        return (
                          <div
                            key={message.id}
                            className={`flex gap-3 max-w-[85%] ${
                              isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                            }`}
                          >
                            {/* Avatar */}
                            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {message.user?.avatarUrl ? (
                                <img src={message.user.avatarUrl} alt={message.user.name} className="h-full w-full object-cover rounded-xl" />
                              ) : (
                                (message.user?.name || "A").charAt(0).toUpperCase()
                              )}
                            </div>

                            {/* Text Bubble */}
                            <div className="space-y-1">
                              <div className={`flex items-center gap-1.5 text-[10px] ${isMe ? "justify-end" : "justify-start"}`}>
                                <span className="font-extrabold text-foreground">{message.user?.name}</span>
                                {message.user?.role && message.user.role !== "STUDENT" && (
                                  <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold uppercase ${getUserBadgeColor(message.user.role)}`}>
                                    {message.user.role}
                                  </span>
                                )}
                                <span className="text-muted-foreground/70">{formatTime(message.createdAt)}</span>
                              </div>
                              
                              <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                                isMe
                                  ? "bg-primary text-white rounded-tr-none shadow-md shadow-primary/10"
                                  : "bg-secondary text-foreground rounded-tl-none border border-border"
                              }`}>
                                {message.content}
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-card">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={`Type a message to #${selectedEvent.title.split("—")[0].trim().toLowerCase()}...`}
                        className="flex-grow px-4 py-3 text-xs rounded-xl border border-border bg-secondary/35 text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-1 focus:ring-primary/50"
                      />
                      <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="p-3 bg-primary text-white rounded-xl hover:bg-primary/95 transition-all shadow-md focus:outline-none disabled:opacity-50 shrink-0 flex items-center justify-center"
                      >
                        <Send className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center p-8 text-center">
                  <div className="h-14 w-14 bg-secondary/80 text-muted-foreground rounded-3xl flex items-center justify-center mb-4">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-sm text-foreground">Join a Chat Room</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    Select one of your registered events from the left panel to join its active community conversation room.
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </ProtectedRoute>
  )
}
