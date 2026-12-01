'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useSocket } from '@/lib/socket-context';
import { useTheme } from 'next-themes';
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Shield,
  Check,
  ChevronRight,
  ArrowRight,
  Wifi,
  WifiOff,
} from 'lucide-react';
import Link from 'next/link';

interface TopNavProps {
  onOpenSearch: () => void;
}

const ROUTE_LABELS: Record<string, { section: string; label: string }> = {
  '/dashboard': { section: 'Operations', label: 'Overview' },
  '/projects': { section: 'Operations', label: 'Projects' },
  '/tasks': { section: 'Operations', label: 'Tasks & Kanban' },
  '/workflows': { section: 'Operations', label: 'Workflows' },
  '/employees': { section: 'Organization', label: 'Employees' },
  '/teams': { section: 'Organization', label: 'Teams & Squads' },
  '/analytics': { section: 'Organization', label: 'Analytics' },
  '/settings/audit-logs': { section: 'System', label: 'Audit Logs' },
  '/notifications': { section: 'System', label: 'Notifications' },
  '/settings': { section: 'System', label: 'Settings' },
};

export function TopNav({ onOpenSearch }: TopNavProps) {
  const pathname = usePathname();
  const { user, organization, organizations, switchOrganization, logout } = useAuth();
  const { unreadNotifications, connected, latestEvent } = useSocket();
  const { theme, setTheme } = useTheme();

  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const routeInfo =
    ROUTE_LABELS[pathname] ||
    (pathname.startsWith('/projects/')
      ? { section: 'Operations', label: 'Project Workspace' }
      : { section: 'Workspace', label: 'Command' });

  return (
    <header className="h-16 mx-6 mt-3 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#12151C]/95 backdrop-blur-md sticky top-3 z-20 px-5 flex items-center justify-between gap-4 shadow-sm">
      {/* Workspace Switcher, Breadcrumb & Command Search */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Workspace Switcher */}
        <div className="relative shrink-0">
          <button
            onClick={() => {
              setOrgDropdownOpen(!orgDropdownOpen);
              setUserDropdownOpen(false);
              setNotifDropdownOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#161A23] hover:border-blue-500/40 text-slate-800 dark:text-slate-200 text-xs font-semibold transition"
          >
            <div className="h-5 w-5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-[10px] border border-blue-600/20">
              {organization?.name ? organization.name[0] : 'W'}
            </div>
            <span className="truncate max-w-[110px] sm:max-w-[160px]">{organization?.name || 'Workspace'}</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          {orgDropdownOpen && (
            <div className="absolute left-0 mt-2 w-64 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#161A23] shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-2 border-b border-slate-200 dark:border-white/[0.06] text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Switch Organization
              </div>
              <div className="max-h-60 overflow-y-auto py-1 space-y-0.5">
                {organizations.map((org) => {
                  const isCurrent = org.id === organization?.id;
                  return (
                    <button
                      key={org.id}
                      onClick={() => {
                        switchOrganization(org.id);
                        setOrgDropdownOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-lg flex items-center justify-between text-left text-xs hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-800 dark:text-slate-200 transition"
                    >
                      <div className="flex flex-col truncate">
                        <span className="font-semibold truncate">{org.name}</span>
                        <span className="text-[10px] font-mono text-slate-500">{org.role || 'Member'}</span>
                      </div>
                      {isCurrent && <Check size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Breadcrumb Trail */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono text-slate-400 shrink-0">
          <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
          <span>{routeInfo.section}</span>
          <ChevronRight size={13} className="text-slate-300 dark:text-slate-600" />
          <span className="text-slate-900 dark:text-slate-100 font-semibold">{routeInfo.label}</span>
        </div>

        {/* Global Command Palette Trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#161A23] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-blue-500/40 text-xs transition w-40 md:w-64 justify-between group"
        >
          <div className="flex items-center gap-2 truncate">
            <Search size={14} className="group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors shrink-0" />
            <span className="text-xs truncate">Search or run command...</span>
          </div>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-white dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06] shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: Live Socket Indicator, Theme Toggle, Notification Popover, User */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Live WebSocket Indicator */}
        <div
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-semibold ${
            connected
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
              : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-amber-700 dark:text-amber-400'
          }`}
          title={connected ? 'Socket.IO Real-time Connected' : 'Connecting to Real-time Stream...'}
        >
          {connected ? <Wifi size={11} /> : <WifiOff size={11} />}
          <span>{connected ? 'Live Stream' : 'Syncing'}</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications Bell Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifDropdownOpen(!notifDropdownOpen);
              setUserDropdownOpen(false);
              setOrgDropdownOpen(false);
            }}
            className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition"
            aria-label="Notifications"
          >
            <Bell size={17} />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 shadow-[0_0_8px_#2563EB]" />
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#161A23] shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/[0.08]">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Live Feed</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold">
                  {unreadNotifications} unread
                </span>
              </div>
              <div className="py-3 text-xs text-slate-500 dark:text-slate-400">
                {latestEvent ? (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06]">
                    <div className="text-[10px] font-mono uppercase text-blue-600 dark:text-blue-400 font-semibold">
                      {latestEvent.type}
                    </div>
                    <div className="text-xs text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                      {latestEvent.payload?.title || latestEvent.payload?.message || 'Workspace event received'}
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-2 font-mono text-[11px]">No new stream events in this session.</p>
                )}
              </div>
              <Link
                href="/notifications"
                onClick={() => setNotifDropdownOpen(false)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold transition"
              >
                <span>Open Notification Center</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          )}
        </div>

        {/* User Pill Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setUserDropdownOpen(!userDropdownOpen);
              setOrgDropdownOpen(false);
              setNotifDropdownOpen(false);
            }}
            className="flex items-center gap-2 p-1 pl-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#161A23] hover:border-blue-500/40 transition"
          >
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none">{user?.name}</span>
              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400">{user?.role}</span>
            </div>
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-sky-500 text-white font-bold text-xs flex items-center justify-center">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#161A23] shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-2.5 border-b border-slate-200 dark:border-white/[0.06]">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                  <Shield size={10} />
                  <span>{user?.role}</span>
                </div>
              </div>

              <div className="py-1 space-y-0.5">
                <Link
                  href="/settings"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition"
                >
                  <UserIcon size={14} />
                  <span>Workspace Settings</span>
                </Link>
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
