'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  GitFork,
  ShieldCheck,
  Zap,
  BarChart3,
  Sparkles,
  Kanban,
  Check,
  ChevronDown,
  Layers,
  Activity,
  Cpu,
} from 'lucide-react';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: 'What makes FlowOps different from general-purpose task managers?',
      a: 'FlowOps unites project tracking, employee capacity planning, automated trigger-condition-action rule execution, and strict multi-tenant RBAC into a single high-performance engine tailored for technology and operations scale-ups.',
    },
    {
      q: 'How does FlowOps guarantee multi-tenant data isolation?',
      a: 'Every HTTP and WebSocket request is validated by middleware that verifies organization membership and role permissions. Database queries are strictly scoped by tenant ID, preventing any unauthorized cross-tenant data leakage.',
    },
    {
      q: 'Can non-technical managers build automated workflows?',
      a: 'Yes. The no-code Workflow Automation Engine allows authorized managers to configure triggers (e.g. task overdue, status changed, high priority completed), set condition filters, and dispatch automated alerts or status updates without writing code.',
    },
    {
      q: 'Can I test all user roles with realistic sample data?',
      a: 'FlowOps includes 1-click Instant Demo Logins on the login page for Super Admin, Org Admin, Engineering Manager, and Senior Employee, pre-seeded with real projects, tasks, and telemetry.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0B0D12] text-slate-100 selection:bg-blue-500 selection:text-slate-900 dark:text-white mesh-bg">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.06] bg-[#F4F6FA] dark:bg-[#0B0D12]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-600 to-emerald-400 flex items-center justify-center text-slate-900 dark:text-white font-black text-lg shadow-lg shadow-blue-500/25">
              F
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">FlowOps</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition">Capabilities</a>
            <a href="#preview" className="hover:text-slate-900 dark:hover:text-white transition">Product Tour</a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white transition">Architecture</a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition">Pricing</a>
            <a href="#faq" className="hover:text-slate-900 dark:hover:text-white transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3 py-1.5 transition"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="text-xs font-bold text-slate-900 dark:text-white bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 px-4 py-2 rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center gap-1.5"
            >
              <span>Live Workspace</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 px-6 overflow-hidden text-center">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-blue-600/20 via-sky-600/20 to-emerald-500/15 blur-[160px] pointer-events-none rounded-full" />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-xs font-mono font-medium mb-8 backdrop-blur-md shadow-glow">
            <Sparkles size={13} className="text-blue-400" />
            <span>Next-Generation Operations Infrastructure</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6">
            One Platform. <br />
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              Complete Operational Control.
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
            Orchestrate cross-functional squads, automate critical business workflows, monitor deliverable velocity, and unify organizational intelligence with zero friction.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-500 hover:opacity-95 shadow-xl shadow-blue-500/25 transition flex items-center justify-center gap-2"
            >
              <span>Launch Live Workspace</span>
              <ArrowRight size={15} />
            </Link>
            <a
              href="#preview"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.03] hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] transition flex items-center justify-center gap-2"
            >
              <span>Explore Architecture</span>
            </a>
          </div>

          {/* Micro badges */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-400" /> Multi-Tenant Scoped</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-400" /> Server-Enforced RBAC</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-400" /> Real-Time Socket Gateway</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-400" /> Rule Engine Automation</span>
          </div>
        </div>
      </section>

      {/* Product Dashboard Preview Showcase */}
      <section id="preview" className="max-w-6xl mx-auto px-6 mb-28">
        <div className="relative rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#12151C]/90 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.06] mb-4">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-rose-500/70" />
              <div className="h-3 w-3 rounded-full bg-blue-500/70" />
              <div className="h-3 w-3 rounded-full bg-emerald-500/70" />
              <span className="text-xs text-slate-500 ml-2 font-mono">flowops.app/command-center</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE TELEMETRY</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-2">
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold uppercase">Active Projects</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">12</div>
              <span className="text-[10px] text-emerald-400 font-medium">94% on-track health</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold uppercase">Sprint Velocity</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">94.2%</div>
              <span className="text-[10px] text-emerald-400 font-medium">Verified deliverables</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold uppercase">Rules Executed</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">1,480</div>
              <span className="text-[10px] text-blue-400 font-medium">0 manual bottlenecks</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold uppercase">Productivity Index</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">88 / 100</div>
              <span className="text-[10px] text-emerald-400 font-medium">Formula-driven transparency</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-medium mb-3">
            <Cpu size={13} />
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Engineered for High-Velocity Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl">
            <div className="h-11 w-11 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-5 border border-blue-500/20">
              <Kanban size={22} />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Linear-Style Kanban & Task Engine</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Multi-view execution switcher with subtasks, threaded comments, real-time status transitions, and PostgreSQL persistence.
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-5 border border-emerald-500/20">
              <GitFork size={22} />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Rule-Based Automation Engine</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Formulate Trigger → Conditions → Actions rules to dispatch manager alerts, update statuses, and log audit entries automatically.
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-5 border border-emerald-500/20">
              <BarChart3 size={22} />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Transparent Productivity Analytics</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Algorithmic performance metrics, sprint completion velocity, department capacity meters, and one-click CSV report exports.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase font-mono tracking-widest text-blue-400 font-bold mb-3">Predictable Plans</h2>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Scale Without Operational Overhead</p>
          <p className="text-xs text-slate-500 mt-2 font-mono">*Preview tier structure</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Starter', price: '$29', desc: 'For growing teams streamlining operational delivery.', features: ['Up to 15 team members', 'Kanban & List workstreams', 'Basic rule automation', 'Standard analytics'] },
            { name: 'Growth', price: '$79', desc: 'For scale-ups orchestrating multi-department squads.', features: ['Up to 100 team members', 'Advanced workflow builder', 'Full security audit logging', 'Custom CSV report exports', 'Priority Socket.IO rooms'], popular: true },
            { name: 'Enterprise', price: '$199', desc: 'Maximum control, dedicated isolation, and SLAs.', features: ['Unlimited members & teams', 'Dedicated database cluster', 'Custom action webhooks', 'SOC2 / ISO27001 readiness', '24/7 dedicated support'] },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`p-8 rounded-xl border flex flex-col justify-between transition-all ${
                plan.popular
                  ? 'border-blue-500/70 bg-gradient-to-b from-blue-950/40 via-[#0C1222] to-[#111114] shadow-2xl shadow-blue-500/10'
                  : 'border-slate-200/80 dark:border-white/[0.06] bg-white dark:bg-[#12151C]/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-base font-bold text-slate-900 dark:text-white">{plan.name}</span>
                  {plan.popular && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      Popular
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-extrabold text-slate-900 dark:text-white font-mono">{plan.price}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">{plan.desc}</p>
                <div className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Check size={14} className="text-blue-400 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href="/login"
                className={`w-full py-2.5 rounded-xl text-center text-xs font-bold transition ${
                  plan.popular
                    ? 'bg-gradient-to-r from-blue-600 to-sky-600 text-slate-900 dark:text-white shadow-lg shadow-blue-500/25'
                    : 'bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08]'
                }`}
              >
                Launch Workspace
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-20 border-t border-slate-200/80 dark:border-white/[0.06]">
        <div className="text-center mb-12">
          <h2 className="text-xs uppercase font-mono tracking-widest text-blue-400 font-bold mb-3">Answers</h2>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white">Frequently Asked Questions</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div key={index} className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02] overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition"
              >
                <span>{faq.q}</span>
                <ChevronDown size={15} className={`text-slate-500 dark:text-slate-400 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === index && (
                <div className="p-4 pt-0 text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-white/[0.04]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="p-12 rounded-xl border border-blue-500/30 bg-gradient-to-b from-blue-950/40 via-[#111114] to-[#09090B] shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
              Ready for Complete Operational Control?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-8 leading-relaxed">
              Empower engineering, product, and operations squads with unified, real-time command.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-xs text-slate-900 dark:text-white bg-gradient-to-r from-blue-600 via-sky-600 to-emerald-500 hover:opacity-95 shadow-xl shadow-blue-500/25 transition"
            >
              <span>Explore Live Workspace</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/[0.06] py-10 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-sans font-bold text-slate-700 dark:text-slate-300">
            <div className="h-6 w-6 rounded-lg bg-blue-600 flex items-center justify-center text-slate-900 dark:text-white text-xs font-black">
              F
            </div>
            <span>FlowOps SaaS</span>
          </div>
          <div>© {new Date().getFullYear()} FlowOps Inc. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-slate-700 dark:text-slate-300">Security</Link>
            <Link href="/login" className="hover:text-slate-700 dark:text-slate-300">Privacy</Link>
            <Link href="/login" className="hover:text-slate-700 dark:text-slate-300">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
