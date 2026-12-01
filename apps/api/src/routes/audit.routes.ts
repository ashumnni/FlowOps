import { Router } from 'express';
import { AuditController } from '../controllers/audit.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';

export const auditRouter = Router();

auditRouter.use(authenticate, requireTenant, requireRole(['ORG_ADMIN']));

auditRouter.get('/', AuditController.list);
