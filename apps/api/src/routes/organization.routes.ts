import { Router } from 'express';
import { OrganizationController } from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { inviteMemberSchema } from '@flowops/shared';

export const organizationRouter = Router();

organizationRouter.use(authenticate);

// User's accessible organizations
organizationRouter.get('/', OrganizationController.listUserOrgs);

// Context scoped to specific organization
organizationRouter.use(requireTenant);

organizationRouter.get('/current', OrganizationController.getById);
organizationRouter.patch('/current', requireRole(['ORG_ADMIN']), OrganizationController.update);
organizationRouter.get('/members', OrganizationController.listMembers);
organizationRouter.post(
  '/members/invite',
  requireRole(['ORG_ADMIN']),
  validateBody(inviteMemberSchema),
  OrganizationController.inviteMember
);
organizationRouter.patch('/members/:membershipId', requireRole(['ORG_ADMIN']), OrganizationController.updateMemberRole);
organizationRouter.delete('/members/:membershipId', requireRole(['ORG_ADMIN']), OrganizationController.removeMember);
