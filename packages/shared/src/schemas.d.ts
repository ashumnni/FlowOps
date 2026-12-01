import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    organizationName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
    organizationName: string;
}, {
    name: string;
    email: string;
    password: string;
    organizationName: string;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    token: string;
}, {
    password: string;
    token: string;
}>;
export declare const createOrganizationSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug?: string | undefined;
}, {
    name: string;
    slug?: string | undefined;
}>;
export declare const inviteMemberSchema: z.ZodObject<{
    email: z.ZodString;
    role: z.ZodEnum<["SUPER_ADMIN", "ORG_ADMIN", "MANAGER", "EMPLOYEE"]>;
    departmentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    designation: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    email: string;
    role: "SUPER_ADMIN" | "ORG_ADMIN" | "MANAGER" | "EMPLOYEE";
    departmentId?: string | null | undefined;
    designation?: string | null | undefined;
}, {
    email: string;
    role: "SUPER_ADMIN" | "ORG_ADMIN" | "MANAGER" | "EMPLOYEE";
    departmentId?: string | null | undefined;
    designation?: string | null | undefined;
}>;
export declare const employeeCreateSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    role: z.ZodDefault<z.ZodEnum<["ORG_ADMIN", "MANAGER", "EMPLOYEE"]>>;
    departmentId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    designation: z.ZodString;
    managerId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    employmentStatus: z.ZodDefault<z.ZodEnum<["ACTIVE", "ON_LEAVE", "PROBATION", "TERMINATED"]>>;
    phoneNumber: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    role: "ORG_ADMIN" | "MANAGER" | "EMPLOYEE";
    designation: string;
    employmentStatus: "ACTIVE" | "ON_LEAVE" | "PROBATION" | "TERMINATED";
    departmentId?: string | null | undefined;
    managerId?: string | null | undefined;
    phoneNumber?: string | undefined;
}, {
    name: string;
    email: string;
    designation: string;
    role?: "ORG_ADMIN" | "MANAGER" | "EMPLOYEE" | undefined;
    departmentId?: string | null | undefined;
    managerId?: string | null | undefined;
    employmentStatus?: "ACTIVE" | "ON_LEAVE" | "PROBATION" | "TERMINATED" | undefined;
    phoneNumber?: string | undefined;
}>;
export declare const employeeUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodDefault<z.ZodEnum<["ORG_ADMIN", "MANAGER", "EMPLOYEE"]>>>;
    departmentId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    designation: z.ZodOptional<z.ZodString>;
    managerId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    employmentStatus: z.ZodOptional<z.ZodDefault<z.ZodEnum<["ACTIVE", "ON_LEAVE", "PROBATION", "TERMINATED"]>>>;
    phoneNumber: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    email?: string | undefined;
    role?: "ORG_ADMIN" | "MANAGER" | "EMPLOYEE" | undefined;
    departmentId?: string | null | undefined;
    designation?: string | undefined;
    managerId?: string | null | undefined;
    employmentStatus?: "ACTIVE" | "ON_LEAVE" | "PROBATION" | "TERMINATED" | undefined;
    phoneNumber?: string | undefined;
}, {
    name?: string | undefined;
    email?: string | undefined;
    role?: "ORG_ADMIN" | "MANAGER" | "EMPLOYEE" | undefined;
    departmentId?: string | null | undefined;
    designation?: string | undefined;
    managerId?: string | null | undefined;
    employmentStatus?: "ACTIVE" | "ON_LEAVE" | "PROBATION" | "TERMINATED" | undefined;
    phoneNumber?: string | undefined;
}>;
export declare const teamCreateSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    leaderId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    memberIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description?: string | undefined;
    leaderId?: string | null | undefined;
    memberIds?: string[] | undefined;
}, {
    name: string;
    description?: string | undefined;
    leaderId?: string | null | undefined;
    memberIds?: string[] | undefined;
}>;
export declare const teamUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    leaderId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    memberIds: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    leaderId?: string | null | undefined;
    memberIds?: string[] | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    leaderId?: string | null | undefined;
    memberIds?: string[] | undefined;
}>;
export declare const projectCreateSchema: z.ZodObject<{
    name: z.ZodString;
    key: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    teamId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    ownerId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    startDate: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    dueDate: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    budget: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    status: z.ZodDefault<z.ZodEnum<["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]>>;
    health: z.ZodDefault<z.ZodEnum<["ON_TRACK", "AT_RISK", "DELAYED"]>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    status: "ACTIVE" | "PLANNING" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
    key: string;
    health: "ON_TRACK" | "AT_RISK" | "DELAYED";
    description?: string | undefined;
    teamId?: string | null | undefined;
    ownerId?: string | null | undefined;
    startDate?: string | null | undefined;
    dueDate?: string | null | undefined;
    budget?: number | null | undefined;
}, {
    name: string;
    key: string;
    status?: "ACTIVE" | "PLANNING" | "ON_HOLD" | "COMPLETED" | "ARCHIVED" | undefined;
    description?: string | undefined;
    teamId?: string | null | undefined;
    ownerId?: string | null | undefined;
    startDate?: string | null | undefined;
    dueDate?: string | null | undefined;
    budget?: number | null | undefined;
    health?: "ON_TRACK" | "AT_RISK" | "DELAYED" | undefined;
}>;
export declare const projectUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    key: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    teamId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    ownerId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    startDate: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    dueDate: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    budget: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]>>>;
    health: z.ZodOptional<z.ZodDefault<z.ZodEnum<["ON_TRACK", "AT_RISK", "DELAYED"]>>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    status?: "ACTIVE" | "PLANNING" | "ON_HOLD" | "COMPLETED" | "ARCHIVED" | undefined;
    description?: string | undefined;
    key?: string | undefined;
    teamId?: string | null | undefined;
    ownerId?: string | null | undefined;
    startDate?: string | null | undefined;
    dueDate?: string | null | undefined;
    budget?: number | null | undefined;
    health?: "ON_TRACK" | "AT_RISK" | "DELAYED" | undefined;
}, {
    name?: string | undefined;
    status?: "ACTIVE" | "PLANNING" | "ON_HOLD" | "COMPLETED" | "ARCHIVED" | undefined;
    description?: string | undefined;
    key?: string | undefined;
    teamId?: string | null | undefined;
    ownerId?: string | null | undefined;
    startDate?: string | null | undefined;
    dueDate?: string | null | undefined;
    budget?: number | null | undefined;
    health?: "ON_TRACK" | "AT_RISK" | "DELAYED" | undefined;
}>;
export declare const taskCreateSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    projectId: z.ZodString;
    status: z.ZodDefault<z.ZodEnum<["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "CANCELLED"]>>;
    priority: z.ZodDefault<z.ZodEnum<["LOW", "MEDIUM", "HIGH", "URGENT"]>>;
    dueDate: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    estimatedHours: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    actualHours: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    assigneeIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    labelIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    subtasks: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    status: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED";
    title: string;
    projectId: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    description?: string | undefined;
    dueDate?: string | null | undefined;
    estimatedHours?: number | null | undefined;
    actualHours?: number | null | undefined;
    assigneeIds?: string[] | undefined;
    labelIds?: string[] | undefined;
    subtasks?: string[] | undefined;
}, {
    title: string;
    projectId: string;
    status?: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED" | undefined;
    description?: string | undefined;
    dueDate?: string | null | undefined;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT" | undefined;
    estimatedHours?: number | null | undefined;
    actualHours?: number | null | undefined;
    assigneeIds?: string[] | undefined;
    labelIds?: string[] | undefined;
    subtasks?: string[] | undefined;
}>;
export declare const taskUpdateSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    projectId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "CANCELLED"]>>>;
    priority: z.ZodOptional<z.ZodDefault<z.ZodEnum<["LOW", "MEDIUM", "HIGH", "URGENT"]>>>;
    dueDate: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    estimatedHours: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    actualHours: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    assigneeIds: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    labelIds: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    subtasks: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    status?: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED" | undefined;
    description?: string | undefined;
    dueDate?: string | null | undefined;
    title?: string | undefined;
    projectId?: string | undefined;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT" | undefined;
    estimatedHours?: number | null | undefined;
    actualHours?: number | null | undefined;
    assigneeIds?: string[] | undefined;
    labelIds?: string[] | undefined;
    subtasks?: string[] | undefined;
}, {
    status?: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED" | undefined;
    description?: string | undefined;
    dueDate?: string | null | undefined;
    title?: string | undefined;
    projectId?: string | undefined;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT" | undefined;
    estimatedHours?: number | null | undefined;
    actualHours?: number | null | undefined;
    assigneeIds?: string[] | undefined;
    labelIds?: string[] | undefined;
    subtasks?: string[] | undefined;
}>;
export declare const taskStatusUpdateSchema: z.ZodObject<{
    status: z.ZodEnum<["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED", "CANCELLED"]>;
    order: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    status: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED";
    order?: number | undefined;
}, {
    status: "COMPLETED" | "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "CANCELLED";
    order?: number | undefined;
}>;
export declare const commentCreateSchema: z.ZodObject<{
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    content: string;
}, {
    content: string;
}>;
export declare const subtaskCreateSchema: z.ZodObject<{
    title: z.ZodString;
}, "strip", z.ZodTypeAny, {
    title: string;
}, {
    title: string;
}>;
export declare const workflowCreateSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    triggerEvent: z.ZodEnum<["TASK_STATUS_CHANGED", "TASK_CREATED", "TASK_ASSIGNED", "TASK_OVERDUE", "PROJECT_COMPLETED", "EMPLOYEE_INVITED"]>;
    conditions: z.ZodDefault<z.ZodArray<z.ZodObject<{
        field: z.ZodString;
        operator: z.ZodEnum<["equals", "not_equals", "contains", "greater_than", "less_than", "in"]>;
        value: z.ZodAny;
    }, "strip", z.ZodTypeAny, {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }, {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }>, "many">>;
    actions: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<["NOTIFY_USER", "NOTIFY_MANAGER", "CREATE_ACTIVITY_LOG", "UPDATE_TASK_STATUS", "SEND_WEBHOOK"]>;
        params: z.ZodRecord<z.ZodString, z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }, {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }>, "many">;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    triggerEvent: "TASK_ASSIGNED" | "TASK_STATUS_CHANGED" | "TASK_CREATED" | "TASK_OVERDUE" | "PROJECT_COMPLETED" | "EMPLOYEE_INVITED";
    conditions: {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }[];
    actions: {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }[];
    isActive: boolean;
    description?: string | undefined;
}, {
    name: string;
    triggerEvent: "TASK_ASSIGNED" | "TASK_STATUS_CHANGED" | "TASK_CREATED" | "TASK_OVERDUE" | "PROJECT_COMPLETED" | "EMPLOYEE_INVITED";
    actions: {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }[];
    description?: string | undefined;
    conditions?: {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }[] | undefined;
    isActive?: boolean | undefined;
}>;
export declare const workflowUpdateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    triggerEvent: z.ZodOptional<z.ZodEnum<["TASK_STATUS_CHANGED", "TASK_CREATED", "TASK_ASSIGNED", "TASK_OVERDUE", "PROJECT_COMPLETED", "EMPLOYEE_INVITED"]>>;
    conditions: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodObject<{
        field: z.ZodString;
        operator: z.ZodEnum<["equals", "not_equals", "contains", "greater_than", "less_than", "in"]>;
        value: z.ZodAny;
    }, "strip", z.ZodTypeAny, {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }, {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }>, "many">>>;
    actions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<["NOTIFY_USER", "NOTIFY_MANAGER", "CREATE_ACTIVITY_LOG", "UPDATE_TASK_STATUS", "SEND_WEBHOOK"]>;
        params: z.ZodRecord<z.ZodString, z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }, {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }>, "many">>;
    isActive: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    triggerEvent?: "TASK_ASSIGNED" | "TASK_STATUS_CHANGED" | "TASK_CREATED" | "TASK_OVERDUE" | "PROJECT_COMPLETED" | "EMPLOYEE_INVITED" | undefined;
    conditions?: {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }[] | undefined;
    actions?: {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }[] | undefined;
    isActive?: boolean | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    triggerEvent?: "TASK_ASSIGNED" | "TASK_STATUS_CHANGED" | "TASK_CREATED" | "TASK_OVERDUE" | "PROJECT_COMPLETED" | "EMPLOYEE_INVITED" | undefined;
    conditions?: {
        field: string;
        operator: "equals" | "not_equals" | "contains" | "greater_than" | "less_than" | "in";
        value?: any;
    }[] | undefined;
    actions?: {
        params: Record<string, any>;
        type: "NOTIFY_USER" | "NOTIFY_MANAGER" | "CREATE_ACTIVITY_LOG" | "UPDATE_TASK_STATUS" | "SEND_WEBHOOK";
    }[] | undefined;
    isActive?: boolean | undefined;
}>;
