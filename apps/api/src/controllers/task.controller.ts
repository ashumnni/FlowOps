import { Request, Response } from 'express';
import { prisma } from '@flowops/database';
import { WorkflowEngineService } from '../services/workflowEngine.service';
import { emitToOrg, emitToUser } from '../sockets/socket';
import { logAuditEvent } from '../middleware/audit';

export class TaskController {
  static async list(req: Request, res: Response) {
    const {
      projectId,
      status,
      priority,
      assigneeId,
      view, // 'kanban' | 'list' | 'my-tasks' | 'overdue'
      search,
    } = req.query;

    const where: any = {
      organizationId: req.organizationId,
    };

    if (projectId) {
      where.projectId = projectId as string;
    }

    if (status) {
      where.status = status as any;
    }

    if (priority) {
      where.priority = priority as any;
    }

    if (assigneeId || view === 'my-tasks') {
      const targetUserId = (assigneeId as string) || req.user!.id;
      where.assignees = {
        some: { userId: targetUserId },
      };
    }

    if (view === 'overdue') {
      where.status = { not: 'COMPLETED' };
      where.dueDate = { lt: new Date() };
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        project: { select: { id: true, name: true, key: true } },
        creator: { select: { id: true, name: true, avatarUrl: true } },
        assignees: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true, email: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: { orderBy: { order: 'asc' } },
        _count: {
          select: { comments: true, attachments: true },
        },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    const formattedTasks = tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      order: t.order,
      dueDate: t.dueDate,
      estimatedHours: t.estimatedHours,
      actualHours: t.actualHours,
      project: t.project,
      creator: t.creator,
      assignees: t.assignees.map((a) => a.user),
      labels: t.labels.map((l) => l.label),
      subtasks: t.subtasks,
      commentsCount: t._count.comments,
      attachmentsCount: t._count.attachments,
      isOverdue: t.dueDate && t.status !== 'COMPLETED' && new Date(t.dueDate) < new Date(),
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    if (view === 'kanban') {
      const columns = {
        BACKLOG: formattedTasks.filter((t) => t.status === 'BACKLOG'),
        TODO: formattedTasks.filter((t) => t.status === 'TODO'),
        IN_PROGRESS: formattedTasks.filter((t) => t.status === 'IN_PROGRESS'),
        IN_REVIEW: formattedTasks.filter((t) => t.status === 'IN_REVIEW'),
        COMPLETED: formattedTasks.filter((t) => t.status === 'COMPLETED'),
        CANCELLED: formattedTasks.filter((t) => t.status === 'CANCELLED'),
      };
      return res.json({ success: true, data: columns });
    }

    return res.json({ success: true, data: formattedTasks });
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    const task = await prisma.task.findFirst({
      where: { id, organizationId: req.organizationId },
      include: {
        project: true,
        creator: { select: { id: true, name: true, avatarUrl: true, email: true } },
        assignees: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true, email: true } },
          },
        },
        labels: {
          include: { label: true },
        },
        subtasks: { orderBy: { order: 'asc' } },
        comments: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: {
          include: {
            uploadedBy: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!task) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } });
    }

    return res.json({
      success: true,
      data: {
        ...task,
        assignees: task.assignees.map((a) => a.user),
        labels: task.labels.map((l) => l.label),
      },
    });
  }

  static async create(req: Request, res: Response) {
    const {
      title,
      description,
      projectId,
      status = 'TODO',
      priority = 'MEDIUM',
      dueDate,
      estimatedHours,
      assigneeIds,
      labelIds,
      subtasks,
    } = req.body;

    const task = await prisma.$transaction(async (tx) => {
      const created = await tx.task.create({
        data: {
          organizationId: req.organizationId!,
          projectId,
          title,
          description,
          status,
          priority,
          dueDate: dueDate ? new Date(dueDate) : null,
          estimatedHours: estimatedHours ? parseFloat(estimatedHours) : null,
          creatorId: req.user!.id,
        },
      });

      if (assigneeIds && Array.isArray(assigneeIds)) {
        await tx.taskAssignee.createMany({
          data: assigneeIds.map((userId: string) => ({
            taskId: created.id,
            userId,
          })),
        });
      }

      if (labelIds && Array.isArray(labelIds)) {
        await tx.taskLabelAssignment.createMany({
          data: labelIds.map((labelId: string) => ({
            taskId: created.id,
            labelId,
          })),
        });
      }

      if (subtasks && Array.isArray(subtasks)) {
        await tx.subtask.createMany({
          data: subtasks.map((stTitle: string, index: number) => ({
            taskId: created.id,
            title: stTitle,
            order: index,
          })),
        });
      }

      return created;
    });

    // Notify assigned users
    if (assigneeIds && Array.isArray(assigneeIds)) {
      for (const uid of assigneeIds) {
        if (uid !== req.user!.id) {
          const notif = await prisma.notification.create({
            data: {
              organizationId: req.organizationId!,
              userId: uid,
              type: 'TASK_ASSIGNED',
              title: 'Task Assigned',
              message: `You were assigned to "${title}"`,
              link: `/tasks/${task.id}`,
            },
          });
          emitToUser(uid, 'notification:new', notif);
        }
      }
    }

    emitToOrg(req.organizationId!, 'task:created', task);

    // Trigger workflow engine
    await WorkflowEngineService.triggerEvent(
      req.organizationId!,
      'TASK_CREATED',
      {
        taskId: task.id,
        title: task.title,
        priority: task.priority,
        status: task.status,
        projectId: task.projectId,
        assigneeIds,
      },
      req.user!.id
    );

    return res.status(201).json({ success: true, data: task });
  }

  static async updateStatus(req: Request, res: Response) {
    const { id } = req.params;
    const { status, order } = req.body;

    const existingTask = await prisma.task.findFirst({
      where: { id, organizationId: req.organizationId },
      include: { assignees: true },
    });

    if (!existingTask) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } });
    }

    const oldStatus = existingTask.status;

    const updated = await prisma.task.update({
      where: { id },
      data: {
        status,
        ...(order !== undefined && { order: parseInt(order, 10) }),
      },
    });

    emitToOrg(req.organizationId!, 'task:status_changed', {
      taskId: id,
      from: oldStatus,
      to: status,
    });

    // Trigger workflow engine on status transition
    await WorkflowEngineService.triggerEvent(
      req.organizationId!,
      'TASK_STATUS_CHANGED',
      {
        taskId: id,
        title: updated.title,
        status,
        oldStatus,
        priority: updated.priority,
        projectId: updated.projectId,
      },
      req.user!.id
    );

    return res.json({ success: true, data: updated });
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { title, description, priority, dueDate, estimatedHours, actualHours, status } = req.body;

    const updated = await prisma.task.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(priority && { priority }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(estimatedHours !== undefined && { estimatedHours: estimatedHours ? parseFloat(estimatedHours) : null }),
        ...(actualHours !== undefined && { actualHours: actualHours ? parseFloat(actualHours) : null }),
        ...(status && { status }),
      },
    });

    emitToOrg(req.organizationId!, 'task:updated', updated);

    return res.json({ success: true, data: updated });
  }

  static async delete(req: Request, res: Response) {
    const { id } = req.params;

    await prisma.task.delete({ where: { id } });

    emitToOrg(req.organizationId!, 'task:deleted', { id });

    return res.json({ success: true, data: { message: 'Task deleted' } });
  }

  static async addComment(req: Request, res: Response) {
    const { id } = req.params;
    const { content } = req.body;

    const comment = await prisma.taskComment.create({
      data: {
        taskId: id,
        userId: req.user!.id,
        content,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    emitToOrg(req.organizationId!, 'task:comment_added', { taskId: id, comment });

    return res.status(201).json({ success: true, data: comment });
  }

  static async addSubtask(req: Request, res: Response) {
    const { id } = req.params;
    const { title } = req.body;

    const subtask = await prisma.subtask.create({
      data: {
        taskId: id,
        title,
      },
    });

    return res.status(201).json({ success: true, data: subtask });
  }

  static async toggleSubtask(req: Request, res: Response) {
    const { subtaskId } = req.params;

    const current = await prisma.subtask.findUnique({ where: { id: subtaskId } });
    if (!current) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Subtask not found' } });
    }

    const updated = await prisma.subtask.update({
      where: { id: subtaskId },
      data: {
        isCompleted: !current.isCompleted,
        completedAt: !current.isCompleted ? new Date() : null,
      },
    });

    return res.json({ success: true, data: updated });
  }
}
