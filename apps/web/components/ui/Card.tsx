import { cn } from '@/lib/utils';

interface CardProps {
  accent?: string;
  eyebrow?: string;
  title?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export function Card({ accent, eyebrow, title, className, children, onClick }: CardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      className={cn(
        'w-full text-left bg-surface rounded-lg border border-border shadow-sm overflow-hidden',
        onClick && 'hover:opacity-90 transition-opacity duration-quick cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {accent && <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />}
      <div className="p-5 flex flex-col gap-3">
        {(eyebrow || title) && (
          <div className="flex flex-col gap-1">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{eyebrow}</p>
            )}
            {title && <h3 className="text-lg font-extrabold text-ink">{title}</h3>}
          </div>
        )}
        {children}
      </div>
    </Tag>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <Card className="border-dashed">
      <p className="font-bold text-ink">{title}</p>
      {body && <p className="text-sm text-muted">{body}</p>}
    </Card>
  );
}
