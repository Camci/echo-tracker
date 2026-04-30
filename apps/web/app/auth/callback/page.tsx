'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { services } from '@echo/shared';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');

    if (code) {
      // Let Supabase handle the session from URL
      router.push('/dashboard');
    } else {
      router.push('/sign-in');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-muted text-sm">Signing you in…</p>
      </div>
    </div>
  );
}
