import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { projectCreateSchema } from '@flowops/shared';

export const projectRouter = Router();

projectRouter.use(authenticate, requireTenant);

projectRouter.get('/', ProjectController.list);
projectRouter.get('/:id', ProjectController.getById);
projectRouter.post('/', requireRole(['ORG_ADMIN', 'MANAGER']), validateBody(projectCreateSchema), ProjectController.create);
projectRouter.patch('/:id', requireRole(['ORG_ADMIN', 'MANAGER']), ProjectController.update);
projectRouter.post('/:id/archive', requireRole(['ORG_ADMIN']), ProjectController.archive);
