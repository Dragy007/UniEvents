import prisma from '../../config/database';
import { AppError } from '../../shared/middleware/error-handler';
import { EventStatus, RegistrationStatus } from '@prisma/client';
import { v4 as uuid } from 'uuid';
import QRCode from 'qrcode';

export class RegistrationService {
  static async register(eventId: string, userId: string, customResponses?: any) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: { where: { status: { not: 'CANCELLED' } } } } } },
    });

    if (!event || event.deletedAt) {
      throw new AppError('Event not found.', 404);
    }

    if (event.status !== EventStatus.PUBLISHED && event.status !== EventStatus.ONGOING) {
      throw new AppError('Event is not open for registration.', 400);
    }

    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      throw new AppError('Registration deadline has passed.', 400);
    }

    // Check duplicate
    const existing = await prisma.registration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });

    if (existing && existing.status !== RegistrationStatus.CANCELLED) {
      throw new AppError('Already registered for this event.', 409);
    }

    // Capacity check
    const activeCount = event._count.registrations;
    let status: RegistrationStatus = RegistrationStatus.APPROVED;

    if (event.capacity && activeCount >= event.capacity) {
      if (event.waitlistEnabled) {
        status = RegistrationStatus.WAITLISTED;
      } else {
        throw new AppError('Event is full.', 400);
      }
    }

    const qrCode = `UE-${uuid()}`;

    const registration = await prisma.registration.create({
      data: {
        eventId,
        userId,
        status,
        qrCode,
        customResponses,
      },
      include: {
        event: { select: { id: true, title: true, startDate: true, location: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return registration;
  }

  static async cancel(eventId: string, userId: string) {
    const registration = await prisma.registration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });

    if (!registration) {
      throw new AppError('Registration not found.', 404);
    }

    if (registration.status === RegistrationStatus.CANCELLED) {
      throw new AppError('Registration already cancelled.', 400);
    }

    await prisma.registration.update({
      where: { id: registration.id },
      data: { status: RegistrationStatus.CANCELLED },
    });

    // Auto-promote from waitlist
    if (['APPROVED', 'CHECKED_IN'].includes(registration.status)) {
      const waitlisted = await prisma.registration.findFirst({
        where: { eventId, status: RegistrationStatus.WAITLISTED },
        orderBy: { createdAt: 'asc' },
      });

      if (waitlisted) {
        await prisma.registration.update({
          where: { id: waitlisted.id },
          data: { status: RegistrationStatus.APPROVED },
        });
      }
    }
  }

  static async checkIn(registrationId: string) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { user: { select: { name: true, email: true } } },
    });

    if (!registration) {
      throw new AppError('Registration not found.', 404);
    }

    if (registration.status === RegistrationStatus.CHECKED_IN) {
      throw new AppError('Already checked in.', 400);
    }

    if (registration.status !== RegistrationStatus.APPROVED) {
      throw new AppError(`Cannot check in registration with status: ${registration.status}`, 400);
    }

    const updated = await prisma.registration.update({
      where: { id: registrationId },
      data: {
        status: RegistrationStatus.CHECKED_IN,
        checkedInAt: new Date(),
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        event: { select: { id: true, title: true } },
      },
    });

    return updated;
  }

  static async checkInByQR(qrCode: string) {
    const registration = await prisma.registration.findUnique({
      where: { qrCode },
    });

    if (!registration) {
      throw new AppError('Invalid QR code.', 404);
    }

    return this.checkIn(registration.id);
  }

  static async getQRCode(registrationId: string, userId: string) {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
    });

    if (!registration || registration.userId !== userId) {
      throw new AppError('Registration not found.', 404);
    }

    const qrDataUrl = await QRCode.toDataURL(registration.qrCode, {
      width: 300,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' },
    });

    return { qrCode: registration.qrCode, qrDataUrl };
  }

  static async listForEvent(eventId: string, query: { status?: string; page?: number; limit?: number }) {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: any = { eventId };
    if (query.status) where.status = query.status;

    const [registrations, total] = await Promise.all([
      prisma.registration.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true, universityId: true } },
        },
      }),
      prisma.registration.count({ where }),
    ]);

    return {
      registrations,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  static async getUserRegistrations(userId: string) {
    const registrations = await prisma.registration.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
            startDate: true,
            endDate: true,
            location: true,
            coverImageUrl: true,
            status: true,
            organizer: { select: { name: true } },
          },
        },
      },
    });

    return registrations;
  }

  static async approveOrReject(registrationId: string, action: 'approve' | 'reject') {
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
    });

    if (!registration) throw new AppError('Registration not found.', 404);
    if (registration.status !== RegistrationStatus.PENDING) {
      throw new AppError(`Cannot ${action} registration with status: ${registration.status}`, 400);
    }

    const updated = await prisma.registration.update({
      where: { id: registrationId },
      data: {
        status: action === 'approve' ? RegistrationStatus.APPROVED : RegistrationStatus.REJECTED,
      },
    });

    return updated;
  }
}
