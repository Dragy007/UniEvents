import { Router } from 'express';
import { EventController } from './event.controller';
import { authenticate, authorize } from '../../shared/middleware/auth';

const router = Router();

// Public
router.get('/', EventController.list);
router.get('/meta/categories', EventController.listCategories);
router.get('/meta/venues', EventController.listVenues);
router.get('/:slug', EventController.getBySlug);

// Authenticated
router.post('/', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), EventController.create);
router.patch('/:id', authenticate, EventController.update);
router.post('/:id/publish', authenticate, EventController.publish);
router.delete('/:id', authenticate, EventController.remove);

// Event chat (authenticated)
router.get('/:id/chat', authenticate, EventController.getChatMessages);
router.post('/:id/chat', authenticate, EventController.postChatMessage);

// Analytics (organizer+)
router.get('/:id/analytics', authenticate, authorize('ORGANIZER', 'FACULTY', 'ADMIN', 'SUPER_ADMIN'), EventController.analytics);

export default router;
