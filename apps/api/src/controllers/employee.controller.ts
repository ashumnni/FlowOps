import { Request, Response } from 'express';
import argon2 from 'argon2';
import { prisma } from '@flowops/database';
import { logAuditEvent } from '../middleware/audit';

export class EmployeeController {
  static async list(req: Request, res: Response) {
    const { departmentId, status, search, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      organizationId: req.organizationId,
    };

    if (departmentId) {
      where.departmentId = departmentId as string;
    }

    if (status) {
      where.employmentStatus = status as any;
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { designation: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, members] = await Promise.all([
      prisma.organizationMembership.count({ where }),
      prisma.organizationMembership.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
              createdAt: true,
              _count: {
                select: { assignedTasks: true },
              },
            },
          },
          department: true,
        },
        skip,
        take: limitNum,
        orderBy: { joinedAt: 'desc' },
      }),
    ]);

    return res.json({
      success: true,
      data: members.map((m) => ({
        id: m.id,
        userId: m.user.id,
        name: m.user.name,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
        designation: m.designation || 'Specialist',
        department: m.department?.name || 'Unassigned',
        departmentId: m.departmentId,
        employmentStatus: m.employmentStatus,
        phoneNumber: m.phoneNumber || 'N/A',
        assignedTasksCount: m.user._count.assignedTasks,
        joinedAt: m.joinedAt,
      })),
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    const membership = await prisma.organizationMembership.findFirst({
      where: {
        id,
        organizationId: req.organizationId,
      },
      include: {
        user: {
          include: {
            assignedTasks: {
              include: {
                task: {
                  include: { project: true },
                },
              },
              take: 10,
            },
            teamMemberships: {
              include: { team: true },
            },
          },
        },
        department: true,
      },
    });

    if (!membership) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Employee not found' } });
    }

    return res.json({
      success: true,
      data: {
        id: membership.id,
        userId: membership.user.id,
        name: membership.user.name,
        email: membership.user.email,
        avatarUrl: membership.user.avatarUrl,
        role: membership.role,
        designation: membership.designation,
        department: membership.department?.name || 'Unassigned',
        departmentId: membership.departmentId,
        employmentStatus: membership.employmentStatus,
        phoneNumber: membership.phoneNumber,
        joinedAt: membership.joinedAt,
        teams: membership.user.teamMemberships.map((tm) => tm.team),
        assignedTasks: membership.user.assignedTasks.map((at) => ({
          id: at.task.id,
          title: at.task.title,
          status: at.task.status,
          priority: at.task.priority,
          dueDate: at.task.dueDate,
          projectName: at.task.project.name,
        })),
      },
    });
  }

  static async create(req: Request, res: Response) {
    const { name, email, role, departmentId, designation, phoneNumber, employmentStatus } = req.body;

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      const defaultPassword = await argon2.hash('TempPassword123!');
      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash: defaultPassword,
          avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`,
        },
      });
    }

    const existingMembership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId: req.organizationId!,
          userId: user.id,
        },
      },
    });

    if (existingMembership) {
      return res.status(400).json({
        success: false,
        error: { code: 'ALREADY_MEMBER', message: 'User is already registered with this organization' },
      });
    }

    const membership = await prisma.organizationMembership.create({
      data: {
        organizationId: req.organizationId!,
        userId: user.id,
        role: role || 'EMPLOYEE',
        departmentId: departmentId || null,
        designation: designation || 'Staff Member',
        phoneNumber: phoneNumber || null,
        employmentStatus: employmentStatus || 'ACTIVE',
      },
      include: {
        user: true,
        department: true,
      },
    });

    await logAuditEvent({
      organizationId: req.organizationId!,
      userId: req.user!.id,
      action: 'EMPLOYEE_ADDED',
      resource: 'EMPLOYEE',
      details: { email, name, role },
    });

    return res.status(201).json({
      success: true,
      data: {
        id: membership.id,
        userId: membership.user.id,
        name: membership.user.name,
        email: membership.user.email,
        role: membership.role,
        designation: membership.designation,
        department: membership.department?.name || 'Unassigned',
        employmentStatus: membership.employmentStatus,
      },
    });
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, role, departmentId, designation, phoneNumber, employmentStatus } = req.body;

    const membership = await prisma.organizationMembership.findFirst({
      where: { id, organizationId: req.organizationId },
    });

    if (!membership) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Employee not found' } });
    }

    if (name) {
      await prisma.user.update({
        where: { id: membership.userId },
        data: { name },
      });
    }

    const updated = await prisma.organizationMembership.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(departmentId !== undefined && { departmentId }),
        ...(designation && { designation }),
        ...(phoneNumber !== undefined && { phoneNumber }),
        ...(employmentStatus && { employmentStatus }),
      },
      include: { user: true, department: true },
    });

    return res.json({ success: true, data: updated });
  }

  static async exportCsv(req: Request, res: Response) {
    const members = await prisma.organizationMembership.findMany({
      where: { organizationId: req.organizationId },
      include: { user: true, department: true },
      orderBy: { joinedAt: 'asc' },
    });

    let csv = 'ID,Name,Email,Role,Designation,Department,Status,JoinedAt\n';
    for (const m of members) {
      const row = [
        m.id,
        `"${m.user.name.replace(/"/g, '""')}"`,
        m.user.email,
        m.role,
        `"${(m.designation || '').replace(/"/g, '""')}"`,
        `"${(m.department?.name || '').replace(/"/g, '""')}"`,
        m.employmentStatus,
        m.joinedAt.toISOString(),
      ];
      csv += row.join(',') + '\n';
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="flowops_employees.csv"');
    return res.send(csv);
  }

  static async bulkImport(req: Request, res: Response) {
    const { employees } = req.body; // array of { name, email, designation, role, departmentName }

    if (!Array.isArray(employees) || employees.length === 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PAYLOAD', message: 'Array of employees required' },
      });
    }

    let createdCount = 0;
    const defaultPassword = await argon2.hash('TempPassword123!');

    for (const item of employees) {
      if (!item.email || !item.name) continue;

      let user = await prisma.user.findUnique({ where: { email: item.email } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            name: item.name,
            email: item.email,
            passwordHash: defaultPassword,
          },
        });
      }

      const existing = await prisma.organizationMembership.findUnique({
        where: {
          organizationId_userId: {
            organizationId: req.organizationId!,
            userId: user.id,
          },
        },
      });

      if (!existing) {
        await prisma.organizationMembership.create({
          data: {
            organizationId: req.organizationId!,
            userId: user.id,
            role: item.role || 'EMPLOYEE',
            designation: item.designation || 'Staff',
            employmentStatus: 'ACTIVE',
          },
        });
        createdCount++;
      }
    }

    return res.json({
      success: true,
      data: { message: `Successfully imported ${createdCount} employees` },
    });
  }
}
