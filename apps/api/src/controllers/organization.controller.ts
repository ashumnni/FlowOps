import { Request, Response } from 'express';
import { prisma } from '@flowops/database';
import crypto from 'crypto';
import { logAuditEvent } from '../middleware/audit';

export class OrganizationController {
  static async listUserOrgs(req: Request, res: Response) {
    const memberships = await prisma.organizationMembership.findMany({
      where: { userId: req.user!.id },
      include: { organization: true },
    });

    return res.json({
      success: true,
      data: memberships.map((m) => ({
        ...m.organization,
        role: m.role,
        designation: m.designation,
      })),
    });
  }

  static async getById(req: Request, res: Response) {
    const org = await prisma.organization.findUnique({
      where: { id: req.organizationId },
      include: {
        departments: true,
        _count: {
          select: {
            memberships: true,
            teams: true,
            projects: true,
            tasks: true,
          },
        },
      },
    });

    if (!org) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Organization not found' } });
    }

    return res.json({ success: true, data: org });
  }

  static async update(req: Request, res: Response) {
    const { name, logoUrl, settings } = req.body;

    const org = await prisma.organization.update({
      where: { id: req.organizationId },
      data: {
        ...(name && { name }),
        ...(logoUrl && { logoUrl }),
        ...(settings && { settings }),
      },
    });

    await logAuditEvent({
      organizationId: req.organizationId!,
      userId: req.user!.id,
      action: 'ORGANIZATION_UPDATED',
      resource: 'ORGANIZATION',
      details: { name, logoUrl },
    });

    return res.json({ success: true, data: org });
  }

  static async listMembers(req: Request, res: Response) {
    const members = await prisma.organizationMembership.findMany({
      where: { organizationId: req.organizationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            createdAt: true,
          },
        },
        department: true,
      },
      orderBy: { joinedAt: 'asc' },
    });

    return res.json({
      success: true,
      data: members.map((m) => ({
        id: m.id,
        userId: m.user.id,
        name: m.user.name,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
        designation: m.designation,
        department: m.department?.name || null,
        departmentId: m.departmentId,
        employmentStatus: m.employmentStatus,
        joinedAt: m.joinedAt,
      })),
    });
  }

  static async inviteMember(req: Request, res: Response) {
    const { email, role, departmentId, designation } = req.body;

    // Check if user already in org
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const member = await prisma.organizationMembership.findUnique({
        where: {
          organizationId_userId: {
            organizationId: req.organizationId!,
            userId: existingUser.id,
          },
        },
      });
      if (member) {
        return res.status(400).json({
          success: false,
          error: { code: 'ALREADY_MEMBER', message: 'User is already a member of this organization' },
        });
      }
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = await prisma.invitation.create({
      data: {
        organizationId: req.organizationId!,
        email,
        role: role || 'EMPLOYEE',
        token,
        expiresAt,
        invitedById: req.user!.id,
      },
    });

    await logAuditEvent({
      organizationId: req.organizationId!,
      userId: req.user!.id,
      action: 'MEMBER_INVITED',
      resource: 'INVITATION',
      details: { email, role },
    });

    return res.status(201).json({
      success: true,
      data: {
        invitation,
        inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${token}`,
      },
    });
  }

  static async updateMemberRole(req: Request, res: Response) {
    const { membershipId } = req.params;
    const { role, departmentId, designation } = req.body;

    const updated = await prisma.organizationMembership.update({
      where: { id: membershipId },
      data: {
        ...(role && { role }),
        ...(departmentId !== undefined && { departmentId }),
        ...(designation !== undefined && { designation }),
      },
    });

    return res.json({ success: true, data: updated });
  }

  static async removeMember(req: Request, res: Response) {
    const { membershipId } = req.params;

    await prisma.organizationMembership.delete({
      where: { id: membershipId },
    });

    return res.json({ success: true, data: { message: 'Member removed from organization' } });
  }
}
