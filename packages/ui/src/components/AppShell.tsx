'use client';

import * as React from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavGroup {
  heading: string;
  items: readonly NavItem[];
}

export interface AppShellProps {
  portalTitle: string;
  institutionName: string;
  institutionCode?: string;
  userName?: string;
  userRole?: string;
  navGroups: readonly NavGroup[];
  children: React.ReactNode;
}

export function AppShell({
  portalTitle,
  institutionName,
  institutionCode,
  userName = 'Signed-in User',
  userRole = 'Staff',
  navGroups,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const renderNav = () => (
    <nav aria-label={`${portalTitle} navigation`} className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {navGroups.map((group) => (
        <div key={group.heading}>
          {!sidebarCollapsed ? (
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
              {group.heading}
            </p>
          ) : null}
          <ul className="mt-2 space-y-1">
            {group.items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex items-center rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
                    item.active
                      ? 'bg-white/12 font-semibold text-white shadow-[inset_2px_0_0_#5fc4b8]'
                      : 'text-white/70 hover:bg-white/[0.07] hover:text-white'
                  }`}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  {sidebarCollapsed ? item.label.slice(0, 2).toUpperCase() : item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] text-ink">
      <aside
        className={`relative hidden shrink-0 flex-col bg-[#18364b] text-white transition-[width] duration-200 md:flex ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#18364b]">N</span>
          {!sidebarCollapsed ? (
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold tracking-[0.12em] text-white">NCLMS</p>
              <p className="mt-0.5 truncate text-[11px] text-white/55">{portalTitle}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="ml-auto rounded-lg p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
        {renderNav()}
        {!sidebarCollapsed ? (
          <div className="border-t border-white/10 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Workspace</p>
            <p className="mt-1 truncate text-xs font-medium text-white/85">{institutionName}</p>
            <p className="mt-1 text-[11px] text-white/45">Role-scoped access</p>
          </div>
        ) : null}
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="flex w-[ min(84vw, 300px)] flex-col bg-[#18364b] text-white">
            <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#18364b]">N</span>
                <span className="text-xs font-bold tracking-[0.12em]">NCLMS</span>
              </div>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
          </div>
          <button type="button" className="flex-1 bg-slate-950/45" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)} />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-[76px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-[#18364b]">{institutionName}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[11px] text-slate-500">{portalTitle}</span>
                {institutionCode ? <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">{institutionCode}</span> : null}
              </div>
            </div>
          </div>
          <div className="ml-3 flex shrink-0 items-center gap-3">
            <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-[#eaf2f3] text-xs font-semibold text-[#1d6665] sm:flex">
              {userName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </span>
            <div className="hidden text-right sm:block">
              <p className="max-w-[180px] truncate text-xs font-semibold text-slate-800">{userName}</p>
              <p className="mt-0.5 text-[10px] text-slate-500">{userRole}</p>
            </div>
          </div>
        </header>
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
