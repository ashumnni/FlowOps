import { hasPermission, PERMISSIONS } from '@flowops/shared';

describe('RBAC & Permission Tests', () => {
  it('should grant SUPER_ADMIN full access to all resources', () => {
    expect(hasPermission('SUPER_ADMIN', PERMISSIONS.ORG_UPDATE)).toBe(true);
    expect(hasPermission('SUPER_ADMIN', PERMISSIONS.MEMBER_MANAGE)).toBe(true);
    expect(hasPermission('SUPER_ADMIN', PERMISSIONS.WORKFLOW_MANAGE)).toBe(true);
  });

  it('should grant ORG_ADMIN access to organization settings and member management', () => {
    expect(hasPermission('ORG_ADMIN', PERMISSIONS.ORG_UPDATE)).toBe(true);
    expect(hasPermission('ORG_ADMIN', PERMISSIONS.MEMBER_MANAGE)).toBe(true);
    expect(hasPermission('ORG_ADMIN', PERMISSIONS.EMPLOYEE_CREATE)).toBe(true);
  });

  it('should deny EMPLOYEE access to organization settings and workflow management', () => {
    expect(hasPermission('EMPLOYEE', PERMISSIONS.ORG_UPDATE)).toBe(false);
    expect(hasPermission('EMPLOYEE', PERMISSIONS.MEMBER_MANAGE)).toBe(false);
    expect(hasPermission('EMPLOYEE', PERMISSIONS.WORKFLOW_MANAGE)).toBe(false);
  });

  it('should allow EMPLOYEE to create and edit tasks', () => {
    expect(hasPermission('EMPLOYEE', PERMISSIONS.TASK_CREATE)).toBe(true);
    expect(hasPermission('EMPLOYEE', PERMISSIONS.TASK_EDIT)).toBe(true);
  });

  it('should deny EMPLOYEE from deleting tasks', () => {
    expect(hasPermission('EMPLOYEE', PERMISSIONS.TASK_DELETE)).toBe(false);
  });
});
