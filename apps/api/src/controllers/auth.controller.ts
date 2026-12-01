import { Request, Response } from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { prisma } from '@flowops/database';
import { env } from '../config/env';
import { logAuditEvent } from '../middleware/audit';

export class AuthController {
  static async register(req: Request, res: Response) {
    const { name, email, password, organizationName } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: 'EMAIL_IN_USE', message: 'An account with this email already exists' },
      });
    }

    const passwordHash = await argon2.hash(password);

    // Create user, organization, and assign SUPER_ADMIN / ORG_ADMIN
    const slug = organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          isSuperAdmin: false,
        },
      });

      const organization = await tx.organization.create({
        data: {
          name: organizationName,
          slug,
          plan: 'GROWTH',
        },
      });

      const membership = await tx.organizationMembership.create({
        data: {
          organizationId: organization.id,
          userId: user.id,
          role: 'ORG_ADMIN',
          designation: 'Founder / Operations Lead',
        },
      });

      // Create default Engineering & Operations departments
      await tx.department.createMany({
        data: [
          { organizationId: organization.id, name: 'Operations', description: 'Core Operations' },
          { organizationId: organization.id, name: 'Engineering', description: 'Software Development' },
        ],
      });

      return { user, organization, membership };
    });

    const token = jwt.sign({ userId: result.user.id }, env.JWT_SECRET, { expiresIn: '1d' });

    res.cookie('flowops_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.membership.role,
        },
        organization: {
          id: result.organization.id,
          name: result.organization.name,
          slug: result.organization.slug,
        },
      },
    });
  }

  static async login(req: Request, res: Response) {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    const isValid = await argon2.verify(user.passwordHash, password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    const primaryMembership = user.memberships[0];
    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, { expiresIn: '1d' });

    res.cookie('flowops_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    if (primaryMembership) {
      await logAuditEvent({
        organizationId: primaryMembership.organizationId,
        userId: user.id,
        action: 'USER_LOGIN',
        resource: 'AUTH',
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
    }

    return res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatarUrl: user.avatarUrl,
          isSuperAdmin: user.isSuperAdmin,
          role: user.isSuperAdmin ? 'SUPER_ADMIN' : primaryMembership?.role || 'EMPLOYEE',
        },
        organization: primaryMembership ? primaryMembership.organization : null,
        memberships: user.memberships.map((m) => ({
          organizationId: m.organizationId,
          name: m.organization.name,
          role: m.role,
        })),
      },
    });
  }

  static async me(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        memberships: {
          include: { organization: true, department: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
    }

    const activeOrgId = req.headers['x-organization-id'] || user.memberships[0]?.organizationId;
    const currentMembership = user.memberships.find((m) => m.organizationId === activeOrgId) || user.memberships[0];

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatarUrl: user.avatarUrl,
          isSuperAdmin: user.isSuperAdmin,
          role: user.isSuperAdmin ? 'SUPER_ADMIN' : currentMembership?.role || 'EMPLOYEE',
          designation: currentMembership?.designation,
          department: currentMembership?.department?.name,
        },
        organization: currentMembership ? currentMembership.organization : null,
        organizations: user.memberships.map((m) => ({
          id: m.organization.id,
          name: m.organization.name,
          slug: m.organization.slug,
          role: m.role,
        })),
      },
    });
  }

  static async logout(req: Request, res: Response) {
    res.clearCookie('flowops_token');
    return res.json({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  }
}
