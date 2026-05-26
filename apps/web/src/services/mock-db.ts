import { Event, User, Department, EventCategory, Venue, Registration } from "@/types"

export const MOCK_DEPARTMENTS: Department[] = [
  { id: "dept-cse", name: "Computer Science & Engineering", code: "CSE", description: "Department of Computer Science and Engineering", createdAt: new Date().toISOString() },
  { id: "dept-ece", name: "Electronics & Communication", code: "ECE", description: "Department of Electronics and Communication Engineering", createdAt: new Date().toISOString() },
  { id: "dept-me", name: "Mechanical Engineering", code: "ME", description: "Department of Mechanical Engineering", createdAt: new Date().toISOString() },
  { id: "dept-mba", name: "Business Administration", code: "MBA", description: "School of Business Administration", createdAt: new Date().toISOString() },
  { id: "dept-ds", name: "Data Science", code: "DS", description: "Department of Data Science & AI", createdAt: new Date().toISOString() },
]

export const MOCK_CATEGORIES: EventCategory[] = [
  { id: "cat-tech", name: "Technical", slug: "technical", icon: "💻" },
  { id: "cat-cult", name: "Cultural", slug: "cultural", icon: "🎭" },
  { id: "cat-sport", name: "Sports", slug: "sports", icon: "🏆" },
  { id: "cat-acad", name: "Academic", slug: "academic", icon: "📚" },
  { id: "cat-work", name: "Workshop", slug: "workshop", icon: "🔧" },
  { id: "cat-sem", name: "Seminar", slug: "seminar", icon: "🎤" },
  { id: "cat-hack", name: "Hackathon", slug: "hackathon", icon: "🚀" },
]

export const MOCK_VENUES: Venue[] = [
  { id: "venue-aud", name: "Main Auditorium", building: "Central Block", floor: 0, capacity: 500, amenities: { projector: true, ac: true, mic: true, stage: true }, isActive: true, createdAt: new Date().toISOString() },
  { id: "venue-sem-a", name: "Seminar Hall A", building: "CSE Block", floor: 2, capacity: 120, amenities: { projector: true, ac: true, whiteboard: true }, isActive: true, createdAt: new Date().toISOString() },
  { id: "venue-oat", name: "Open Air Theatre", building: "Campus Ground", floor: 0, capacity: 1000, amenities: { stage: true, lighting: true }, isActive: true, createdAt: new Date().toISOString() },
  { id: "venue-lab1", name: "Computer Lab 1", building: "CSE Block", floor: 1, capacity: 60, amenities: { computers: true, projector: true, ac: true }, isActive: true, createdAt: new Date().toISOString() },
]

