'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Flag,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/library', label: 'Library', icon: BookOpen },
  { href: '/campaigns', label: 'Campaigns', icon: Flag },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/assistant', label: 'AI', icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-border bg-surface min-h-screen sticky top-0">
      <div className="px-6 py-6 border-b border-border">
        <span className="text-xl font-extrabold text-ink tracking-tight">Echo</span>
        <p className="text-xs text-muted mt-0.5">Content Tracker</p>
      </div>
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-colors duration-quick',
                active
                  ? 'bg-primary/10 text-primary-dark'
                  : 'text-muted hover:bg-surface-alt hover:text-ink'
              )}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border flex items-center justify-around px-2 pb-safe">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-col items-center gap-1 py-3 px-3 text-xs font-semibold transition-colors duration-quick min-w-0',
              active ? 'text-primary-dark' : 'text-faint'
            )}
          >
            <Icon size={22} strokeWidth={active ? 2.5 : 2} />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
