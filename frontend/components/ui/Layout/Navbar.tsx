// frontend/components/ui/Layout/Navbar.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
// Briefcase icon for the workspace navigation item.
import { LayoutGrid, FolderHeart, User, ChevronDown, Home, LogIn, LogOut, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession, signOut } from "next-auth/react";
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';

export const Navbar = () => {
  const { data: session } = useSession();
  const user = session?.user;
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
  const router = useRouter();
  const pathname = usePathname();

  const [isScrolled, setIsScrolled] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        window.removeEventListener('scroll', handleScroll);
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Logo / Home: return to the landing page.
  const handleHomeClick = (e: React.MouseEvent) => {
      e.preventDefault();
      router.push('/');
  };

  // Workspace: open the dashboard.
  const handleWorkspaceClick = (e: React.MouseEvent) => {
      e.preventDefault();
      router.push('/dashboard');
  };

  // Projects: open the library for signed-in users, otherwise show login.
  const handleMyProjectsClick = (e: React.MouseEvent) => {
      e.preventDefault();
      if (user || isDemoMode) {
          router.push('/my-projects');
      } else {
          router.push('/login');
      }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/90 backdrop-blur-md border-b border-gray-200 py-3 shadow-sm' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">

        {/* Logo -> Home */}
        <a href="/" onClick={handleHomeClick} className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900 hover:opacity-80 transition group">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
            <LayoutGrid size={18} />
          </div>
          <span className="hidden sm:inline">BOM FINDER</span>
        </a>

        {/* Center Nav (3 Tabs) */}
        <div className="hidden md:flex items-center gap-1 bg-white/50 backdrop-blur-sm border border-gray-200/50 rounded-full px-2 py-1 shadow-sm absolute left-1/2 transform -translate-x-1/2">

          {/* Home Tab */}
          <button
            onClick={handleHomeClick}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full transition-all ${pathname === '/' ? 'bg-white text-slate-900 shadow-sm' : 'text-gray-600 hover:text-slate-900 hover:bg-white'}`}
          >
             <Home size={16} /> <span>Home</span>
          </button>

          {/* Workspace Tab (New) */}
          <button
            onClick={handleWorkspaceClick}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full transition-all ${pathname === '/dashboard' ? 'bg-white text-slate-900 shadow-sm' : 'text-gray-600 hover:text-slate-900 hover:bg-white'}`}
          >
             <Briefcase size={16} /> <span>Workspace</span>
          </button>

          {/* My Projects Tab */}
          <button
            onClick={handleMyProjectsClick}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full transition-all ${pathname === '/my-projects' ? 'bg-white text-primary-blue shadow-sm' : 'text-gray-600 hover:text-primary-blue hover:bg-white'}`}
          >
             <FolderHeart size={16} /> <span>Projects</span>
          </button>
        </div>

        {/* User Area */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="relative" ref={menuRef}>
                <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 px-2 py-1.5 pr-3 rounded-full border border-gray-200 bg-white hover:bg-gray-50 transition-all shadow-sm"
                >
                    {user.image ? (
                        <Image src={user.image} alt="Avatar" width={32} height={32} unoptimized className="w-8 h-8 rounded-full border border-gray-100" />
                    ) : (
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {user.name?.[0] || "U"}
                        </div>
                    )}
                    <span className="text-sm font-bold text-slate-700 max-w-[100px] truncate hidden sm:block">
                        {user.name}
                    </span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {showProfileMenu && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden py-2 z-50"
                        >
                            <div className="px-5 py-3 border-b border-gray-50 mb-1">
                                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Signed in as</p>
                                <p className="text-sm font-bold text-slate-900 truncate">{user.email}</p>
                            </div>
                            <div className="px-2 space-y-1">
                                <MenuItem icon={FolderHeart} label="My Projects" onClick={() => router.push("/my-projects")} />
                                <MenuItem icon={User} label="My Profile" onClick={() => router.push("/profile")} />
                            </div>
                            <div className="border-t border-gray-50 mt-2 pt-2 px-2">
                                <button onClick={() => signOut({ callbackUrl: '/' })} className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-3 transition-colors">
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          ) : isDemoMode ? (
            <Link href="/dashboard" className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-slate-900 text-white hover:bg-blue-600 transition-all shadow-lg hover:shadow-xl active:scale-95">
              <span>Try Demo</span>
              <Briefcase size={16} />
            </Link>
          ) : (
            <Link href="/login" className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-slate-900 text-white hover:bg-blue-600 transition-all shadow-lg hover:shadow-xl active:scale-95">
              <span>Sign In</span>
              <LogIn size={16} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const MenuItem = ({ icon: Icon, label, onClick }: any) => (
    <button onClick={onClick} className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary-blue rounded-xl flex items-center gap-3 transition-all">
        <Icon size={18} className="opacity-70" /> {label}
    </button>
);
