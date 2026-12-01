import { Request, Response } from 'express';
import { prisma } from '@flowops/database';
import { WorkflowEngineService } from '../services/workflowEngine.service';
import { logAuditEvent } from '../middleware/audit';

export class WorkflowController {
  static async list(req: Request, res: Response) {
    const workflows = await prisma.workflow.findMany({
      where: { organizationId: req.organizationId },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        _count: { select: { executions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: workflows });
  }

  static async getById(req: Request, res: Response) {
    const { id } = req.params;

    const workflow = await prisma.workflow.findFirst({
      where: { id, organizationId: req.organizationId },
      include: {
        createdBy: { select: { id: true, name: true } },
        executions: {
          orderBy: { executedAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!workflow) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Workflow not found' } });
    }

    return res.json({ success: true, data: workflow });
  }

  static async create(req: Request, res: Response) {
    const { name, description, triggerEvent, conditions, actions, isActive = true } = req.body;

    const workflow = await prisma.workflow.create({
      data: {
        organizationId: req.organizationId!,
        name,
        description,
        triggerEvent,
        conditionRules: conditions || [],
        actionRules: actions,
        isActive,
        createdById: req.user!.id,
      },
    });

    await logAuditEvent({
      organizationId: req.organizationId!,
      userId: req.user!.id,
      action: 'WORKFLOW_CREATED',
      resource: 'WORKFLOW',
      details: { workflowId: workflow.id, name: workflow.name },
    });

    return res.status(201).json({ success: true, data: workflow });
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, description, triggerEvent, conditions, actions, isActive } = req.body;

    const updated = await prisma.workflow.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(triggerEvent && { triggerEvent }),
        ...(conditions && { conditionRules: conditions }),
        ...(actions && { actionRules: actions }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return res.json({ success: true, data: updated });
  }

  static async toggleActive(req: Request, res: Response) {
    const { id } = req.params;

    const current = await prisma.workflow.findUnique({ where: { id } });
    if (!current) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Workflow not found' } });
    }

    const updated = await prisma.workflow.update({
      where: { id },
      data: { isActive: !current.isActive },
    });

    return res.json({ success: true, data: updated });
  }

  static async listExecutions(req: Request, res: Response) {
    const executions = await prisma.workflowExecution.findMany({
      where: { organizationId: req.organizationId },
      include: {
        workflow: { select: { id: true, name: true, triggerEvent: true } },
      },
      orderBy: { executedAt: 'desc' },
      take: 50,
    });

    return res.json({ success: true, data: executions });
  }

  static async testTrigger(req: Request, res: Response) {
    const { triggerEvent, payload } = req.body;

    await WorkflowEngineService.triggerEvent(
      req.organizationId!,
      triggerEvent,
      payload || { title: 'Test Trigger Item', priority: 'HIGH', status: 'COMPLETED' },
      req.user!.id
    );

    return res.json({
      success: true,
      data: { message: `Simulated trigger for ${triggerEvent} dispatched.` },
    });
  }
}
