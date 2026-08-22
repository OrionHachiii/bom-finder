// frontend/app/dashboard/page.tsx
'use client';

import { Dashboard } from '../../components/sections/Dashboard';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  // Redirect unauthenticated users to the login page.
  useEffect(() => {
    if (!isDemoMode && status === 'unauthenticated') {
      router.push('/login');
    }
  }, [isDemoMode, status, router]);

  if (!isDemoMode && status === 'loading') return null;

  return <Dashboard />;
}
