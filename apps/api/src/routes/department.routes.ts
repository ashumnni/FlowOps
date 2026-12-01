import { Router, Request, Response } from 'express';
import { prisma } from '@flowops/database';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';

export const departmentRouter = Router();

departmentRouter.use(authenticate, requireTenant);

departmentRouter.get('/', async (req: Request, res: Response) => {
  const departments = await prisma.department.findMany({
    where: { organizationId: req.organizationId },
    include: {
      _count: { select: { members: true } },
    },
    orderBy: { name: 'asc' },
  });
  return res.json({ success: true, data: departments });
});

departmentRouter.post('/', requireRole(['ORG_ADMIN']), async (req: Request, res: Response) => {
  const { name, description } = req.body;
  const dept = await prisma.department.create({
    data: {
      organizationId: req.organizationId!,
      name,
      description,
    },
  });
  return res.status(201).json({ success: true, data: dept });
});
