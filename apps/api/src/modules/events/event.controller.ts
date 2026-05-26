import { Request, Response } from 'express';
import { EventService } from './event.service';
import { asyncHandler } from '../../shared/middleware/error-handler';
import { z } from 'zod';

const createEventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  startDate: z.string().datetime({ message: 'Invalid start date' }),
  endDate: z.string().datetime({ message: 'Invalid end date' }),
  location: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
  visibility: z.enum(['PUBLIC', 'DEPARTMENT', 'INVITE_ONLY', 'UNLISTED']).optional(),
  capacity: z.number().int().positive().optional(),
  isPaid: z.boolean().optional(),
  basePrice: z.number().positive().optional(),
  coverImageUrl: z.string().url().optional(),
  tags: z.array(z.string().uuid()).optional(),
  registrationDeadline: z.string().datetime().optional(),
});

const postChatSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
});

export class EventController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const data = createEventSchema.parse(req.body);
    const event = await EventService.create(req.user!.userId, data);

    res.status(201).json({ success: true, data: event });
  });

  static listCategories = asyncHandler(async (_req: Request, res: Response) => {
    const categories = await EventService.listCategories();
    res.json({ success: true, data: categories });
  });

  static listVenues = asyncHandler(async (_req: Request, res: Response) => {
    const venues = await EventService.listVenues();
    res.json({ success: true, data: venues });
  });

  static list = asyncHandler(async (req: Request, res: Response) => {
    const query = {
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 12,
      status: req.query.status as any,
      categoryId: req.query.categoryId as string,
      departmentId: req.query.departmentId as string,
      search: req.query.search as string,
      startAfter: req.query.startAfter as string,
      startBefore: req.query.startBefore as string,
      sortBy: req.query.sortBy as any,
      sortOrder: req.query.sortOrder as any,
    };

    const result = await EventService.list(query);
    res.json({ success: true, data: result });
  });

  static getBySlug = asyncHandler(async (req: Request, res: Response) => {
    const event = await EventService.getBySlug(req.params.slug);
    res.json({ success: true, data: event });
  });

  static getChatMessages = asyncHandler(async (req: Request, res: Response) => {
    const messages = await EventService.getChatMessages(req.params.id);
    res.json({ success: true, data: messages });
  });

  static postChatMessage = asyncHandler(async (req: Request, res: Response) => {
    const { content } = postChatSchema.parse(req.body);
    const message = await EventService.postChatMessage(req.params.id, req.user!.userId, content);
    res.status(201).json({ success: true, data: message });
  });

  static update = asyncHandler(async (req: Request, res: Response) => {
    const event = await EventService.update(
      req.params.id,
      req.user!.userId,
      req.user!.role,
      req.body
    );
    res.json({ success: true, data: event });
  });

  static publish = asyncHandler(async (req: Request, res: Response) => {
    const event = await EventService.publish(
      req.params.id,
      req.user!.userId,
      req.user!.role
    );
    res.json({ success: true, data: event });
  });

  static remove = asyncHandler(async (req: Request, res: Response) => {
    await EventService.softDelete(req.params.id, req.user!.userId, req.user!.role);
    res.json({ success: true, message: 'Event deleted.' });
  });

  static analytics = asyncHandler(async (req: Request, res: Response) => {
    const data = await EventService.getAnalytics(req.params.id);
    res.json({ success: true, data });
  });
}
