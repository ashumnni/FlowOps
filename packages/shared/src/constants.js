"use strict";
// Roles, Permissions Matrix, and Configuration Constants
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRIORITY_COLORS = exports.STATUS_COLORS = exports.PERMISSIONS = exports.ROLE_HIERARCHY = exports.ROLES = void 0;
exports.hasPermission = hasPermission;
exports.ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ORG_ADMIN: 'ORG_ADMIN',
    MANAGER: 'MANAGER',
    EMPLOYEE: 'EMPLOYEE',
};
exports.ROLE_HIERARCHY = {
    SUPER_ADMIN: 4,
    ORG_ADMIN: 3,
    MANAGER: 2,
    EMPLOYEE: 1,
};
exports.PERMISSIONS = {
    // Org & Settings
    ORG_UPDATE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    MEMBER_MANAGE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    AUDIT_LOG_VIEW: ['SUPER_ADMIN', 'ORG_ADMIN'],
    // Employees & Departments
    EMPLOYEE_CREATE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    EMPLOYEE_EDIT: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    EMPLOYEE_DELETE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    // Teams
    TEAM_MANAGE: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    // Projects
    PROJECT_CREATE: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    PROJECT_EDIT: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    PROJECT_DELETE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    // Tasks
    TASK_CREATE: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER', 'EMPLOYEE'],
    TASK_EDIT: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER', 'EMPLOYEE'],
    TASK_DELETE: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    // Workflows
    WORKFLOW_MANAGE: ['SUPER_ADMIN', 'ORG_ADMIN'],
    // Reports
    REPORT_VIEW: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
    REPORT_EXPORT: ['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER'],
};
function hasPermission(userRole, allowedRoles) {
    if (userRole === 'SUPER_ADMIN')
        return true;
    return allowedRoles.includes(userRole);
}
exports.STATUS_COLORS = {
    BACKLOG: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-700/50' },
    TODO: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-700/50' },
    IN_PROGRESS: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-700/50' },
    IN_REVIEW: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-700/50' },
    COMPLETED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-700/50' },
    CANCELLED: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-700/50' },
};
exports.PRIORITY_COLORS = {
    LOW: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-700/50' },
    MEDIUM: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-700/50' },
    HIGH: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-700/50' },
    URGENT: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-700/50' },
};
