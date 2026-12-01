"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowUpdateSchema = exports.workflowCreateSchema = exports.subtaskCreateSchema = exports.commentCreateSchema = exports.taskStatusUpdateSchema = exports.taskUpdateSchema = exports.taskCreateSchema = exports.projectUpdateSchema = exports.projectCreateSchema = exports.teamUpdateSchema = exports.teamCreateSchema = exports.employeeUpdateSchema = exports.employeeCreateSchema = exports.inviteMemberSchema = exports.createOrganizationSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// Authentication Schemas
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    organizationName: zod_1.z.string().min(2, 'Organization name must be at least 2 characters'),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Token is required'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
});
// Organization Schemas
exports.createOrganizationSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Organization name is required'),
    slug: zod_1.z.string().min(2).optional(),
});
exports.inviteMemberSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    role: zod_1.z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER', 'EMPLOYEE']),
    departmentId: zod_1.z.string().uuid().optional().nullable(),
    designation: zod_1.z.string().optional().nullable(),
});
// Employee Schemas
exports.employeeCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Full name is required'),
    email: zod_1.z.string().email('Valid email is required'),
    role: zod_1.z.enum(['ORG_ADMIN', 'MANAGER', 'EMPLOYEE']).default('EMPLOYEE'),
    departmentId: zod_1.z.string().uuid().optional().nullable(),
    designation: zod_1.z.string().min(2, 'Designation is required'),
    managerId: zod_1.z.string().uuid().optional().nullable(),
    employmentStatus: zod_1.z.enum(['ACTIVE', 'ON_LEAVE', 'PROBATION', 'TERMINATED']).default('ACTIVE'),
    phoneNumber: zod_1.z.string().optional(),
});
exports.employeeUpdateSchema = exports.employeeCreateSchema.partial();
// Team Schemas
exports.teamCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Team name is required'),
    description: zod_1.z.string().optional(),
    leaderId: zod_1.z.string().uuid().optional().nullable(),
    memberIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
exports.teamUpdateSchema = exports.teamCreateSchema.partial();
// Project Schemas
exports.projectCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Project name is required'),
    key: zod_1.z.string().min(2).max(10).toUpperCase(),
    description: zod_1.z.string().optional(),
    teamId: zod_1.z.string().uuid().optional().nullable(),
    ownerId: zod_1.z.string().uuid().optional().nullable(),
    startDate: zod_1.z.string().datetime().optional().nullable(),
    dueDate: zod_1.z.string().datetime().optional().nullable(),
    budget: zod_1.z.number().nonnegative().optional().nullable(),
    status: zod_1.z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED']).default('ACTIVE'),
    health: zod_1.z.enum(['ON_TRACK', 'AT_RISK', 'DELAYED']).default('ON_TRACK'),
});
exports.projectUpdateSchema = exports.projectCreateSchema.partial();
// Task Schemas
exports.taskCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Task title is required'),
    description: zod_1.z.string().optional(),
    projectId: zod_1.z.string().uuid(),
    status: zod_1.z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'CANCELLED']).default('TODO'),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
    dueDate: zod_1.z.string().datetime().optional().nullable(),
    estimatedHours: zod_1.z.number().nonnegative().optional().nullable(),
    actualHours: zod_1.z.number().nonnegative().optional().nullable(),
    assigneeIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    labelIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    subtasks: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.taskUpdateSchema = exports.taskCreateSchema.partial();
exports.taskStatusUpdateSchema = zod_1.z.object({
    status: zod_1.z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'CANCELLED']),
    order: zod_1.z.number().optional(),
});
// Comment Schema
exports.commentCreateSchema = zod_1.z.object({
    content: zod_1.z.string().min(1, 'Comment content cannot be empty'),
});
// Subtask Schema
exports.subtaskCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Subtask title is required'),
});
// Workflow Schemas
exports.workflowCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Workflow name is required'),
    description: zod_1.z.string().optional(),
    triggerEvent: zod_1.z.enum([
        'TASK_STATUS_CHANGED',
        'TASK_CREATED',
        'TASK_ASSIGNED',
        'TASK_OVERDUE',
        'PROJECT_COMPLETED',
        'EMPLOYEE_INVITED',
    ]),
    conditions: zod_1.z.array(zod_1.z.object({
        field: zod_1.z.string(),
        operator: zod_1.z.enum(['equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'in']),
        value: zod_1.z.any(),
    })).default([]),
    actions: zod_1.z.array(zod_1.z.object({
        type: zod_1.z.enum(['NOTIFY_USER', 'NOTIFY_MANAGER', 'CREATE_ACTIVITY_LOG', 'UPDATE_TASK_STATUS', 'SEND_WEBHOOK']),
        params: zod_1.z.record(zod_1.z.any()),
    })).min(1, 'At least one action is required'),
    isActive: zod_1.z.boolean().default(true),
});
exports.workflowUpdateSchema = exports.workflowCreateSchema.partial();
