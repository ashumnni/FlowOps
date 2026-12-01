import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.activityLog.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.workflowExecution.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.taskLabelAssignment.deleteMany();
  await prisma.taskLabel.deleteMany();
  await prisma.taskAttachment.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.subtask.deleteMany();
  await prisma.taskAssignee.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.projectMembership.deleteMany();
  await prisma.project.deleteMany();
  await prisma.teamMembership.deleteMany();
  await prisma.team.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.organizationMembership.deleteMany();
  await prisma.department.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.session.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // Password hash for all demo users: "Password123!"
  const passwordHash = await argon2.hash('Password123!');

  // 1. Create Users
  const superAdmin = await prisma.user.create({
    data: {
      email: 'superadmin@flowops.internal',
      name: 'Elena Rostova',
      passwordHash,
      isSuperAdmin: true,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
  });

  const orgAdmin = await prisma.user.create({
    data: {
      email: 'alex.vance@acme.com',
      name: 'Alex Vance',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'sarah.connor@acme.com',
      name: 'Sarah Connor',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
  });

  const employee1 = await prisma.user.create({
    data: {
      email: 'marcus.brody@acme.com',
      name: 'Marcus Brody',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
  });

  const employee2 = await prisma.user.create({
    data: {
      email: 'priya.sharma@acme.com',
      name: 'Priya Sharma',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
  });

  const employee3 = await prisma.user.create({
    data: {
      email: 'david.kim@acme.com',
      name: 'David Kim',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    },
  });

  // Secondary Org User
  const nexusAdmin = await prisma.user.create({
    data: {
      email: 'jordan.lee@nexustech.io',
      name: 'Jordan Lee',
      passwordHash,
      isSuperAdmin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
    },
  });

  // 2. Organizations
  const acmeOrg = await prisma.organization.create({
    data: {
      name: 'Acme Enterprise Corp',
      slug: 'acme-corp',
      plan: 'ENTERPRISE',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    },
  });

  const nexusOrg = await prisma.organization.create({
    data: {
      name: 'Nexus Technologies',
      slug: 'nexus-tech',
      plan: 'GROWTH',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    },
  });

  // 3. Departments in Acme Org
  const deptEngineering = await prisma.department.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Engineering & Infrastructure',
      description: 'Core software, DevOps, and cloud systems',
    },
  });

  const deptProduct = await prisma.department.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Product & Design',
      description: 'Product strategy, UX/UI, and user research',
    },
  });

  const deptOperations = await prisma.department.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Business Operations',
      description: 'Process optimization, compliance, and reporting',
    },
  });

  // 4. Organization Memberships
  await prisma.organizationMembership.createMany({
    data: [
      {
        organizationId: acmeOrg.id,
        userId: superAdmin.id,
        role: 'SUPER_ADMIN',
        designation: 'Chief Executive Officer',
        departmentId: deptOperations.id,
      },
      {
        organizationId: acmeOrg.id,
        userId: orgAdmin.id,
        role: 'ORG_ADMIN',
        designation: 'VP of Technology',
        departmentId: deptEngineering.id,
      },
      {
        organizationId: acmeOrg.id,
        userId: manager.id,
        role: 'MANAGER',
        designation: 'Engineering Manager',
        departmentId: deptEngineering.id,
      },
      {
        organizationId: acmeOrg.id,
        userId: employee1.id,
        role: 'EMPLOYEE',
        designation: 'Senior Backend Engineer',
        departmentId: deptEngineering.id,
      },
      {
        organizationId: acmeOrg.id,
        userId: employee2.id,
        role: 'EMPLOYEE',
        designation: 'Staff Frontend Architect',
        departmentId: deptProduct.id,
      },
      {
        organizationId: acmeOrg.id,
        userId: employee3.id,
        role: 'EMPLOYEE',
        designation: 'DevOps Specialist',
        departmentId: deptEngineering.id,
      },
      // Nexus Membership
      {
        organizationId: nexusOrg.id,
        userId: nexusAdmin.id,
        role: 'ORG_ADMIN',
        designation: 'Managing Director',
      },
      {
        organizationId: nexusOrg.id,
        userId: superAdmin.id,
        role: 'SUPER_ADMIN',
        designation: 'Board Advisor',
      },
    ],
  });

  // 5. Teams
  const corePlatformTeam = await prisma.team.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Platform Infrastructure Team',
      description: 'High-availability services and cloud architecture',
      leaderId: manager.id,
    },
  });

  const frontendExperienceTeam = await prisma.team.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Frontend Experience Team',
      description: 'Web application and customer facing portals',
      leaderId: employee2.id,
    },
  });

  await prisma.teamMembership.createMany({
    data: [
      { teamId: corePlatformTeam.id, userId: manager.id, role: 'LEADER' },
      { teamId: corePlatformTeam.id, userId: employee1.id, role: 'MEMBER' },
      { teamId: corePlatformTeam.id, userId: employee3.id, role: 'MEMBER' },
      { teamId: frontendExperienceTeam.id, userId: employee2.id, role: 'LEADER' },
      { teamId: frontendExperienceTeam.id, userId: employee1.id, role: 'MEMBER' },
    ],
  });

  // 6. Projects
  const projectCloud = await prisma.project.create({
    data: {
      organizationId: acmeOrg.id,
      teamId: corePlatformTeam.id,
      name: 'Next-Gen Cloud Migration',
      key: 'MIG',
      description: 'Migrating legacy monolith servers to distributed Kubernetes cluster on AWS/GCP.',
      status: 'ACTIVE',
      health: 'ON_TRACK',
      ownerId: manager.id,
      startDate: new Date('2026-01-15'),
      dueDate: new Date('2026-12-31'),
      budget: 150000,
    },
  });

  const projectOps = await prisma.project.create({
    data: {
      organizationId: acmeOrg.id,
      teamId: frontendExperienceTeam.id,
      name: 'FlowOps Enterprise Platform Launch',
      key: 'OPS',
      description: 'Building and rolling out the end-to-end multi-tenant business operations SaaS.',
      status: 'ACTIVE',
      health: 'ON_TRACK',
      ownerId: orgAdmin.id,
      startDate: new Date('2026-02-01'),
      dueDate: new Date('2026-11-30'),
      budget: 280000,
    },
  });

  const projectCompliance = await prisma.project.create({
    data: {
      organizationId: acmeOrg.id,
      teamId: corePlatformTeam.id,
      name: 'SOC2 & ISO27001 Security Audit',
      key: 'SEC',
      description: 'Enterprise data compliance and annual independent penetration testing.',
      status: 'ON_HOLD',
      health: 'AT_RISK',
      ownerId: orgAdmin.id,
      startDate: new Date('2026-03-01'),
      dueDate: new Date('2026-09-30'),
      budget: 75000,
    },
  });

  // Milestones
  await prisma.projectMilestone.createMany({
    data: [
      {
        projectId: projectOps.id,
        title: 'Alpha Architecture & Schema Validation',
        dueDate: new Date('2026-03-15'),
        isCompleted: true,
        completedAt: new Date('2026-03-14'),
      },
      {
        projectId: projectOps.id,
        title: 'Real-time WebSocket & Workflow Engine',
        dueDate: new Date('2026-06-30'),
        isCompleted: true,
        completedAt: new Date('2026-06-28'),
      },
      {
        projectId: projectOps.id,
        title: 'Enterprise GA Deployment',
        dueDate: new Date('2026-11-30'),
        isCompleted: false,
      },
      {
        projectId: projectCloud.id,
        title: 'Database Cluster Sharding',
        dueDate: new Date('2026-05-15'),
        isCompleted: true,
        completedAt: new Date('2026-05-10'),
      },
    ],
  });

  // 7. Labels
  const labelBackend = await prisma.taskLabel.create({
    data: { organizationId: acmeOrg.id, name: 'Backend', color: '#6366F1' },
  });
  const labelFrontend = await prisma.taskLabel.create({
    data: { organizationId: acmeOrg.id, name: 'Frontend', color: '#06B6D4' },
  });
  const labelDevOps = await prisma.taskLabel.create({
    data: { organizationId: acmeOrg.id, name: 'DevOps', color: '#10B981' },
  });
  const labelUrgent = await prisma.taskLabel.create({
    data: { organizationId: acmeOrg.id, name: 'Urgent Fix', color: '#EF4444' },
  });

  // 8. Tasks
  const task1 = await prisma.task.create({
    data: {
      organizationId: acmeOrg.id,
      projectId: projectOps.id,
      title: 'Implement Multi-Tenant RBAC Middleware',
      description: 'Ensure all API routes verify organization isolation and user membership permissions.',
      status: 'COMPLETED',
      priority: 'HIGH',
      order: 1,
      estimatedHours: 12,
      actualHours: 10,
      creatorId: orgAdmin.id,
      dueDate: new Date('2026-10-25'),
    },
  });

  const task2 = await prisma.task.create({
    data: {
      organizationId: acmeOrg.id,
      projectId: projectOps.id,
      title: 'Build Workflow Rule-Engine & Action Dispatcher',
      description: 'Evaluate trigger events against conditional rules and trigger BullMQ async actions.',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      order: 2,
      estimatedHours: 24,
      actualHours: 16,
      creatorId: manager.id,
      dueDate: new Date('2026-11-20'),
    },
  });

  const task3 = await prisma.task.create({
    data: {
      organizationId: acmeOrg.id,
      projectId: projectOps.id,
      title: 'Design Interactive Drag-and-Drop Kanban Board',
      description: 'Smooth column movement, card re-ordering, and optimistic UI updates.',
      status: 'IN_REVIEW',
      priority: 'HIGH',
      order: 3,
      estimatedHours: 16,
      actualHours: 14,
      creatorId: employee2.id,
      dueDate: new Date('2026-11-18'),
    },
  });

  const task4 = await prisma.task.create({
    data: {
      organizationId: acmeOrg.id,
      projectId: projectCloud.id,
      title: 'Automate Redis Failover & Sentinel Cluster',
      description: 'Ensure zero-downtime cache redundancy and message broker persistence.',
      status: 'TODO',
      priority: 'MEDIUM',
      order: 4,
      estimatedHours: 20,
      actualHours: 0,
      creatorId: employee3.id,
      dueDate: new Date('2026-12-05'),
    },
  });

  const task5 = await prisma.task.create({
    data: {
      organizationId: acmeOrg.id,
      projectId: projectCloud.id,
      title: 'Migrate PostgreSQL Database to Multi-Region Replica',
      description: 'Provision standby read replicas and verify connection pooling metrics.',
      status: 'BACKLOG',
      priority: 'LOW',
      order: 5,
      estimatedHours: 35,
      actualHours: 0,
      creatorId: manager.id,
      dueDate: new Date('2026-12-20'),
    },
  });

  // Task Assignees
  await prisma.taskAssignee.createMany({
    data: [
      { taskId: task1.id, userId: employee1.id },
      { taskId: task2.id, userId: employee1.id },
      { taskId: task2.id, userId: manager.id },
      { taskId: task3.id, userId: employee2.id },
      { taskId: task4.id, userId: employee3.id },
      { taskId: task5.id, userId: employee1.id },
    ],
  });

  // Subtasks
  await prisma.subtask.createMany({
    data: [
      { taskId: task1.id, title: 'Write JWT verification middleware', isCompleted: true, order: 1 },
      { taskId: task1.id, title: 'Add tenant isolation query filter tests', isCompleted: true, order: 2 },
      { taskId: task2.id, title: 'Parse JSON condition expressions', isCompleted: true, order: 1 },
      { taskId: task2.id, title: 'Dispatch email and in-app notifications', isCompleted: false, order: 2 },
      { taskId: task3.id, title: 'Configure accessible drag previews', isCompleted: true, order: 1 },
      { taskId: task3.id, title: 'Add keyboard accessibility handlers', isCompleted: false, order: 2 },
    ],
  });

  // Task Comments
  await prisma.taskComment.createMany({
    data: [
      {
        taskId: task2.id,
        userId: manager.id,
        content: 'Verified the condition matcher logic against null fields. Works flawlessly.',
      },
      {
        taskId: task2.id,
        userId: employee1.id,
        content: 'Adding fallback retry logic for webhook notifications now.',
      },
      {
        taskId: task3.id,
        userId: orgAdmin.id,
        content: 'Kanban feel is very snappy! The color-coded tags look great.',
      },
    ],
  });

  // Task Labels
  await prisma.taskLabelAssignment.createMany({
    data: [
      { taskId: task1.id, labelId: labelBackend.id },
      { taskId: task2.id, labelId: labelBackend.id },
      { taskId: task2.id, labelId: labelUrgent.id },
      { taskId: task3.id, labelId: labelFrontend.id },
      { taskId: task4.id, labelId: labelDevOps.id },
    ],
  });

  // 9. Workflows
  const workflowHighPriority = await prisma.workflow.create({
    data: {
      organizationId: acmeOrg.id,
      name: 'Notify Management on Urgent Tasks',
      description: 'Triggers when a task with Urgent or High priority is completed or updated.',
      triggerEvent: 'TASK_STATUS_CHANGED',
      isActive: true,
      createdById: orgAdmin.id,
      conditionRules: [
        { field: 'priority', operator: 'in', value: ['URGENT', 'HIGH'] },
        { field: 'status', operator: 'equals', value: 'COMPLETED' },
      ],
      actionRules: [
        {
          type: 'NOTIFY_MANAGER',
          params: { title: 'High Priority Task Completed', template: 'Task {{title}} has been finalized.' },
        },
        {
          type: 'CREATE_ACTIVITY_LOG',
          params: { action: 'HIGH_PRIORITY_MILESTONE_REACHED' },
        },
      ],
    },
  });

  await prisma.workflowExecution.createMany({
    data: [
      {
        workflowId: workflowHighPriority.id,
        organizationId: acmeOrg.id,
        triggerEvent: 'TASK_STATUS_CHANGED',
        payload: { taskId: task1.id, title: task1.title, status: 'COMPLETED' },
        status: 'SUCCESS',
        durationMs: 42,
        executedAt: new Date('2026-10-25T14:30:00Z'),
      },
    ],
  });

  // 10. Notifications
  await prisma.notification.createMany({
    data: [
      {
        organizationId: acmeOrg.id,
        userId: employee1.id,
        type: 'TASK_ASSIGNED',
        title: 'New Task Assigned',
        message: 'You were assigned to "Implement Multi-Tenant RBAC Middleware"',
        link: `/tasks/${task1.id}`,
        isRead: true,
      },
      {
        organizationId: acmeOrg.id,
        userId: employee1.id,
        type: 'DEADLINE_REMINDER',
        title: 'Upcoming Deadline',
        message: 'Task "Build Workflow Rule-Engine" is due in 4 days.',
        link: `/tasks/${task2.id}`,
        isRead: false,
      },
      {
        organizationId: acmeOrg.id,
        userId: orgAdmin.id,
        type: 'WORKFLOW_EXECUTION',
        title: 'Workflow Triggered',
        message: 'Workflow "Notify Management on Urgent Tasks" executed successfully.',
        link: '/workflows',
        isRead: false,
      },
    ],
  });

  // 11. Activity Logs
  await prisma.activityLog.createMany({
    data: [
      {
        organizationId: acmeOrg.id,
        userId: orgAdmin.id,
        entityType: 'PROJECT',
        entityId: projectOps.id,
        action: 'PROJECT_CREATED',
        metadata: { name: projectOps.name },
      },
      {
        organizationId: acmeOrg.id,
        userId: employee1.id,
        entityType: 'TASK',
        entityId: task1.id,
        action: 'STATUS_CHANGED',
        metadata: { from: 'IN_REVIEW', to: 'COMPLETED' },
      },
      {
        organizationId: acmeOrg.id,
        userId: employee2.id,
        entityType: 'TASK',
        entityId: task3.id,
        action: 'TASK_UPDATED',
        metadata: { field: 'status', value: 'IN_REVIEW' },
      },
    ],
  });

  // 12. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        organizationId: acmeOrg.id,
        userId: orgAdmin.id,
        action: 'USER_LOGIN',
        resource: 'AUTH',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        details: { method: 'EMAIL_PASSWORD' },
      },
      {
        organizationId: acmeOrg.id,
        userId: orgAdmin.id,
        action: 'ORGANIZATION_SETTINGS_UPDATED',
        resource: 'ORGANIZATION',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        details: { updatedFields: ['plan', 'branding'] },
      },
    ],
  });

  console.log('✅ Database seeded successfully with realistic enterprise data!');
  console.log('Demo Logins:');
  console.log(' - Super Admin: superadmin@flowops.internal / Password123!');
  console.log(' - Org Admin:   alex.vance@acme.com / Password123!');
  console.log(' - Manager:     sarah.connor@acme.com / Password123!');
  console.log(' - Employee:    marcus.brody@acme.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
