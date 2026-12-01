import { Request, Response } from 'express';
import { prisma } from '@flowops/database';
import { logAuditEvent } from '../middleware/audit';

export class ProjectController {
  static async list(req: Request, res: Response) {
    const { status, teamId, search } = req.query;

    const where: any = {
      organizationId: req.organizationId,
    };

    if (status) {
      where.status = status as any;
    }

    if (teamId) {
      where.teamId = teamId as string;
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { key: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        team: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        milestones: true,
        _count: {
          select: { tasks: true, members: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const enriched = await Promise.all(
      projects.map(async (p) => {
        const [completedTasks, overdueTasks] = await Promise.all([
          prisma.task.count({ where: { projectId: p.id, status: 'COMPLETED' } }),
          prisma.task.count({
            where: {
              projectId: p.id,
              status: { not: 'COMPLETED' },
              dueDate: { lt: new Date() },
            },
          }),
        ]);

        const totalTasks = p._count.tasks;
        const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          id: p.id,
          name: p.name,
          key: p.key,
          description: p.description,
          status: p.status,
          health: p.health,
          team: p.team,
          owner: p.owner,
          startDate: p.startDate,
          dueDate: p.dueDate,
          budget: p.budget,
          totalTasks,
          completedTasks,
          overdueTasks,
          progressPercentage,
          milestonesCount: p.milestones.length,
          completedMilestones: p.milestones.filter((m) => m.isCompleted).length,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        };
      })
    );

    return res.json({ success: true, data: enriched });
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    const project = await prisma.project.findFirst({
      where: { id, organizationId: req.organizationId },
      include: {
        team: true,
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        milestones: { orderBy: { dueDate: 'asc' } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatarUrl: true } },
          },
        },
        tasks: {
          include: {
            assignees: { include: { user: true } },
            labels: { include: { label: true } },
            subtasks: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } });
    }

    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter((t) => t.status === 'COMPLETED').length;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return res.json({
      success: true,
      data: {
        ...project,
        totalTasks,
        completedTasks,
        progressPercentage,
      },
    });
  }

  static async create(req: Request, res: Response) {
    const { name, key, description, teamId, ownerId, startDate, dueDate, budget, status, health } = req.body;

    const project = await prisma.project.create({
      data: {
        organizationId: req.organizationId!,
        name,
        key: key.toUpperCase(),
        description,
        teamId: teamId || null,
        ownerId: ownerId || req.user!.id,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        budget: budget ? parseFloat(budget) : null,
        status: status || 'ACTIVE',
        health: health || 'ON_TRACK',
      },
    });

    await logAuditEvent({
      organizationId: req.organizationId!,
      userId: req.user!.id,
      action: 'PROJECT_CREATED',
      resource: 'PROJECT',
      details: { projectId: project.id, key: project.key, name: project.name },
    });

    return res.status(201).json({ success: true, data: project });
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, description, teamId, ownerId, startDate, dueDate, budget, status, health } = req.body;

    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(teamId !== undefined && { teamId }),
        ...(ownerId !== undefined && { ownerId }),
        ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(budget !== undefined && { budget: budget ? parseFloat(budget) : null }),
        ...(status && { status }),
        ...(health && { health }),
      },
    });

    return res.json({ success: true, data: updated });
  }

  static async archive(req: Request, res: Response) {
    const { id } = req.params;

    const project = await prisma.project.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });

    return res.json({ success: true, data: project });
  }
}
