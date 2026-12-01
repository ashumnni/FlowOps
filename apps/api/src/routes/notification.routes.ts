import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';

export const notificationRouter = Router();

notificationRouter.use(authenticate, requireTenant);

notificationRouter.get('/', NotificationController.list);
notificationRouter.patch('/:id/read', NotificationController.markAsRead);
notificationRouter.post('/read-all', NotificationController.markAllAsRead);
