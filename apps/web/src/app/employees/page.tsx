'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { apiFetch } from '@/lib/api';
import {
  Users,
  Search,
  Plus,
  Download,
  Upload,
  LayoutGrid,
  List,
  Mail,
  Briefcase,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    designation: '',
    departmentId: '',
    role: 'EMPLOYEE',
    employmentStatus: 'ACTIVE',
    phoneNumber: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [importCsvText, setImportCsvText] = useState('');

  const loadEmployees = () => {
    setLoading(true);
    let query = `/employees?search=${encodeURIComponent(search)}`;
    if (selectedDept) query += `&departmentId=${selectedDept}`;

    Promise.all([apiFetch(query), apiFetch('/departments')])
      .then(([empRes, deptRes]) => {
        setEmployees(empRes.data || empRes);
        setDepartments(deptRes);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEmployees();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedDept]);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      await apiFetch('/employees', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setShowAddModal(false);
      setFormData({
        name: '',
        email: '',
        designation: '',
        departmentId: '',
        role: 'EMPLOYEE',
        employmentStatus: 'ACTIVE',
        phoneNumber: '',
      });
      loadEmployees();
    } catch (err: any) {
      alert(err.message || 'Failed to add employee');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('flowops_token');
      const orgId = localStorage.getItem('flowops_org_id');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/employees/export`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Organization-Id': orgId || '',
        },
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'flowops_employees.csv';
      a.click();
    } catch (e) {
      alert('Failed to export CSV');
    }
  };

  const handleBulkImport = async () => {
    if (!importCsvText.trim()) return;
    setFormSubmitting(true);
    try {
      const lines = importCsvText.trim().split('\n');
      const parsed = lines.map((l) => {
        const [name, email, designation, role] = l.split(',').map((s) => s.trim());
        return { name, email, designation, role: role || 'EMPLOYEE' };
      });

      await apiFetch('/employees/bulk-import', {
        method: 'POST',
        body: JSON.stringify({ employees: parsed }),
      });
      setShowImportModal(false);
      setImportCsvText('');
      loadEmployees();
    } catch (err: any) {
      alert(err.message || 'Bulk import failed');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
              <Sparkles size={11} />
              <span>Talent Directory</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Employee Management</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Workforce roster, departmental assignments, and active task pipeline allocations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition shadow-sm"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition shadow-sm"
            >
              <Upload size={13} />
              <span>Bulk Import</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-xs font-semibold text-slate-900 dark:text-white shadow-lg shadow-blue-500/20 transition"
            >
              <Plus size={14} />
              <span>Add Employee</span>
            </button>
          </div>
        </div>

        {/* Filter Bar & View Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-2.5 rounded-xl glass-card">
          <div className="flex flex-1 items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:max-w-xs">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="" className="bg-white dark:bg-[#161A23]">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id} className="bg-white dark:bg-[#161A23]">
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 self-end sm:self-auto border border-slate-200 dark:border-white/[0.08] rounded-xl p-1 bg-slate-50/80 dark:bg-white/[0.02]">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs transition ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Table View"
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`p-1.5 rounded-lg text-xs transition ${
                viewMode === 'card'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Card View"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>

        {/* Directory Content */}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
            <span className="text-xs font-mono">Syncing directory...</span>
          </div>
        ) : employees.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 dark:border-white/[0.08] rounded-xl">
            <Users className="mx-auto h-10 w-10 text-slate-500 dark:text-slate-400 mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No employees found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Try modifying your filters or add a new team member.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="rounded-xl glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50/80 dark:bg-white/[0.02] uppercase text-[10px] tracking-wider text-slate-500 dark:text-slate-400 font-mono font-semibold border-b border-slate-200/80 dark:border-white/[0.06]">
                  <tr>
                    <th className="px-5 py-3.5">Employee</th>
                    <th className="px-5 py-3.5">Designation</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Workload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {employees.map((emp) => (
                    <tr
                      key={emp.id}
                      onClick={() => setSelectedEmployee(emp)}
                      className="hover:bg-slate-50 dark:bg-white/[0.03] cursor-pointer transition"
                    >
                      <td className="px-5 py-3.5 flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                          {emp.name ? emp.name[0].toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{emp.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{emp.email}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-slate-200">{emp.designation}</td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{emp.department}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {emp.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          {emp.employmentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                        {emp.assignedTasksCount || 0} tasks
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((emp) => (
              <div
                key={emp.id}
                onClick={() => setSelectedEmployee(emp)}
                className="glass-card p-5 rounded-xl cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-slate-900 dark:text-white font-black text-sm flex items-center justify-center shrink-0 shadow-md">
                      {emp.name ? emp.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{emp.name}</h4>
                      <p className="text-xs text-blue-400 font-medium mt-0.5">{emp.designation}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                    <div className="flex items-center gap-2">
                      <Mail size={13} className="text-slate-500 dark:text-slate-400" />
                      <span className="truncate">{emp.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase size={13} className="text-slate-500 dark:text-slate-400" />
                      <span>{emp.department}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-700 dark:text-slate-300">
                    {emp.assignedTasksCount || 0} deliverables
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {emp.employmentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Employee Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Add New Employee</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddEmployee} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Marcus Brody"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="marcus@company.com"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Designation</label>
                    <input
                      type="text"
                      required
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                      placeholder="Senior Engineer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Role</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                    >
                      <option value="EMPLOYEE" className="bg-white dark:bg-[#161A23]">Employee</option>
                      <option value="MANAGER" className="bg-white dark:bg-[#161A23]">Manager</option>
                      <option value="ORG_ADMIN" className="bg-white dark:bg-[#161A23]">Org Admin</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="" className="bg-white dark:bg-[#161A23]">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id} className="bg-white dark:bg-[#161A23]">
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                  >
                    {formSubmitting && <Loader2 size={14} className="animate-spin" />}
                    <span>Add Member</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Bulk Import Modal */}
        {showImportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Bulk Import Employees</h3>
                <button onClick={() => setShowImportModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-mono">
                Format: <code>Name, Email, Designation, Role</code>
              </p>

              <textarea
                rows={6}
                value={importCsvText}
                onChange={(e) => setImportCsvText(e.target.value)}
                placeholder="Jane Doe, jane@company.com, Product Designer, EMPLOYEE&#10;John Smith, john@company.com, Systems Architect, MANAGER"
                className="w-full p-3 font-mono text-xs rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 mb-4"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkImport}
                  disabled={formSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                >
                  {formSubmitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Process Import</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Employee Detail Drawer */}
        {selectedEmployee && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-[#0C111F] border-l border-slate-200 dark:border-white/[0.08] h-full p-6 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Employee Profile</h3>
                <button onClick={() => setSelectedEmployee(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-slate-900 dark:text-white font-black text-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  {selectedEmployee.name ? selectedEmployee.name[0] : 'U'}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">{selectedEmployee.name}</h4>
                  <p className="text-xs text-blue-400 font-semibold">{selectedEmployee.designation}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">{selectedEmployee.email}</p>
                </div>
              </div>

              <div className="space-y-3 font-mono">
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Department</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">{selectedEmployee.department}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Organization Role</span>
                  <p className="text-xs font-semibold text-blue-400 mt-0.5">{selectedEmployee.role}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Employment Status</span>
                  <p className="text-xs font-semibold text-emerald-400 mt-0.5">{selectedEmployee.employmentStatus}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Active Workload</span>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedEmployee.assignedTasksCount || 0} active deliverables
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
