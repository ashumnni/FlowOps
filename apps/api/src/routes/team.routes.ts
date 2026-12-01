import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { teamCreateSchema } from '@flowops/shared';

export const teamRouter = Router();

teamRouter.use(authenticate, requireTenant);

teamRouter.get('/', TeamController.list);
teamRouter.get('/:id', TeamController.getById);
teamRouter.post('/', requireRole(['ORG_ADMIN', 'MANAGER']), validateBody(teamCreateSchema), TeamController.create);
teamRouter.patch('/:id', requireRole(['ORG_ADMIN', 'MANAGER']), TeamController.update);
teamRouter.delete('/:id', requireRole(['ORG_ADMIN']), TeamController.delete);
