import { Router } from 'express';
import { WorkflowController } from '../controllers/workflow.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { workflowCreateSchema } from '@flowops/shared';

export const workflowRouter = Router();

workflowRouter.use(authenticate, requireTenant);

workflowRouter.get('/', WorkflowController.list);
workflowRouter.get('/executions', WorkflowController.listExecutions);
workflowRouter.get('/:id', WorkflowController.getById);
workflowRouter.post('/', requireRole(['ORG_ADMIN', 'MANAGER']), validateBody(workflowCreateSchema), WorkflowController.create);
workflowRouter.patch('/:id', requireRole(['ORG_ADMIN', 'MANAGER']), WorkflowController.update);
workflowRouter.patch('/:id/toggle', requireRole(['ORG_ADMIN', 'MANAGER']), WorkflowController.toggleActive);
workflowRouter.post('/test', requireRole(['ORG_ADMIN', 'MANAGER']), WorkflowController.testTrigger);
