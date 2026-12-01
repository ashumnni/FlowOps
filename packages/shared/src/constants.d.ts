export declare const ROLES: {
    readonly SUPER_ADMIN: "SUPER_ADMIN";
    readonly ORG_ADMIN: "ORG_ADMIN";
    readonly MANAGER: "MANAGER";
    readonly EMPLOYEE: "EMPLOYEE";
};
export declare const ROLE_HIERARCHY: {
    readonly SUPER_ADMIN: 4;
    readonly ORG_ADMIN: 3;
    readonly MANAGER: 2;
    readonly EMPLOYEE: 1;
};
export declare const PERMISSIONS: {
    readonly ORG_UPDATE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly MEMBER_MANAGE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly AUDIT_LOG_VIEW: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly EMPLOYEE_CREATE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly EMPLOYEE_EDIT: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly EMPLOYEE_DELETE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly TEAM_MANAGE: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly PROJECT_CREATE: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly PROJECT_EDIT: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly PROJECT_DELETE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly TASK_CREATE: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER", "EMPLOYEE"];
    readonly TASK_EDIT: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER", "EMPLOYEE"];
    readonly TASK_DELETE: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly WORKFLOW_MANAGE: readonly ["SUPER_ADMIN", "ORG_ADMIN"];
    readonly REPORT_VIEW: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
    readonly REPORT_EXPORT: readonly ["SUPER_ADMIN", "ORG_ADMIN", "MANAGER"];
};
export declare function hasPermission(userRole: string, allowedRoles: readonly string[]): boolean;
export declare const STATUS_COLORS: {
    readonly BACKLOG: {
        readonly bg: "bg-zinc-500/10";
        readonly text: "text-zinc-400";
        readonly border: "border-zinc-700/50";
    };
    readonly TODO: {
        readonly bg: "bg-blue-500/10";
        readonly text: "text-blue-400";
        readonly border: "border-blue-700/50";
    };
    readonly IN_PROGRESS: {
        readonly bg: "bg-amber-500/10";
        readonly text: "text-amber-400";
        readonly border: "border-amber-700/50";
    };
    readonly IN_REVIEW: {
        readonly bg: "bg-purple-500/10";
        readonly text: "text-purple-400";
        readonly border: "border-purple-700/50";
    };
    readonly COMPLETED: {
        readonly bg: "bg-emerald-500/10";
        readonly text: "text-emerald-400";
        readonly border: "border-emerald-700/50";
    };
    readonly CANCELLED: {
        readonly bg: "bg-red-500/10";
        readonly text: "text-red-400";
        readonly border: "border-red-700/50";
    };
};
export declare const PRIORITY_COLORS: {
    readonly LOW: {
        readonly bg: "bg-slate-500/10";
        readonly text: "text-slate-400";
        readonly border: "border-slate-700/50";
    };
    readonly MEDIUM: {
        readonly bg: "bg-sky-500/10";
        readonly text: "text-sky-400";
        readonly border: "border-sky-700/50";
    };
    readonly HIGH: {
        readonly bg: "bg-orange-500/10";
        readonly text: "text-orange-400";
        readonly border: "border-orange-700/50";
    };
    readonly URGENT: {
        readonly bg: "bg-rose-500/10";
        readonly text: "text-rose-400";
        readonly border: "border-rose-700/50";
    };
};
