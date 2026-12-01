'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth-context';
import { apiFetch } from '@/lib/api';
import {
  Search,
  Users,
  Network,
  FolderKanban,
  CheckSquare,
  X,
  ArrowRight,
  Loader2,
  Terminal,
  Sun,
  Moon,
  LayoutDashboard,
  GitFork,
  BarChart3,
  ShieldAlert,
  Settings,
  LogOut,
  Clock,
  Sparkles,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'command' | 'task' | 'project' | 'employee' | 'team';
  icon: React.ReactNode;
  action: () => void;
  shortcut?: string;
}

const RECENT_STORAGE_KEY = 'flowops_recent_searches';

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'commands' | 'tasks' | 'projects' | 'people'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [results, setResults] = useState<{
    employees: any[];
    teams: any[];
    projects: any[];
    tasks: any[];
  }>({ employees: [], teams: [], projects: [], tasks: [] });
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { logout } = useAuth();

  // Load recent searches on open
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(RECENT_STORAGE_KEY);
        if (saved) setRecentSearches(JSON.parse(saved));
      } catch {
        // ignore storage errors
      }
      setSelectedIndex(0);
    } else if (!isOpen) {
      setQuery('');
      setActiveTab('all');
    }
  }, [isOpen]);

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean || clean.startsWith('>')) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((x) => x !== clean)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Fetch remote search results
  useEffect(() => {
    const cleanQuery = query.startsWith('>') ? '' : query.trim();
    if (!cleanQuery) {
      setResults({ employees: [], teams: [], projects: [], tasks: [] });
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      apiFetch(`/search?q=${encodeURIComponent(cleanQuery)}`)
        .then((data) => setResults(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [query]);

  const navigateTo = useCallback(
    (url: string) => {
      if (query.trim()) saveRecentSearch(query);
      onClose();
      router.push(url);
    },
    [onClose, query, router, saveRecentSearch]
  );

  // Built-in quick commands
  const quickCommands: CommandItem[] = useMemo(
    () => [
      {
        id: 'cmd-dashboard',
        title: 'Go to Overview Dashboard',
        subtitle: 'KPIs, delivery velocity & operational command',
        category: 'command',
        icon: <LayoutDashboard size={15} className="text-blue-400" />,
        action: () => navigateTo('/dashboard'),
        shortcut: 'G D',
      },
      {
        id: 'cmd-tasks',
        title: 'Open Tasks & Kanban Board',
        subtitle: 'Manage sprint tasks, checklists & status',
        category: 'command',
        icon: <CheckSquare size={15} className="text-blue-400" />,
        action: () => navigateTo('/tasks'),
        shortcut: 'G T',
      },
      {
        id: 'cmd-projects',
        title: 'View Projects Portfolio',
        subtitle: 'Track project health & milestones',
        category: 'command',
        icon: <FolderKanban size={15} className="text-emerald-400" />,
        action: () => navigateTo('/projects'),
        shortcut: 'G P',
      },
      {
        id: 'cmd-workflows',
        title: 'Workflow Automation Engine',
        subtitle: 'Configure trigger-condition-action rules',
        category: 'command',
        icon: <GitFork size={15} className="text-sky-400" />,
        action: () => navigateTo('/workflows'),
        shortcut: 'G W',
      },
      {
        id: 'cmd-analytics',
        title: 'Open Deep Analytics',
        subtitle: 'Team velocity, throughput & SLA metrics',
        category: 'command',
        icon: <BarChart3 size={15} className="text-emerald-400" />,
        action: () => navigateTo('/analytics'),
      },
      {
        id: 'cmd-audit',
        title: 'Inspect Audit Logs',
        subtitle: 'Immutable tenant security & action trail',
        category: 'command',
        icon: <ShieldAlert size={15} className="text-rose-400" />,
        action: () => navigateTo('/settings/audit-logs'),
      },
      {
        id: 'cmd-settings',
        title: 'Workspace Settings',
        subtitle: 'Organization profile & security preferences',
        category: 'command',
        icon: <Settings size={15} className="text-slate-500 dark:text-slate-500 dark:text-slate-400" />,
        action: () => navigateTo('/settings'),
      },
      {
        id: 'cmd-theme',
        title: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle Obsidian Dark / Warm Stone theme',
        category: 'command',
        icon: theme === 'dark' ? <Sun size={15} className="text-blue-400" /> : <Moon size={15} className="text-blue-500" />,
        action: () => {
          setTheme(theme === 'dark' ? 'light' : 'dark');
          onClose();
        },
        shortcut: 'Theme',
      },
      {
        id: 'cmd-logout',
        title: 'Sign Out of Workspace',
        subtitle: 'End current authenticated session',
        category: 'command',
        icon: <LogOut size={15} className="text-rose-400" />,
        action: () => {
          onClose();
          logout();
        },
      },
    ],
    [logout, navigateTo, onClose, setTheme, theme]
  );

  // Build unified flat list of visible items for keyboard navigation
  const visibleItems: CommandItem[] = useMemo(() => {
    const items: CommandItem[] = [];
    const cmdQuery = query.startsWith('>') ? query.slice(1).trim().toLowerCase() : query.trim().toLowerCase();

    if (activeTab === 'all' || activeTab === 'commands') {
      const filteredCmds = cmdQuery
        ? quickCommands.filter(
            (c) => c.title.toLowerCase().includes(cmdQuery) || c.subtitle.toLowerCase().includes(cmdQuery)
          )
        : quickCommands.slice(0, query ? 0 : 6);
      items.push(...filteredCmds);
    }

    if (!query.startsWith('>')) {
      if (activeTab === 'all' || activeTab === 'tasks') {
        results.tasks.forEach((t) =>
          items.push({
            id: `task-${t.id}`,
            title: t.title,
            subtitle: `${t.projectName || 'Task'} • ${t.status} • ${t.priority}`,
            category: 'task',
            icon: <CheckSquare size={15} className="text-blue-400" />,
            action: () => navigateTo('/tasks'),
          })
        );
      }

      if (activeTab === 'all' || activeTab === 'projects') {
        results.projects.forEach((p) =>
          items.push({
            id: `proj-${p.id}`,
            title: `[${p.key}] ${p.name}`,
            subtitle: `Status: ${p.status} • Health: ${p.health}`,
            category: 'project',
            icon: <FolderKanban size={15} className="text-emerald-400" />,
            action: () => navigateTo(`/projects/${p.id}`),
          })
        );
      }

      if (activeTab === 'all' || activeTab === 'people') {
        results.employees.forEach((e) =>
          items.push({
            id: `emp-${e.id}`,
            title: e.name,
            subtitle: `${e.designation} • ${e.department || 'General'}`,
            category: 'employee',
            icon: <Users size={15} className="text-emerald-400" />,
            action: () => navigateTo('/employees'),
          })
        );
        results.teams.forEach((t) =>
          items.push({
            id: `team-${t.id}`,
            title: t.name,
            subtitle: t.description || 'Squad Unit',
            category: 'team',
            icon: <Network size={15} className="text-sky-400" />,
            action: () => navigateTo('/teams'),
          })
        );
      }
    }

    return items;
  }, [activeTab, navigateTo, query, quickCommands, results]);

  // Clamp selected index when list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [visibleItems.length, activeTab]);

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (visibleItems.length > 0 ? (prev + 1) % visibleItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          visibleItems.length > 0 ? (prev - 1 + visibleItems.length) % visibleItems.length : 0
        );
      } else if (e.key === 'Enter' && visibleItems[selectedIndex]) {
        e.preventDefault();
        visibleItems[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, selectedIndex, visibleItems]);

  if (!isOpen) return null;

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'commands', label: 'Commands' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'projects', label: 'Projects' },
    { id: 'people', label: 'People & Squads' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.12] rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Search Input Box */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-white/[0.08] gap-3">
          {query.startsWith('>') ? (
            <Terminal size={18} className="text-emerald-400 shrink-0" />
          ) : (
            <Search size={18} className="text-blue-400 shrink-0" />
          )}
          <input
            type="text"
            placeholder="Search tasks, projects, people, or type '>' for commands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent border-0 text-slate-900 dark:text-white placeholder:text-slate-500 dark:text-slate-500 focus:outline-none text-sm"
          />
          {loading && <Loader2 size={16} className="animate-spin text-blue-400 shrink-0" />}
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            <X size={17} />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="px-4 py-2 border-b border-slate-200/80 dark:border-white/[0.06] bg-black/20 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                  : 'text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:bg-white/[0.04] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Recent Searches when idle */}
        {!query && recentSearches.length > 0 && (
          <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2 bg-white/[0.01]">
            <div className="flex items-center gap-2 overflow-x-auto">
              <Clock size={12} className="text-slate-500 dark:text-slate-500 shrink-0" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-500 shrink-0">Recent:</span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-2 py-0.5 rounded bg-slate-100/80 dark:bg-white/[0.04] hover:bg-blue-500/15 text-[11px] text-slate-700 dark:text-slate-700 dark:text-slate-300 hover:text-blue-300 border border-slate-200/80 dark:border-white/[0.06] transition shrink-0"
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setRecentSearches([]);
                localStorage.removeItem(RECENT_STORAGE_KEY);
              }}
              className="text-[10px] font-mono text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:text-slate-700 dark:text-slate-300 shrink-0"
            >
              Clear
            </button>
          </div>
        )}

        {/* Results Body */}
        <div className="max-h-96 overflow-y-auto p-2.5 space-y-1">
          {visibleItems.length === 0 && !loading && (
            <div className="py-10 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400 text-xs font-mono">
              {query ? `No matching records or commands for "${query}".` : 'No commands available.'}
            </div>
          )}

          {visibleItems.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                onClick={item.action}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition group ${
                  isSelected
                    ? 'bg-blue-500/12 border border-blue-500/30'
                    : 'hover:bg-slate-100/80 dark:bg-white/[0.04] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isSelected
                        ? 'bg-blue-500/15 border-blue-500/30'
                        : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.06]'
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs font-bold truncate ${isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-800 dark:text-slate-800 dark:text-slate-200'}`}>
                      {item.title}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  {item.shortcut ? (
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-[10px] font-mono text-slate-500 dark:text-slate-500 dark:text-slate-400">
                      {item.shortcut}
                    </kbd>
                  ) : (
                    <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-500">{item.category}</span>
                  )}
                  <ArrowRight
                    size={13}
                    className={`transition ${
                      isSelected ? 'text-blue-400 translate-x-0.5' : 'text-zinc-600 opacity-0 group-hover:opacity-100'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-white/[0.08] bg-black/40 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span>
              Navigate: <kbd className="px-1 py-0.5 rounded bg-white/[0.06]">↑</kbd>{' '}
              <kbd className="px-1 py-0.5 rounded bg-white/[0.06]">↓</kbd>
            </span>
            <span>
              Run: <kbd className="px-1 py-0.5 rounded bg-white/[0.06]">↵</kbd>
            </span>
            <span className="hidden sm:inline text-blue-400/80">
              <Sparkles size={11} className="inline mr-1" />
              Type &gt; for commands
            </span>
          </div>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
