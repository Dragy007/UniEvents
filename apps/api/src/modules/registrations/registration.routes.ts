import { Router } from 'express';
import { RegistrationController } from './registration.controller';
import { authenticate, authorize } from '../../shared/middleware/auth';

const router = Router();

// User registrations
router.get('/my', authenticate, RegistrationController.myRegistrations);
router.post('/events/:eventId/register', authenticate, RegistrationController.register);
router.delete('/events/:eventId/register', authenticate, RegistrationController.cancel);

// QR codes
router.get('/:registrationId/qr', authenticate, RegistrationController.getQR);

// Check-in (organizer+)
router.post('/:registrationId/checkin', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), RegistrationController.checkIn);
router.post('/checkin/qr', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), RegistrationController.checkInByQR);

// Event registrations list (organizer+)
router.get('/events/:eventId', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), RegistrationController.listForEvent);

// Approve/Reject (organizer+)
router.patch('/:registrationId/approve', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), RegistrationController.approve);
router.patch('/:registrationId/reject', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), RegistrationController.reject);

export default router;
