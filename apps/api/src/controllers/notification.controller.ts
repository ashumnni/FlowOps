import { Request, Response } from 'express';
import { prisma } from '@flowops/database';

export class NotificationController {
  static async list(req: Request, res: Response) {
    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.user!.id,
        organizationId: req.organizationId,
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });

    const unreadCount = await prisma.notification.count({
      where: {
        userId: req.user!.id,
        organizationId: req.organizationId,
        isRead: false,
      },
    });

    return res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
      },
    });
  }

  static async markAsRead(req: Request, res: Response) {
    const { id } = req.params;

    const notif = await prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });

    return res.json({ success: true, data: notif });
  }

  static async markAllAsRead(req: Request, res: Response) {
    await prisma.notification.updateMany({
      where: {
        userId: req.user!.id,
        organizationId: req.organizationId,
        isRead: false,
      },
      data: { isRead: true, readAt: new Date() },
    });

    return res.json({ success: true, data: { message: 'All notifications marked as read' } });
  }
}