export const MOCK_USERS: User[] = [
  { id: "usr-admin", email: "admin@unievents.edu", name: "System Admin", role: "SUPER_ADMIN", universityId: "ADM001", emailVerified: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "usr-org", email: "organizer@unievents.edu", name: "Archi Rautela", role: "ORGANIZER", universityId: "ORG001", departmentId: "dept-cse", bio: "CS Department Event Coordinator", emailVerified: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "usr-fac", email: "faculty@unievents.edu", name: "Dr. Rajesh Kumar", role: "FACULTY", universityId: "FAC001", departmentId: "dept-cse", bio: "Professor of Computer Science", emailVerified: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "usr-std1", email: "akhil@unievents.edu", name: "Akhil", role: "STUDENT", universityId: "STU001", departmentId: "dept-cse", emailVerified: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "usr-std2", email: "sneha@unievents.edu", name: "Sneha Patel", role: "STUDENT", universityId: "STU002", departmentId: "dept-cse", emailVerified: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

export const MOCK_EVENTS: Event[] = [
  {
    id: "evt-techfest",
    title: "TechFest 2026 — Annual Hackathon",
    description: "The biggest annual hackathon at our university! 36-hour coding marathon with amazing prizes. Build innovative solutions to real-world problems. Teams of 2-4 members. Food, drinks, and mentorship provided throughout.",
    slug: "techfest-2026-hackathon",
    organizerId: "usr-org",
    departmentId: "dept-cse",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    categoryId: "cat-hack",
    startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: "Main Auditorium & Computer Labs",
    capacity: 200,
    isRecurring: false,
    waitlistEnabled: true,
    isPaid: true,
    basePrice: 299,
    currency: "INR",
    coverImageUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=800",
    registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    category: MOCK_CATEGORIES.find(c => c.id === "cat-hack"),
    department: MOCK_DEPARTMENTS[0],
    organizer: MOCK_USERS[1],
    schedules: [
      { id: "sch-1", eventId: "evt-techfest", title: "Opening Ceremony", startTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), speakerName: "Dr. Rajesh Kumar", dayNumber: 1, sortOrder: 0 },
      { id: "sch-2", eventId: "evt-techfest", title: "Coding Round Begins", startTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(), dayNumber: 1, sortOrder: 1 },
    ],
    ticketTiers: [
      { id: "tkt-regular", eventId: "evt-techfest", name: "Standard Hackathon Entry", price: 299, capacity: 150, soldCount: 42, benefits: ["Event T-Shirt", "Free Meals", "Stickers Pack"] },
      { id: "tkt-vip", eventId: "evt-techfest", name: "Premium Dev Ticket", price: 499, capacity: 50, soldCount: 15, benefits: ["Priority Mentorship", "Custom Swag Box", "Free Meals", "Front-Row Seats"] },
    ]
  },
  {
    id: "evt-aiml",
    title: "AI/ML Workshop — From Zero to GPT",
    description: "A comprehensive 2-day workshop covering the fundamentals of AI and Machine Learning. Learn about neural networks, transformers, fine-tuning LLMs, and building real applications. Hands-on sessions with Python and PyTorch.",
    slug: "ai-ml-workshop-zero-to-gpt",
    organizerId: "usr-fac",
    departmentId: "dept-cse",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    categoryId: "cat-work",
    startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    location: "Seminar Hall A",
    capacity: 100,
    isRecurring: false,
    waitlistEnabled: true,
    isPaid: false,
    basePrice: 0,
    currency: "INR",
    coverImageUrl: "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=800",
    registrationDeadline: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    category: MOCK_CATEGORIES.find(c => c.id === "cat-work"),
    department: MOCK_DEPARTMENTS[0],
    organizer: MOCK_USERS[2],
    schedules: [
      { id: "sch-3", eventId: "evt-aiml", title: "Intro to Neural Nets", startTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(), speakerName: "Dr. Rajesh Kumar", dayNumber: 1, sortOrder: 0 }
    ],
    ticketTiers: [
      { id: "tkt-aiml-free", eventId: "evt-aiml", name: "General Admission", price: 0, capacity: 100, soldCount: 88 }
    ]
  },
  {
    id: "evt-cultural",
    title: "Cultural Night — Rhythm & Blues",
    description: "An evening of music, dance, and theatrical performances by student clubs. Featuring live band performances, classical dance, hip-hop crew showcase, stand-up comedy, and more!",
    slug: "cultural-night-rhythm-blues",
    organizerId: "usr-org",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    categoryId: "cat-cult",
    startDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000).toISOString(),
    location: "Open Air Theatre",
    capacity: 800,
    isRecurring: false,
    waitlistEnabled: false,
    isPaid: true,
    basePrice: 149,
    currency: "INR",
    coverImageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800",
    registrationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    category: MOCK_CATEGORIES.find(c => c.id === "cat-cult"),
    organizer: MOCK_USERS[1],
    ticketTiers: [
      { id: "tkt-cult-std", eventId: "evt-cultural", name: "General Entry Pass", price: 149, capacity: 700, soldCount: 350 },
      { id: "tkt-cult-vip", eventId: "evt-cultural", name: "VIP Fan-Pit Pass", price: 399, capacity: 100, soldCount: 95 }
    ]
  }
]

export const MOCK_REGISTRATIONS: Registration[] = [
  {
    id: "reg-1",
    eventId: "evt-techfest",
    userId: "usr-std1",
    status: "APPROVED",
    ticketTierId: "tkt-regular",
    qrCode: "UE-techfest-akhil-token-12345",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    event: MOCK_EVENTS[0],
    user: MOCK_USERS[3],
    ticketTier: MOCK_EVENTS[0].ticketTiers?.[0]
  }
]
