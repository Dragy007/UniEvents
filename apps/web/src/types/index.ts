export type UserRole = "SUPER_ADMIN" | "ADMIN" | "ORGANIZER" | "FACULTY" | "STUDENT" | "EXTERNAL"

export type EventStatus = "DRAFT" | "PENDING_APPROVAL" | "PUBLISHED" | "ONGOING" | "COMPLETED" | "CANCELLED" | "ARCHIVED"

export type EventVisibility = "PUBLIC" | "DEPARTMENT" | "INVITE_ONLY" | "UNLISTED"

export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "WAITLISTED" | "CHECKED_IN" | "NO_SHOW"

export type PaymentStatus = "CREATED" | "AUTHORIZED" | "CAPTURED" | "REFUNDED" | "FAILED"

export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"

export type NotificationChannel = "EMAIL" | "SMS" | "PUSH" | "IN_APP"

export type SponsorTier = "PLATINUM" | "GOLD" | "SILVER" | "BRONZE"

export interface User {
  id: string
  email: string
  name: string
  phone?: string | null
  avatarUrl?: string | null
  universityId?: string | null
  role: UserRole
  departmentId?: string | null
  bio?: string | null
  emailVerified: boolean
  preferences?: Record<string, any>
  createdAt: string
  updatedAt: string
}

export interface Department {
  id: string
  name: string
  code: string
  description?: string | null
  headFacultyId?: string | null
  createdAt: string
}

export interface EventCategory {
  id: string
  name: string
  slug: string
  icon?: string | null
  parentId?: string | null
}

export interface EventTag {
  id: string
  name: string
  slug: string
}

export interface Event {
  id: string
  title: string
  description?: string | null
  slug: string
  organizerId: string
  departmentId?: string | null
  status: EventStatus
  visibility: EventVisibility
  categoryId?: string | null
  startDate: string
  endDate: string
  location?: string | null
  isRecurring: boolean
  recurrenceRule?: string | null
  capacity?: number | null
  waitlistEnabled: boolean
  isPaid: boolean
  basePrice?: number | null
  currency: string
  coverImageUrl?: string | null
  customFields?: Record<string, any> | null
  metadata?: Record<string, any> | null
  registrationDeadline?: string | null
  createdAt: string
  updatedAt: string
  deletedAt?: string | null

  // Relations
  organizer?: User
  department?: Department | null
  category?: EventCategory | null
  tags?: { tag: EventTag }[]
  schedules?: EventSchedule[]
  ticketTiers?: TicketTier[]
  venueBookings?: VenueBooking[]
}

export interface EventSchedule {
  id: string
  eventId: string
  title: string
  description?: string | null
  startTime: string
  endTime: string
  location?: string | null
  speakerName?: string | null
  dayNumber: number
  sortOrder: number
}

export interface TicketTier {
  id: string
  eventId: string
  name: string
  price: number
  capacity: number
  soldCount: number
  saleStart?: string | null
  saleEnd?: string | null
  benefits?: string[] | Record<string, any> | null
}

export interface Registration {
  id: string
  eventId: string
  userId: string
  status: RegistrationStatus
  ticketTierId?: string | null
  customResponses?: Record<string, any> | null
  qrCode: string
  checkedInAt?: string | null
  groupId?: string | null
  createdAt: string
  updatedAt: string

  // Relations
  event?: Event
  user?: User
  ticketTier?: TicketTier | null
  payment?: Payment | null
}

export interface Payment {
  id: string
  registrationId: string
  userId: string
  gatewayOrderId?: string | null
  gatewayPaymentId?: string | null
  amount: number
  currency: string
  status: PaymentStatus
  createdAt: string
}

export interface Venue {
  id: string
  name: string
  building?: string | null
  floor?: number | null
  capacity: number
  amenities?: Record<string, boolean> | null
  imageUrl?: string | null
  isActive: boolean
  createdAt: string
}

export interface VenueBooking {
  id: string
  venueId: string
  eventId?: string | null
  requestedById: string
  startTime: string
  endTime: string
  status: BookingStatus
  approvedById?: string | null
  notes?: string | null
  createdAt: string

  // Relations
  venue?: Venue
  event?: Event | null
  requestedBy?: User
  approvedBy?: User | null
}

export interface Equipment {
  id: string
  name: string
  category?: string | null
  totalQuantity: number
  availableQuantity: number
  status: string
  createdAt: string
}

export interface EquipmentBooking {
  id: string
  equipmentId: string
  eventId: string
  quantity: number
  startTime: string
  endTime: string
  status: string
  createdAt: string

  // Relations
  equipment?: Equipment
}

export interface Notification {
  id: string
  userId: string
  channel: NotificationChannel
  title: string
  body: string
  actionUrl?: string | null
  isRead: boolean
  readAt?: string | null
  createdAt: string
}

export interface Feedback {
  id: string
  eventId: string
  userId: string
  rating: number
  review?: string | null
  sentimentScore?: number | null
  isModerated: boolean
  createdAt: string

  // Relations
  user?: User
}

export interface ChatMessage {
  id: string
  eventId: string
  userId: string
  content: string
  isDeleted: boolean
  createdAt: string

  // Relations
  user?: User
}
