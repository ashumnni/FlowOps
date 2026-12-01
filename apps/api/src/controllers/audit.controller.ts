import { Request, Response } from 'express';
import { prisma } from '@flowops/database';

export class AuditController {
  static async list(req: Request, res: Response) {
    const logs = await prisma.auditLog.findMany({
      where: { organizationId: req.organizationId },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return res.json({ success: true, data: logs });
  }
}
