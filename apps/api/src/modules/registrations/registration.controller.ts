import { Request, Response } from 'express';
import { RegistrationService } from './registration.service';
import { asyncHandler } from '../../shared/middleware/error-handler';

export class RegistrationController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const { eventId } = req.params;
    const registration = await RegistrationService.register(
      eventId,
      req.user!.userId,
      req.body.customResponses
    );
    res.status(201).json({ success: true, data: registration });
  });

  static cancel = asyncHandler(async (req: Request, res: Response) => {
    await RegistrationService.cancel(req.params.eventId, req.user!.userId);
    res.json({ success: true, message: 'Registration cancelled.' });
  });

  static checkIn = asyncHandler(async (req: Request, res: Response) => {
    const result = await RegistrationService.checkIn(req.params.registrationId);
    res.json({ success: true, data: result });
  });

  static checkInByQR = asyncHandler(async (req: Request, res: Response) => {
    const { qrCode } = req.body;
    const result = await RegistrationService.checkInByQR(qrCode);
    res.json({ success: true, data: result });
  });

  static getQR = asyncHandler(async (req: Request, res: Response) => {
    const qr = await RegistrationService.getQRCode(req.params.registrationId, req.user!.userId);
    res.json({ success: true, data: qr });
  });

  static listForEvent = asyncHandler(async (req: Request, res: Response) => {
    const result = await RegistrationService.listForEvent(req.params.eventId, {
      status: req.query.status as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
    });
    res.json({ success: true, data: result });
  });

  static myRegistrations = asyncHandler(async (req: Request, res: Response) => {
    const registrations = await RegistrationService.getUserRegistrations(req.user!.userId);
    res.json({ success: true, data: registrations });
  });

  static approve = asyncHandler(async (req: Request, res: Response) => {
    const result = await RegistrationService.approveOrReject(req.params.registrationId, 'approve');
    res.json({ success: true, data: result });
  });

  static reject = asyncHandler(async (req: Request, res: Response) => {
    const result = await RegistrationService.approveOrReject(req.params.registrationId, 'reject');
    res.json({ success: true, data: result });
  });
}
