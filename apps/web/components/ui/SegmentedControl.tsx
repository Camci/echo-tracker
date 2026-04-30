import { cn } from '@/lib/utils';

interface SegmentedControlProps<T extends string> {
  options: readonly T[] | T[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({ options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <div className={cn('flex gap-1 bg-surface-alt rounded-pill p-1 w-fit flex-wrap', className)}>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={cn(
            'px-4 py-1.5 rounded-pill text-sm font-semibold transition-all duration-quick',
            value === opt
              ? 'bg-ink text-white shadow-sm'
              : 'text-muted hover:text-ink'
          )}
        >
          {opt.charAt(0).toUpperCase() + opt.slice(1)}
        </button>
      ))}
    </div>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  color?: 'mint' | 'amber' | 'primary' | 'lavender' | 'blue' | 'danger' | 'muted';
}

export function Badge({ children, color = 'muted' }: BadgeProps) {
  const colorMap: Record<string, string> = {
    mint: 'bg-mint/15 text-mint',
    amber: 'bg-amber/20 text-amber',
    primary: 'bg-primary/15 text-primary-dark',
    lavender: 'bg-lavender/15 text-lavender',
    blue: 'bg-blue/15 text-blue',
    danger: 'bg-danger/15 text-danger',
    muted: 'bg-surface-alt text-muted',
  };
  return (
    <span className={cn('inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold', colorMap[color])}>
      {children}
    </span>
  );
}
