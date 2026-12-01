import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { taskCreateSchema, taskStatusUpdateSchema, commentCreateSchema, subtaskCreateSchema } from '@flowops/shared';

export const taskRouter = Router();

taskRouter.use(authenticate, requireTenant);

taskRouter.get('/', TaskController.list);
taskRouter.get('/:id', TaskController.getById);
taskRouter.post('/', validateBody(taskCreateSchema), TaskController.create);
taskRouter.patch('/:id', TaskController.update);
taskRouter.patch('/:id/status', validateBody(taskStatusUpdateSchema), TaskController.updateStatus);
taskRouter.delete('/:id', requireRole(['ORG_ADMIN', 'MANAGER']), TaskController.delete);

// Comments & Subtasks
taskRouter.post('/:id/comments', validateBody(commentCreateSchema), TaskController.addComment);
taskRouter.post('/:id/subtasks', validateBody(subtaskCreateSchema), TaskController.addSubtask);
taskRouter.patch('/subtasks/:subtaskId/toggle', TaskController.toggleSubtask);
