import { z } from 'zod';

// Authentication Schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

// Organization Schemas
export const createOrganizationSchema = z.object({
  name: z.string().min(2, 'Organization name is required'),
  slug: z.string().min(2).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'MANAGER', 'EMPLOYEE']),
  departmentId: z.string().uuid().optional().nullable(),
  designation: z.string().optional().nullable(),
});

// Employee Schemas
export const employeeCreateSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  role: z.enum(['ORG_ADMIN', 'MANAGER', 'EMPLOYEE']).default('EMPLOYEE'),
  departmentId: z.string().uuid().optional().nullable(),
  designation: z.string().min(2, 'Designation is required'),
  managerId: z.string().uuid().optional().nullable(),
  employmentStatus: z.enum(['ACTIVE', 'ON_LEAVE', 'PROBATION', 'TERMINATED']).default('ACTIVE'),
  phoneNumber: z.string().optional(),
});

export const employeeUpdateSchema = employeeCreateSchema.partial();

// Team Schemas
export const teamCreateSchema = z.object({
  name: z.string().min(2, 'Team name is required'),
  description: z.string().optional(),
  leaderId: z.string().uuid().optional().nullable(),
  memberIds: z.array(z.string().uuid()).optional(),
});

export const teamUpdateSchema = teamCreateSchema.partial();

// Project Schemas
export const projectCreateSchema = z.object({
  name: z.string().min(2, 'Project name is required'),
  key: z.string().min(2).max(10).toUpperCase(),
  description: z.string().optional(),
  teamId: z.string().uuid().optional().nullable(),
  ownerId: z.string().uuid().optional().nullable(),
  startDate: z.string().datetime().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  budget: z.number().nonnegative().optional().nullable(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED']).default('ACTIVE'),
  health: z.enum(['ON_TRACK', 'AT_RISK', 'DELAYED']).default('ON_TRACK'),
});

export const projectUpdateSchema = projectCreateSchema.partial();

// Task Schemas
export const taskCreateSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  description: z.string().optional(),
  projectId: z.string().uuid(),
  status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'CANCELLED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: z.string().datetime().optional().nullable(),
  estimatedHours: z.number().nonnegative().optional().nullable(),
  actualHours: z.number().nonnegative().optional().nullable(),
  assigneeIds: z.array(z.string().uuid()).optional(),
  labelIds: z.array(z.string().uuid()).optional(),
  subtasks: z.array(z.string()).optional(),
});

export const taskUpdateSchema = taskCreateSchema.partial();

export const taskStatusUpdateSchema = z.object({
  status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'CANCELLED']),
  order: z.number().optional(),
});

// Comment Schema
export const commentCreateSchema = z.object({
  content: z.string().min(1, 'Comment content cannot be empty'),
});

// Subtask Schema
export const subtaskCreateSchema = z.object({
  title: z.string().min(1, 'Subtask title is required'),
});

// Workflow Schemas
export const workflowCreateSchema = z.object({
  name: z.string().min(2, 'Workflow name is required'),
  description: z.string().optional(),
  triggerEvent: z.enum([
    'TASK_STATUS_CHANGED',
    'TASK_CREATED',
    'TASK_ASSIGNED',
    'TASK_OVERDUE',
    'PROJECT_COMPLETED',
    'EMPLOYEE_INVITED',
  ]),
  conditions: z.array(
    z.object({
      field: z.string(),
      operator: z.enum(['equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'in']),
      value: z.any(),
    })
  ).default([]),
  actions: z.array(
    z.object({
      type: z.enum(['NOTIFY_USER', 'NOTIFY_MANAGER', 'CREATE_ACTIVITY_LOG', 'UPDATE_TASK_STATUS', 'SEND_WEBHOOK']),
      params: z.record(z.any()),
    })
  ).min(1, 'At least one action is required'),
  isActive: z.boolean().default(true),
});

export const workflowUpdateSchema = workflowCreateSchema.partial();
