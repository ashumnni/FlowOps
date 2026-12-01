import { Router } from 'express';
import { EmployeeController } from '../controllers/employee.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { employeeCreateSchema } from '@flowops/shared';

export const employeeRouter = Router();

employeeRouter.use(authenticate, requireTenant);

employeeRouter.get('/', EmployeeController.list);
employeeRouter.get('/export', EmployeeController.exportCsv);
employeeRouter.get('/:id', EmployeeController.getById);
employeeRouter.post('/', requireRole(['ORG_ADMIN', 'MANAGER']), validateBody(employeeCreateSchema), EmployeeController.create);
employeeRouter.patch('/:id', requireRole(['ORG_ADMIN', 'MANAGER']), EmployeeController.update);
employeeRouter.post('/bulk-import', requireRole(['ORG_ADMIN']), EmployeeController.bulkImport);
