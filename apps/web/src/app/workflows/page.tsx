'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  GitFork,
  Plus,
  Play,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Zap,
  Sparkles,
} from 'lucide-react';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [executions, setExecutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [testTriggerModal, setTestTriggerModal] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [triggerEvent, setTriggerEvent] = useState('TASK_STATUS_CHANGED');
  const [conditionField, setConditionField] = useState('priority');
  const [conditionOperator, setConditionOperator] = useState('equals');
  const [conditionValue, setConditionValue] = useState('HIGH');
  const [actionType, setActionType] = useState('NOTIFY_MANAGER');
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([apiFetch('/workflows'), apiFetch('/workflows/executions')])
      .then(([wfRes, exRes]) => {
        setWorkflows(wfRes);
        setExecutions(exRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          triggerEvent,
          conditions: [{ field: conditionField, operator: conditionOperator, value: conditionValue }],
          actions: [
            {
              type: actionType,
              params: {
                title: `${name} Automated Alert`,
                template: 'Automated notification triggered for {{title}}',
              },
            },
          ],
        }),
      });
      setShowCreateModal(false);
      setName('');
      setDescription('');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to create workflow');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await apiFetch(`/workflows/${id}/toggle`, { method: 'PATCH' });
      loadData();
    } catch (err) {
      alert('Failed to toggle workflow');
    }
  };

  const handleSimulateTrigger = async () => {
    try {
      await apiFetch('/workflows/test', {
        method: 'POST',
        body: JSON.stringify({
          triggerEvent: 'TASK_STATUS_CHANGED',
          payload: {
            title: 'Urgent Microservice Deployment',
            priority: 'HIGH',
            status: 'COMPLETED',
          },
        }),
      });
      alert('Test trigger dispatched! Evaluation completed.');
      setTestTriggerModal(false);
      loadData();
    } catch (err) {
      alert('Test trigger failed');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Autonomous Engine</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workflow Automation</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Trigger → Condition → Action rule engine with asynchronous execution and retry handling.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setTestTriggerModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition"
            >
              <Play size={13} className="text-emerald-400" />
              <span>Simulate Trigger</span>
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/20 transition"
            >
              <Plus size={14} />
              <span>New Rule</span>
            </button>
          </div>
        </div>

        {/* Workflows List */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing automation rules...</span>
          </div>
        ) : workflows.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
            <GitFork className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-400 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No automation rules configured</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Automate operational task updates and management notifications.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workflows.map((wf) => (
              <div
                key={wf.id}
                className="glass-card p-6 rounded-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {wf.triggerEvent}
                    </span>
                    <button
                      onClick={() => handleToggle(wf.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition ${wf.isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-500 border border-slate-200/80 dark:border-white/[0.06]'
                        }`}
                    >
                      {wf.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{wf.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                    {wf.description || 'Executes automatically upon matched condition.'}
                  </p>

                  {/* Conditions & Actions Pipeline */}
                  <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] space-y-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">Trigger:</span>
                      <span className="text-blue-400 text-[11px]">{wf.triggerEvent}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">Action:</span>
                      <span className="text-emerald-400 text-[11px]">
                        {wf.actionRules?.[0]?.type || 'NOTIFY'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 mt-4 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  <span>Author: {wf.createdBy?.name || 'Admin'}</span>
                  <span>{wf._count?.executions || 0} runs</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Execution Logs Table */}
        <div className="rounded-xl glass-card overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Execution History</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Audit trail of rule evaluations and latency</p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{executions.length} recorded</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50/80 dark:bg-white/[0.02] uppercase text-[10px] tracking-wider text-slate-500 dark:text-slate-400 font-mono font-semibold border-b border-slate-200/80 dark:border-white/[0.06]">
                <tr>
                  <th className="px-5 py-3.5">Workflow</th>
                  <th className="px-5 py-3.5">Trigger</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono text-[11px]">
                {executions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400 text-xs font-sans">
                      No workflow executions recorded yet.
                    </td>
                  </tr>
                ) : (
                  executions.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50/80 dark:bg-white/[0.02]">
                      <td className="px-5 py-3 font-sans font-semibold text-slate-900 dark:text-white">
                        {ex.workflow?.name || 'Rule Engine'}
                      </td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400 text-[11px]">{ex.triggerEvent}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${ex.status === 'SUCCESS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                        >
                          {ex.status === 'SUCCESS' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                          <span>{ex.status}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3 text-emerald-400 font-semibold">{ex.durationMs}ms</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                        {new Date(ex.executedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Workflow Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Automation Workflow</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateWorkflow} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Workflow Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Notify VP on High Priority Task Completion"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Trigger Event</label>
                  <select
                    value={triggerEvent}
                    onChange={(e) => setTriggerEvent(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="TASK_STATUS_CHANGED" className="bg-white dark:bg-[#161A23]">Task Status Changed</option>
                    <option value="TASK_CREATED" className="bg-white dark:bg-[#161A23]">Task Created</option>
                    <option value="TASK_OVERDUE" className="bg-white dark:bg-[#161A23]">Task Overdue</option>
                    <option value="PROJECT_COMPLETED" className="bg-white dark:bg-[#161A23]">Project Completed</option>
                  </select>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                    Condition Rule
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={conditionField}
                      onChange={(e) => setConditionField(e.target.value)}
                      placeholder="field"
                      className="px-2 py-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white font-mono"
                    />
                    <select
                      value={conditionOperator}
                      onChange={(e) => setConditionOperator(e.target.value)}
                      className="px-2 py-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white font-mono"
                    >
                      <option value="equals" className="bg-white dark:bg-[#161A23]">equals</option>
                      <option value="not_equals" className="bg-white dark:bg-[#161A23]">not equals</option>
                      <option value="contains" className="bg-white dark:bg-[#161A23]">contains</option>
                    </select>
                    <input
                      type="text"
                      value={conditionValue}
                      onChange={(e) => setConditionValue(e.target.value)}
                      placeholder="value"
                      className="px-2 py-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Action to Dispatch</label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="NOTIFY_MANAGER" className="bg-white dark:bg-[#161A23]">Notify Organization Managers</option>
                    <option value="CREATE_ACTIVITY_LOG" className="bg-white dark:bg-[#161A23]">Record Activity Log</option>
                    <option value="NOTIFY_USER" className="bg-white dark:bg-[#161A23]">Notify Assignee</option>
                  </select>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    <span>Deploy Workflow</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Simulate Trigger Modal */}
        {testTriggerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Simulate Trigger Event</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                Dispatches a synthetic <code>TASK_STATUS_CHANGED</code> event with <code>priority: HIGH</code> and{' '}
                <code>status: COMPLETED</code> to test rule matching and execution latency.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setTestTriggerModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSimulateTrigger}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                >
                  <Zap size={14} />
                  <span>Dispatch Event</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
