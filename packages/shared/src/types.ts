// Shared Data Types and Enums for FlowOps

export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'MANAGER' | 'EMPLOYEE';

export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'PROBATION' | 'TERMINATED';

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';

export type ProjectHealth = 'ON_TRACK' | 'AT_RISK' | 'DELAYED';

export type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELLED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_UPDATED'
  | 'NEW_COMMENT'
  | 'PROJECT_INVITATION'
  | 'DEADLINE_REMINDER'
  | 'WORKFLOW_EXECUTION'
  | 'TEAM_ANNOUNCEMENT';

export type WorkflowTrigger =
  | 'TASK_STATUS_CHANGED'
  | 'TASK_CREATED'
  | 'TASK_ASSIGNED'
  | 'TASK_OVERDUE'
  | 'PROJECT_COMPLETED'
  | 'EMPLOYEE_INVITED';

export type WorkflowActionType =
  | 'NOTIFY_USER'
  | 'NOTIFY_MANAGER'
  | 'CREATE_ACTIVITY_LOG'
  | 'UPDATE_TASK_STATUS'
  | 'SEND_WEBHOOK';

export interface WorkflowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'in';
  value: any;
}

export interface WorkflowAction {
  type: WorkflowActionType;
  params: Record<string, any>;
}

// User Profile & Org
export interface UserSession {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  role: Role;
  organizationId: string;
  organizationName: string;
}

// Standard API Response Envelope
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Metric Data Definitions
export interface DashboardKPIs {
  totalEmployees: number;
  activeProjects: number;
  pendingTasks: number;
  completedTasks: number;
  overdueTasks: number;
  taskCompletionRate: number; // percentage (0-100)
  teamProductivityScore: number; // calculated score
  activeWorkflows: number;
}
