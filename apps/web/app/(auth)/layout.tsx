export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-ink">Echo</h1>
          <p className="text-muted mt-1 text-sm">Content planning & performance tracker</p>
        </div>
        {children}
      </div>
    </div>
  );
}
