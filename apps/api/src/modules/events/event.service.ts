import prisma from '../../config/database';
import { AppError } from '../../shared/middleware/error-handler';
import { EventStatus, EventVisibility, Prisma, UserRole } from '@prisma/client';
import { v4 as uuid } from 'uuid';

interface CreateEventInput {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  categoryId?: string;
  departmentId?: string;
  visibility?: EventVisibility;
  capacity?: number;
  isPaid?: boolean;
  basePrice?: number;
  coverImageUrl?: string;
  tags?: string[];
  customFields?: any;
  registrationDeadline?: string;
}

interface ListEventsQuery {
  page?: number;
  limit?: number;
  status?: EventStatus;
  categoryId?: string;
  departmentId?: string;
  search?: string;
  startAfter?: string;
  startBefore?: string;
  sortBy?: 'startDate' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export class EventService {
  static async listCategories() {
    return prisma.eventCategory.findMany({
      orderBy: { name: 'asc' },
    });
  }

  static async listVenues() {
    return prisma.venue.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  static async getChatMessages(eventId: string) {
    // Ensure event exists (helps return clean 404)
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, deletedAt: true },
    });
    if (!event || event.deletedAt) throw new AppError('Event not found.', 404);

    return prisma.chatMessage.findMany({
      where: { eventId, isDeleted: false },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, name: true, role: true, avatarUrl: true } },
      },
    });
  }

  static async postChatMessage(eventId: string, userId: string, content: string) {
    // Ensure event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, deletedAt: true },
    });
    if (!event || event.deletedAt) throw new AppError('Event not found.', 404);

    const message = await prisma.chatMessage.create({
      data: {
        eventId,
        userId,
        content,
      },
      include: {
        user: { select: { id: true, name: true, role: true, avatarUrl: true } },
      },
    });

    return message;
  }

  static generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + uuid().slice(0, 6);
  }

  static async create(organizerId: string, input: CreateEventInput) {
    const slug = this.generateSlug(input.title);

    const event = await prisma.event.create({
      data: {
        title: input.title,
        description: input.description,
        slug,
        organizerId,
        departmentId: input.departmentId,
        status: EventStatus.DRAFT,
        visibility: input.visibility || EventVisibility.PUBLIC,
        categoryId: input.categoryId,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        location: input.location,
        capacity: input.capacity,
        isPaid: input.isPaid || false,
        basePrice: input.basePrice,
        coverImageUrl: input.coverImageUrl,
        customFields: input.customFields,
        registrationDeadline: input.registrationDeadline ? new Date(input.registrationDeadline) : null,
        tags: input.tags ? {
          create: input.tags.map(tagId => ({
            tag: { connect: { id: tagId } },
          })),
        } : undefined,
      },
      include: {
        organizer: { select: { id: true, name: true, avatarUrl: true } },
        department: { select: { id: true, name: true, code: true } },
        category: { select: { id: true, name: true, slug: true, icon: true } },
        tags: { include: { tag: true } },
        _count: { select: { registrations: true } },
      },
    });

    return event;
  }

  static async list(query: ListEventsQuery) {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 12, 50);
    const skip = (page - 1) * limit;

    const where: Prisma.EventWhereInput = {
      deletedAt: null,
    };

    // Only show published events to public; organizers/admins can see all
    if (query.status) {
      where.status = query.status;
    } else {
      where.status = EventStatus.PUBLISHED;
    }

    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.departmentId) where.departmentId = query.departmentId;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.startAfter || query.startBefore) {
      where.startDate = {};
      if (query.startAfter) where.startDate.gte = new Date(query.startAfter);
      if (query.startBefore) where.startDate.lte = new Date(query.startBefore);
    }

    const sortBy = query.sortBy || 'startDate';
    const sortOrder = query.sortOrder || 'desc';

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          organizer: { select: { id: true, name: true, avatarUrl: true } },
          department: { select: { id: true, name: true } },
          category: { select: { id: true, name: true, icon: true } },
          tags: { include: { tag: { select: { id: true, name: true } } } },
          _count: { select: { registrations: true, feedback: true } },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  static async getBySlug(slug: string) {
    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        organizer: { select: { id: true, name: true, email: true, avatarUrl: true } },
        department: { select: { id: true, name: true, code: true } },
        category: { select: { id: true, name: true, slug: true, icon: true } },
        tags: { include: { tag: true } },
        schedules: { orderBy: [{ dayNumber: 'asc' }, { sortOrder: 'asc' }] },
        ticketTiers: { orderBy: { price: 'asc' } },
        sponsors: { include: { sponsor: true }, orderBy: { tier: 'asc' } },
        _count: { select: { registrations: true, feedback: true } },
      },
    });

    if (!event || event.deletedAt) {
      throw new AppError('Event not found.', 404);
    }

    // Calculate average rating
    const avgRating = await prisma.feedback.aggregate({
      where: { eventId: event.id },
      _avg: { rating: true },
      _count: true,
    });

    return {
      ...event,
      avgRating: avgRating._avg.rating,
      totalRatings: avgRating._count,
    };
  }

  static async getById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        organizer: { select: { id: true, name: true, avatarUrl: true } },
        department: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, icon: true } },
        _count: { select: { registrations: true } },
      },
    });

    if (!event || event.deletedAt) {
      throw new AppError('Event not found.', 404);
    }

    return event;
  }

  static async update(eventId: string, userId: string, userRole: UserRole, data: Partial<CreateEventInput>) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });

    if (!event || event.deletedAt) {
      throw new AppError('Event not found.', 404);
    }

    // Only organizer or admin can update
    if (event.organizerId !== userId && !['ADMIN', 'SUPER_ADMIN'].includes(userRole)) {
      throw new AppError('Not authorized to update this event.', 403);
    }

    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.startDate) updateData.startDate = new Date(data.startDate);
    if (data.endDate) updateData.endDate = new Date(data.endDate);
    if (data.location !== undefined) updateData.location = data.location;
    if (data.categoryId) updateData.categoryId = data.categoryId;
    if (data.visibility) updateData.visibility = data.visibility;
    if (data.capacity !== undefined) updateData.capacity = data.capacity;
    if (data.isPaid !== undefined) updateData.isPaid = data.isPaid;
    if (data.basePrice !== undefined) updateData.basePrice = data.basePrice;
    if (data.coverImageUrl !== undefined) updateData.coverImageUrl = data.coverImageUrl;
    if (data.registrationDeadline) updateData.registrationDeadline = new Date(data.registrationDeadline);

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: updateData,
      include: {
        organizer: { select: { id: true, name: true, avatarUrl: true } },
        department: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, icon: true } },
        _count: { select: { registrations: true } },
      },
    });

    return updated;
  }

  static async publish(eventId: string, userId: string, userRole: UserRole) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });

    if (!event) throw new AppError('Event not found.', 404);
    if (event.organizerId !== userId && !['ADMIN', 'SUPER_ADMIN'].includes(userRole)) {
      throw new AppError('Not authorized.', 403);
    }

    if (event.status !== EventStatus.DRAFT && event.status !== EventStatus.PENDING_APPROVAL) {
      throw new AppError(`Cannot publish event with status: ${event.status}`, 400);
    }

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: {
        status: ['ADMIN', 'SUPER_ADMIN', 'FACULTY'].includes(userRole)
          ? EventStatus.PUBLISHED
          : EventStatus.PENDING_APPROVAL,
      },
    });

    return updated;
  }

  static async softDelete(eventId: string, userId: string, userRole: UserRole) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });

    if (!event) throw new AppError('Event not found.', 404);
    if (event.organizerId !== userId && !['ADMIN', 'SUPER_ADMIN'].includes(userRole)) {
      throw new AppError('Not authorized.', 403);
    }

    await prisma.event.update({
      where: { id: eventId },
      data: { deletedAt: new Date(), status: EventStatus.CANCELLED },
    });
  }

  static async getAnalytics(eventId: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw new AppError('Event not found.', 404);

    const [registrations, checkedIn, feedback, revenue] = await Promise.all([
      prisma.registration.count({ where: { eventId } }),
      prisma.registration.count({ where: { eventId, status: 'CHECKED_IN' } }),
      prisma.feedback.aggregate({
        where: { eventId },
        _avg: { rating: true },
        _count: true,
      }),
      prisma.payment.aggregate({
        where: { registration: { eventId }, status: 'CAPTURED' },
        _sum: { amount: true },
      }),
    ]);

    const statusBreakdown = await prisma.registration.groupBy({
      by: ['status'],
      where: { eventId },
      _count: true,
    });

    return {
      totalRegistrations: registrations,
      checkedIn,
      attendanceRate: registrations > 0 ? ((checkedIn / registrations) * 100).toFixed(1) : '0',
      avgRating: feedback._avg.rating,
      totalFeedback: feedback._count,
      totalRevenue: revenue._sum.amount || 0,
      capacityUsed: event.capacity ? ((registrations / event.capacity) * 100).toFixed(1) : null,
      statusBreakdown: statusBreakdown.map(s => ({ status: s.status, count: s._count })),
    };
  }
}
