import { prisma } from '@flowops/database';
import { WorkflowTrigger, WorkflowCondition, WorkflowAction } from '@flowops/shared';
import { emitToOrg, emitToUser } from '../sockets/socket';

export class WorkflowEngineService {
  /**
   * Dispatches an event and evaluates matching active workflows
   */
  static async triggerEvent(
    organizationId: string,
    event: WorkflowTrigger,
    payload: Record<string, any>,
    actorId?: string
  ) {
    try {
      const activeWorkflows = await prisma.workflow.findMany({
        where: {
          organizationId,
          triggerEvent: event,
          isActive: true,
        },
      });

      for (const workflow of activeWorkflows) {
        const startTime = Date.now();
        let status = 'SUCCESS';
        let errorMsg: string | null = null;

        try {
          const conditions = (workflow.conditionRules as unknown as WorkflowCondition[]) || [];
          const matches = this.evaluateConditions(conditions, payload);

          if (matches) {
            const actions = (workflow.actionRules as unknown as WorkflowAction[]) || [];
            await this.executeActions(organizationId, actions, payload, actorId);
          }
        } catch (err: any) {
          status = 'FAILED';
          errorMsg = err.message || 'Execution failed';
          console.error(`Workflow execution error [ID: ${workflow.id}]:`, err);
        } finally {
          const durationMs = Date.now() - startTime;
          await prisma.workflowExecution.create({
            data: {
              workflowId: workflow.id,
              organizationId,
              triggerEvent: event,
              payload: payload as any,
              status,
              error: errorMsg,
              durationMs,
            },
          });

          emitToOrg(organizationId, 'workflow:executed', {
            workflowId: workflow.id,
            workflowName: workflow.name,
            status,
          });
        }
      }
    } catch (globalErr) {
      console.error('Workflow engine global dispatch error:', globalErr);
    }
  }

  /**
   * Evaluates conditional rules against payload
   */
  private static evaluateConditions(conditions: WorkflowCondition[], payload: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) return true;

    for (const cond of conditions) {
      const actualVal = payload[cond.field];

      switch (cond.operator) {
        case 'equals':
          if (actualVal !== cond.value) return false;
          break;
        case 'not_equals':
          if (actualVal === cond.value) return false;
          break;
        case 'contains':
          if (typeof actualVal === 'string' && !actualVal.includes(String(cond.value))) return false;
          break;
        case 'in':
          if (Array.isArray(cond.value) && !cond.value.includes(actualVal)) return false;
          break;
        case 'greater_than':
          if (Number(actualVal) <= Number(cond.value)) return false;
          break;
        case 'less_than':
          if (Number(actualVal) >= Number(cond.value)) return false;
          break;
        default:
          break;
      }
    }

    return true;
  }

  /**
   * Executes configured actions securely
   */
  private static async executeActions(
    organizationId: string,
    actions: WorkflowAction[],
    payload: Record<string, any>,
    actorId?: string
  ) {
    for (const action of actions) {
      switch (action.type) {
        case 'NOTIFY_USER': {
          const targetUserId = action.params.userId || payload.assigneeId || payload.userId;
          if (targetUserId) {
            const notif = await prisma.notification.create({
              data: {
                organizationId,
                userId: targetUserId,
                type: 'WORKFLOW_EXECUTION',
                title: action.params.title || 'Workflow Notification',
                message: action.params.message || `Automated update for task "${payload.title || ''}"`,
                link: payload.taskId ? `/tasks/${payload.taskId}` : undefined,
              },
            });
            emitToUser(targetUserId, 'notification:new', notif);
          }
          break;
        }

        case 'NOTIFY_MANAGER': {
          // Find manager of the organization or project owner
          const managers = await prisma.organizationMembership.findMany({
            where: {
              organizationId,
              role: { in: ['ORG_ADMIN', 'MANAGER'] },
            },
            take: 3,
          });

          for (const m of managers) {
            const notif = await prisma.notification.create({
              data: {
                organizationId,
                userId: m.userId,
                type: 'WORKFLOW_EXECUTION',
                title: action.params.title || 'Manager Alert',
                message: action.params.template?.replace('{{title}}', payload.title) || `Workflow triggered alert: ${payload.title || ''}`,
                link: payload.taskId ? `/tasks/${payload.taskId}` : undefined,
              },
            });
            emitToUser(m.userId, 'notification:new', notif);
          }
          break;
        }

        case 'CREATE_ACTIVITY_LOG': {
          if (actorId) {
            await prisma.activityLog.create({
              data: {
                organizationId,
                userId: actorId,
                entityType: 'WORKFLOW',
                entityId: payload.taskId || payload.projectId || 'system',
                action: action.params.action || 'WORKFLOW_AUTOMATION_TRIGGERED',
                metadata: payload,
              },
            });
          }
          break;
        }

        case 'UPDATE_TASK_STATUS': {
          if (payload.taskId && action.params.newStatus) {
            await prisma.task.update({
              where: { id: payload.taskId },
              data: { status: action.params.newStatus },
            });
            emitToOrg(organizationId, 'task:updated', { id: payload.taskId, status: action.params.newStatus });
          }
          break;
        }

        case 'SEND_WEBHOOK': {
          // Webhook dispatch simulation / external notification
          console.log(`[Webhook Action] Simulated dispatch to ${action.params.url || 'endpoint'}`, payload);
          break;
        }

        default:
          break;
      }
    }
  }
}
