// frontend/components/ui/Auth/GoogleSignInButton.tsx
'use client';

import { LogIn } from 'lucide-react';
import { useState } from 'react';

/**
 * Custom hook to handle simulated authentication logic.
 * In a production app, this would use NextAuth.js.
 */
const useAuth = () => {
  const [isClient] = useState(true);

  const signIn = () => {
    if (isClient) {
      // Simulate setting a user session
      localStorage.setItem('userEmail', 'demo@bomstudio.pro');
      // Force a reload to update the root layout state
      window.location.reload();
    }
  };

  return { signIn };
};

export const GoogleSignInButton: React.FC = () => {
  const { signIn } = useAuth();

  return (
    <button
      onClick={signIn}
      className="
        group relative w-full md:w-auto mt-8
        inline-flex items-center justify-center gap-3
        bg-white border border-gray-200 hover:border-gray-300
        text-text-main font-medium py-3 px-8 rounded-full
        shadow-sm hover:shadow-md transition-all duration-200 ease-out
      "
    >
      {/* Google G Icon Placeholder or Lucide Icon */}
      <LogIn size={20} className="text-primary-blue transition-transform group-hover:scale-110" />
      <span>Continue with Google (Demo)</span>
    </button>
  );
};