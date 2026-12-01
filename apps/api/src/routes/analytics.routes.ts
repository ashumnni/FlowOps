import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';

export const analyticsRouter = Router();

analyticsRouter.use(authenticate, requireTenant);

analyticsRouter.get('/overview', AnalyticsController.getOverview);
analyticsRouter.get('/export', requireRole(['ORG_ADMIN', 'MANAGER']), AnalyticsController.exportReportCsv);
