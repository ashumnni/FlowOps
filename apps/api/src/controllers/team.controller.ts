import { Request, Response } from 'express';
import { prisma } from '@flowops/database';

export class TeamController {
  static async list(req: Request, res: Response) {
    const teams = await prisma.team.findMany({
      where: { organizationId: req.organizationId },
      include: {
        leader: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
          },
        },
        projects: {
          select: { id: true, name: true, status: true, key: true },
        },
        _count: {
          select: { members: true, projects: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate workload per team based on pending tasks in team's projects
    const enriched = await Promise.all(
      teams.map(async (t) => {
        const projectIds = t.projects.map((p) => p.id);
        const [totalTasks, completedTasks] = await Promise.all([
          prisma.task.count({ where: { projectId: { in: projectIds } } }),
          prisma.task.count({ where: { projectId: { in: projectIds }, status: 'COMPLETED' } }),
        ]);

        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;
        const workloadScore = Math.min(100, Math.round(totalTasks * 12));

        return {
          id: t.id,
          name: t.name,
          description: t.description,
          leader: t.leader,
          memberCount: t._count.members,
          projectCount: t._count.projects,
          projects: t.projects,
          members: t.members.map((m) => m.user),
          workloadScore,
          completionRate,
          createdAt: t.createdAt,
        };
      })
    );

    return res.json({ success: true, data: enriched });
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    const team = await prisma.team.findFirst({
      where: { id, organizationId: req.organizationId },
      include: {
        leader: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
          },
        },
        projects: {
          include: {
            _count: { select: { tasks: true } },
          },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Team not found' } });
    }

    return res.json({ success: true, data: team });
  }

  static async create(req: Request, res: Response) {
    const { name, description, leaderId, memberIds } = req.body;

    const team = await prisma.$transaction(async (tx) => {
      const created = await tx.team.create({
        data: {
          organizationId: req.organizationId!,
          name,
          description,
          leaderId: leaderId || null,
        },
      });

      if (memberIds && Array.isArray(memberIds) && memberIds.length > 0) {
        await tx.teamMembership.createMany({
          data: memberIds.map((userId: string) => ({
            teamId: created.id,
            userId,
            role: userId === leaderId ? 'LEADER' : 'MEMBER',
          })),
        });
      }

      return created;
    });

    return res.status(201).json({ success: true, data: team });
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, description, leaderId } = req.body;

    const team = await prisma.team.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(leaderId !== undefined && { leaderId }),
      },
    });

    return res.json({ success: true, data: team });
  }

  static async delete(req: Request, res: Response) {
    const { id } = req.params;

    await prisma.team.delete({
      where: { id },
    });

    return res.json({ success: true, data: { message: 'Team deleted' } });
  }
}
