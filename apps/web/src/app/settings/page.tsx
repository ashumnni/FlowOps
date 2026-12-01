'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useAuth } from '@/lib/auth-context';
import { apiFetch } from '@/lib/api';
import {
  Building2,
  Users,
  UserPlus,
  Loader2,
  X,
  Sparkles,
} from 'lucide-react';

export default function SettingsPage() {
  const { organization, user } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [orgName, setOrgName] = useState('');
  const [savingOrg, setSavingOrg] = useState(false);

  // Invite modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('EMPLOYEE');
  const [inviting, setInviting] = useState(false);

  const loadMembers = () => {
    setLoading(true);
    apiFetch('/organizations/members')
      .then((res) => setMembers(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (organization?.name) {
      setOrgName(organization.name);
    }
    loadMembers();
  }, [organization?.name]);

  const handleUpdateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOrg(true);
    try {
      await apiFetch('/organizations/current', {
        method: 'PATCH',
        body: JSON.stringify({ name: orgName }),
      });
      alert('Workspace profile updated successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to update workspace');
    } finally {
      setSavingOrg(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      await apiFetch('/organizations/members/invite', {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      alert(`Invitation sent to ${inviteEmail}`);
      setShowInviteModal(false);
      setInviteEmail('');
      loadMembers();
    } catch (err: any) {
      alert(err.message || 'Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 font-mono text-[11px] mb-2 border border-blue-500/20">
            <Sparkles size={11} />
            <span>Workspace Administration</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Organization Configuration</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure multi-tenant policies, workspace profile branding, and role-based permissions.
          </p>
        </div>

        {/* Organization Profile Card */}
        <div className="glass-card p-6 sm:p-8 rounded-xl">
          <div className="flex items-center gap-2 mb-4">
            <Building2 size={18} className="text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Workspace Identity</h3>
          </div>

          <form onSubmit={handleUpdateOrg} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Company / Organization Name</label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tenant Slug</label>
              <input
                type="text"
                disabled
                value={organization?.slug || ''}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-white/[0.05] text-xs text-slate-500 cursor-not-allowed font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={savingOrg}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
            >
              {savingOrg && <Loader2 size={14} className="animate-spin" />}
              <span>Save Configuration</span>
            </button>
          </form>
        </div>

        {/* Members & Roles Card */}
        <div className="glass-card p-6 sm:p-8 rounded-xl">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Active Members & Roles</h3>
            </div>

            <button
              onClick={() => setShowInviteModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-slate-900 dark:text-white shadow-md shadow-blue-500/20"
            >
              <UserPlus size={14} />
              <span>Invite Colleague</span>
            </button>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 font-mono">Loading members...</div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {members.map((m) => (
                <div key={m.id} className="py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      {m.name ? m.name[0] : 'U'}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{m.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{m.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {m.role}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{m.designation || 'Staff'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Invite Member Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-md bg-white dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.1] rounded-xl shadow-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Invite Workspace Member</h3>
                <button onClick={() => setShowInviteModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleInvite} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Assigned Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white"
                  >
                    <option value="EMPLOYEE" className="bg-white dark:bg-[#161A23]">Employee</option>
                    <option value="MANAGER" className="bg-white dark:bg-[#161A23]">Manager</option>
                    <option value="ORG_ADMIN" className="bg-white dark:bg-[#161A23]">Org Admin</option>
                  </select>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 flex items-center gap-1.5 shadow-md shadow-blue-500/25"
                  >
                    {inviting && <Loader2 size={14} className="animate-spin" />}
                    <span>Send Invitation</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
