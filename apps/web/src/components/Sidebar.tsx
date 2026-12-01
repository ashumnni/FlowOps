'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Network,
  FolderKanban,
  CheckSquare,
  GitFork,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const { organization, user } = useAuth();

  const navGroups = [
    {
      title: 'Operations',
      items: [
        { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Projects', href: '/projects', icon: FolderKanban },
        { label: 'Tasks', href: '/tasks', icon: CheckSquare },
        { label: 'Workflows', href: '/workflows', icon: GitFork },
      ],
    },
    {
      title: 'Organization',
      items: [
        { label: 'Employees', href: '/employees', icon: Users },
        { label: 'Teams', href: '/teams', icon: Network },
        { label: 'Analytics', href: '/analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Audit Logs', href: '/settings/audit-logs', icon: ShieldAlert },
        { label: 'Notifications', href: '/notifications', icon: Bell },
        { label: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ];

  return (
    <aside
      className={`fixed left-3 top-3 bottom-3 z-30 transition-all duration-300 flex flex-col rounded-2xl border bg-white/95 dark:bg-[#12151C]/95 backdrop-blur-md border-slate-200 dark:border-white/[0.08] shadow-lg shadow-slate-900/[0.05] dark:shadow-black/40 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-white/[0.08]">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-600/25 shrink-0 group-hover:scale-105 transition-transform duration-200">
            F
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-slate-900 dark:text-white text-base leading-none flex items-center gap-1.5">
                FlowOps
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              <span className="text-[10px] uppercase font-mono font-semibold tracking-widest text-blue-600 dark:text-blue-400 mt-1">
                Ops Suite
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition"
          aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          title="Toggle Sidebar (⌘B)"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Organization Badge */}
      {!collapsed && organization && (
        <div className="mx-3 my-3 p-2.5 rounded-xl bg-slate-50 dark:bg-[#161A23] border border-slate-200/80 dark:border-white/[0.07] hover:border-blue-500/40 transition-colors">
          <div className="flex items-center justify-between mb-0.5">
            <span className="text-[10px] uppercase tracking-wider font-mono font-semibold text-slate-500 dark:text-slate-400">
              Active Tenant
            </span>
            <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{organization.name}</div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <div className="px-3 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {group.title}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && item.href !== '/settings' && pathname.startsWith(item.href)) ||
                  (item.href === '/settings' && pathname === '/settings');

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-sm shadow-blue-600/25'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      size={17}
                      className={`shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'
                      }`}
                    />
                    {!collapsed && <span className="tracking-tight">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Keyboard Shortcut Hint + User Profile Footer */}
      <div className="p-3 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2">
        {!collapsed && (
          <div className="flex items-center justify-between px-2 text-[10px] font-mono text-slate-400">
            <span>Palette: <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">⌘K</kbd></span>
            <span>Rail: <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">⌘B</kbd></span>
          </div>
        )}
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-[#161A23] border border-slate-200/80 dark:border-white/[0.06]">
          <div className="relative">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12151C]" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{user?.name}</span>
              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 truncate">{user?.role}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
