'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Flag,
  Calendar,
  Sparkles,
  UserCircle,
  LogOut,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSessionStore, useAuthActions } from '@echo/shared';
import { toast } from 'sonner';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/library', label: 'Library', icon: BookOpen },
  { href: '/campaigns', label: 'Campaigns', icon: Flag },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/assistant', label: 'AI', icon: Sparkles },
];

function AvatarButton({ initials, displayName }: { initials: string; displayName: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { signOut } = useAuthActions();

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut.mutateAsync();
      router.push('/sign-in');
    } catch {
      toast.error('Sign out failed');
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/15 text-primary-dark font-bold text-sm hover:bg-primary/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Account menu"
        title={displayName}
      >
        {initials ? (
          <span>{initials}</span>
        ) : (
          <UserCircle size={20} />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-surface border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-border">
            <p className="text-xs font-bold text-ink truncate">{displayName || 'Account'}</p>
          </div>
          <button
            onClick={() => { setOpen(false); router.push('/profile'); }}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-ink hover:bg-surface-alt transition-colors"
          >
            <Settings size={15} className="text-muted" />
            Profile settings
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-red-500 hover:bg-surface-alt transition-colors"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function Sidebar() {
  const pathname = usePathname();
  const profile = useSessionStore((s) => s.profile);
  const initials = getInitials(profile?.displayName ?? '');

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-border bg-surface min-h-screen sticky top-0">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border">
        <div>
          <span className="text-xl font-extrabold text-ink tracking-tight">Echo</span>
          <p className="text-xs text-muted mt-0.5">Content Tracker</p>
        </div>
        <AvatarButton initials={initials} displayName={profile?.displayName ?? ''} />
      </div>

      {/* Nav links */}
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

/** Top bar shown only on mobile (md:hidden) — Echo logo left, avatar right */
export function MobileTopBar() {
  const profile = useSessionStore((s) => s.profile);
  const initials = getInitials(profile?.displayName ?? '');

  return (
    <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-surface sticky top-0 z-40">
      <span className="text-lg font-extrabold text-ink tracking-tight">Echo</span>
      <AvatarButton initials={initials} displayName={profile?.displayName ?? ''} />
    </div>
  );
}
