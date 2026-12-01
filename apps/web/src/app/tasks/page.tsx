'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  CheckSquare,
  Plus,
  Search,
  Kanban,
  List,
  AlertTriangle,
  User,
  Clock,
  MessageSquare,
  Check,
  X,
  Loader2,
  Calendar,
  Sparkles,
} from 'lucide-react';

const STATUS_COLUMNS = [
  { id: 'BACKLOG', label: 'Backlog', accent: 'from-slate-500 to-zinc-600', dot: 'bg-slate-500' },
  { id: 'TODO', label: 'To Do', accent: 'from-blue-500 to-blue-600', dot: 'bg-blue-400' },
  { id: 'IN_PROGRESS', label: 'In Progress', accent: 'from-blue-500 to-sky-600', dot: 'bg-blue-400' },
  { id: 'IN_REVIEW', label: 'In Review', accent: 'from-purple-500 to-sky-600', dot: 'bg-purple-400' },
  { id: 'COMPLETED', label: 'Completed', accent: 'from-emerald-500 to-emerald-600', dot: 'bg-emerald-400' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'my-tasks' | 'overdue'>('kanban');
  const [search, setSearch] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);

  // New task form state
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    projectId: '',
    priority: 'MEDIUM',
    status: 'TODO',
    dueDate: '',
    estimatedHours: '',
    assigneeIds: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  // Comments & subtasks form state
  const [newComment, setNewComment] = useState('');
  const [newSubtask, setNewSubtask] = useState('');

  const loadTasks = () => {
    setLoading(true);
    let q = `/tasks?search=${encodeURIComponent(search)}`;
    if (selectedProjectId) q += `&projectId=${selectedProjectId}`;
    if (viewMode === 'my-tasks') q += `&view=my-tasks`;
    if (viewMode === 'overdue') q += `&view=overdue`;

    Promise.all([apiFetch(q), apiFetch('/projects'), apiFetch('/employees')])
      .then(([tasksRes, projRes, empRes]) => {
        setTasks(tasksRes);
        setProjects(projRes);
        setEmployees(empRes.data || empRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedProjectId, viewMode]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          ...taskForm,
          dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : null,
          estimatedHours: taskForm.estimatedHours ? parseFloat(taskForm.estimatedHours) : null,
        }),
      });
      setShowCreateModal(false);
      setTaskForm({
        title: '',
        description: '',
        projectId: '',
        priority: 'MEDIUM',
        status: 'TODO',
        dueDate: '',
        estimatedHours: '',
        assigneeIds: [],
      });
      loadTasks();
    } catch (err: any) {
      alert(err.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await apiFetch(`/tasks/${taskId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      loadTasks();
      if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask({ ...selectedTask, status: newStatus });
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    try {
      const comment = await apiFetch(`/tasks/${selectedTask.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: newComment }),
      });
      setSelectedTask({
        ...selectedTask,
        comments: [...(selectedTask.comments || []), comment],
        commentsCount: (selectedTask.commentsCount || 0) + 1,
      });
      setNewComment('');
    } catch (err) {
      alert('Failed to post comment');
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim() || !selectedTask) return;
    try {
      const subtask = await apiFetch(`/tasks/${selectedTask.id}/subtasks`, {
        method: 'POST',
        body: JSON.stringify({ title: newSubtask }),
      });
      setSelectedTask({
        ...selectedTask,
        subtasks: [...(selectedTask.subtasks || []), subtask],
      });
      setNewSubtask('');
    } catch (err) {
      alert('Failed to add checklist item');
    }
  };

  const handleToggleSubtask = async (subtaskId: string) => {
    try {
      const updated = await apiFetch(`/tasks/subtasks/${subtaskId}/toggle`, {
        method: 'PATCH',
      });
      if (selectedTask) {
        setSelectedTask({
          ...selectedTask,
          subtasks: selectedTask.subtasks.map((st: any) =>
            st.id === subtaskId ? { ...st, isCompleted: updated.isCompleted } : st
          ),
        });
      }
    } catch (err) {
      alert('Failed to update subtask');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Sprint Workstream</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Task Workflows</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-view execution pipeline with subtasks, comments, assignees, and real-time Socket.IO broadcasts.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/25 transition self-start sm:self-auto"
          >
            <Plus size={14} />
            <span>Create Task</span>
          </button>
        </div>

        {/* View Switcher & Filter Controls */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3 p-2.5 rounded-xl glass-card">
          {/* View Mode Buttons */}
          <div className="flex items-center gap-1 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
            {[
              { id: 'kanban', label: 'Kanban Board', icon: Kanban },
              { id: 'list', label: 'List View', icon: List },
              { id: 'my-tasks', label: 'My Tasks', icon: User },
              { id: 'overdue', label: 'Overdue', icon: AlertTriangle },
            ].map((v) => {
              const Icon = v.icon;
              const isActive = viewMode === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setViewMode(v.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:bg-white/[0.04]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Project Filter */}
          <div className="flex items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-56">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>

            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="" className="bg-white dark:bg-[#161A23]">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-white dark:bg-[#161A23]">
                  [{p.key}] {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content View */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing Kanban pipeline...</span>
          </div>
        ) : viewMode === 'kanban' ? (
          /* Kanban Board Columns */
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start overflow-x-auto pb-4">
            {STATUS_COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#12151C]/80 p-3 min-h-[520px] flex flex-col shadow-lg backdrop-blur-xl"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80 dark:border-white/[0.06]">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                      <span className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">{col.label}</span>
                    </div>
                    <span className="h-5 px-2 rounded-full bg-white/[0.06] text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center">
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Column Task Cards */}
                  <div className="space-y-3 flex-1">
                    {colTasks.length === 0 ? (
                      <div className="py-10 text-center text-[11px] text-slate-500 border border-dashed border-white/[0.05] rounded-xl font-mono">
                        empty
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => setSelectedTask(task)}
                          className="p-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-[#101524]/90 shadow-sm hover:border-blue-500/40 hover:shadow-blue-500/10 cursor-pointer transition-all duration-150 group"
                        >
                          <div className="flex items-center justify-between text-[10px] mb-2">
                            <span className="font-mono font-bold text-blue-400">[{task.project?.key}]</span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                                task.priority === 'URGENT'
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : task.priority === 'HIGH'
                                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                  : 'bg-slate-100/80 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-white/[0.06]'
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:hover:text-white transition line-clamp-2 mb-2.5">
                            {task.title}
                          </h4>

                          {/* Quick status mover */}
                          <div className="flex items-center gap-1 mb-3" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={task.status}
                              onChange={(e) => handleStatusChange(task.id, e.target.value)}
                              className="text-[10px] font-mono font-medium bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] rounded-md px-1.5 py-0.5 text-slate-700 dark:text-slate-300 focus:outline-none"
                            >
                              {STATUS_COLUMNS.map((c) => (
                                <option key={c.id} value={c.id} className="bg-white dark:bg-[#161A23]">
                                  → {c.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <div className="flex items-center gap-2">
                              {task.subtasks && task.subtasks.length > 0 && (
                                <span className="flex items-center gap-1 font-mono text-[10px] text-slate-700 dark:text-slate-300">
                                  <CheckSquare size={11} className="text-blue-400" />
                                  {task.subtasks.filter((st: any) => st.isCompleted).length}/{task.subtasks.length}
                                </span>
                              )}
                              {task.commentsCount > 0 && (
                                <span className="flex items-center gap-1 font-mono text-[10px] text-slate-700 dark:text-slate-300">
                                  <MessageSquare size={11} className="text-emerald-400" />
                                  {task.commentsCount}
                                </span>
                              )}
                            </div>

                            {task.dueDate && (
                              <span
                                className={`text-[10px] font-mono ${
                                  task.isOverdue ? 'text-rose-400 font-bold' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {new Date(task.dueDate).toLocaleDateString(undefined, {
                                  month: 'numeric',
                                  day: 'numeric',
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="rounded-xl glass-card overflow-hidden">
            <div className="divide-y divide-white/[0.06]">
              {tasks.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 font-mono">No tasks found.</div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className="p-4 flex items-center justify-between hover:bg-slate-50/80 dark:bg-white/[0.02] cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3">
                      <select
                        value={task.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className="text-xs font-semibold rounded-lg px-2 py-1 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200"
                      >
                        {STATUS_COLUMNS.map((c) => (
                          <option key={c.id} value={c.id} className="bg-white dark:bg-[#161A23]">
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          <span className="text-blue-400 mr-1.5 font-mono">[{task.project?.key}]</span>
                          {task.title}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                          Priority: {task.priority} • Due:{' '}
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      {task.assignees && task.assignees.length > 0 && (
                        <div className="flex -space-x-1.5">
                          {task.assignees.map((u: any) => (
                            <div
                              key={u.id}
                              className="h-6 w-6 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold flex items-center justify-center ring-2 ring-[#111114]"
                              title={u.name}
                            >
                              {u.name ? u.name[0] : 'U'}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Create Task Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Task</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    placeholder="Implement Redis Sentinel failover"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Project</label>
                  <select
                    required
                    value={taskForm.projectId}
                    onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="" className="bg-white dark:bg-[#161A23]">Select Project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id} className="bg-white dark:bg-[#161A23]">
                        [{p.key}] {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Priority</label>
                    <select
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    >
                      <option value="LOW" className="bg-white dark:bg-[#161A23]">Low</option>
                      <option value="MEDIUM" className="bg-white dark:bg-[#161A23]">Medium</option>
                      <option value="HIGH" className="bg-white dark:bg-[#161A23]">High</option>
                      <option value="URGENT" className="bg-white dark:bg-[#161A23]">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Initial Status</label>
                    <select
                      value={taskForm.status}
                      onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    >
                      {STATUS_COLUMNS.map((c) => (
                        <option key={c.id} value={c.id} className="bg-white dark:bg-[#161A23]">
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Estimated Hours</label>
                    <input
                      type="number"
                      value={taskForm.estimatedHours}
                      onChange={(e) => setTaskForm({ ...taskForm, estimatedHours: e.target.value })}
                      placeholder="8"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    placeholder="Technical scope and acceptance criteria"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
                  />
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
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-500/20 flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    <span>Deploy Task</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Task Detail Drawer */}
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-[#0C111F] border-l border-slate-200 dark:border-white/[0.08] h-full p-6 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <span className="text-xs font-mono font-bold text-blue-400">[{selectedTask.project?.key}]</span>
                <button onClick={() => setSelectedTask(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{selectedTask.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {selectedTask.description || 'No description provided.'}
                </p>
              </div>

              {/* Status Switcher in Drawer */}
              <div className="flex items-center gap-2 mb-6 p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-mono">Stage:</span>
                <select
                  value={selectedTask.status}
                  onChange={(e) => handleStatusChange(selectedTask.id, e.target.value)}
                  className="text-xs font-semibold rounded-lg px-2.5 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30"
                >
                  {STATUS_COLUMNS.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white dark:bg-[#161A23]">
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subtasks Checklist */}
              <div className="mb-6 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">Subtask Checklist</h4>
                <div className="space-y-2">
                  {(selectedTask.subtasks || []).map((st: any) => (
                    <div
                      key={st.id}
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] cursor-pointer hover:bg-slate-100/80 dark:bg-white/[0.04] transition"
                    >
                      <div
                        className={`h-4 w-4 rounded flex items-center justify-center border transition ${
                          st.isCompleted
                            ? 'bg-blue-600 border-blue-600 text-slate-900 dark:text-white shadow-sm'
                            : 'border-slate-500 bg-transparent'
                        }`}
                      >
                        {st.isCompleted && <Check size={12} />}
                      </div>
                      <span
                        className={`text-xs ${
                          st.isCompleted ? 'line-through text-slate-500' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {st.title}
                      </span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddSubtask} className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Add checklist item..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white"
                  />
                  <button type="submit" className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold">
                    Add
                  </button>
                </form>
              </div>

              {/* Comments Thread */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">Activity & Comments</h4>
                <div className="space-y-3">
                  {(selectedTask.comments || []).map((comm: any) => (
                    <div key={comm.id} className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04] text-xs">
                      <div className="flex items-center justify-between mb-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {comm.user?.name || 'Operator'}
                        </span>
                        <span className="font-mono text-[10px]">{new Date(comm.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{comm.content}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.06] text-xs text-slate-900 dark:text-white"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20">
                    Post
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
