import { Request, Response, NextFunction } from 'express';
import { prisma } from '@flowops/database';

export async function requireTenant(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    const orgIdHeader = req.headers['x-organization-id'] as string;
    const orgId = orgIdHeader || (req.query.organizationId as string) || (req.body && req.body.organizationId);

    if (!orgId) {
      // Find the user's default first active organization membership
      const defaultMembership = await prisma.organizationMembership.findFirst({
        where: { userId: req.user.id },
        include: { organization: true },
      });

      if (!defaultMembership) {
        return res.status(403).json({
          success: false,
          error: { code: 'NO_ORGANIZATION', message: 'User does not belong to any organization' },
        });
      }

      req.organizationId = defaultMembership.organizationId;
      req.membership = {
        role: req.user.isSuperAdmin ? 'SUPER_ADMIN' : defaultMembership.role,
        departmentId: defaultMembership.departmentId,
        designation: defaultMembership.designation,
      };
      return next();
    }

    // Verify user belongs to requested organization (or is global Super Admin)
    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: req.user.id,
        },
      },
    });

    if (!membership && !req.user.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        error: { code: 'TENANT_FORBIDDEN', message: 'Access denied: You are not a member of this organization' },
      });
    }

    req.organizationId = orgId;
    req.membership = {
      role: req.user.isSuperAdmin ? 'SUPER_ADMIN' : membership!.role,
      departmentId: membership?.departmentId,
      designation: membership?.designation,
    };

    next();
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'TENANT_ERROR', message: 'Failed to verify organization context' },
    });
  }
}
