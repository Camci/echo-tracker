import { Sidebar, BottomNav } from '@/components/layout/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-4 py-6 pb-24 md:pb-8">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
