import { Request, Response } from 'express';
import { prisma } from '@flowops/database';

export class SearchController {
  static async globalSearch(req: Request, res: Response) {
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.trim().length === 0) {
      return res.json({
        success: true,
        data: { employees: [], teams: [], projects: [], tasks: [] },
      });
    }

    const query = q.trim();
    const orgId = req.organizationId!;

    const [employees, teams, projects, tasks] = await Promise.all([
      prisma.organizationMembership.findMany({
        where: {
          organizationId: orgId,
          OR: [
            { user: { name: { contains: query, mode: 'insensitive' } } },
            { user: { email: { contains: query, mode: 'insensitive' } } },
            { designation: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: { user: true, department: true },
        take: 5,
      }),
      prisma.team.findMany({
        where: {
          organizationId: orgId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: 5,
      }),
      prisma.project.findMany({
        where: {
          organizationId: orgId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { key: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: 5,
      }),
      prisma.task.findMany({
        where: {
          organizationId: orgId,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: { project: true },
        take: 8,
      }),
    ]);

    return res.json({
      success: true,
      data: {
        employees: employees.map((e) => ({
          id: e.id,
          name: e.user.name,
          email: e.user.email,
          designation: e.designation,
          department: e.department?.name,
          avatarUrl: e.user.avatarUrl,
        })),
        teams: teams.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description,
        })),
        projects: projects.map((p) => ({
          id: p.id,
          name: p.name,
          key: p.key,
          status: p.status,
          health: p.health,
        })),
        tasks: tasks.map((t) => ({
          id: t.id,
          title: t.title,
          status: t.status,
          priority: t.priority,
          projectName: t.project.name,
        })),
      },
    });
  }
}
