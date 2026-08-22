// frontend/app/my-projects/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { GlassContainer } from '../../components/ui/Layout/GlassContainer';
import { ArrowLeft, Trash2, Calendar, Layers } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function MyProjectsPage() {
  const { data: session } = useSession();
  const userEmail = session?.user?.email;
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userEmail) return;
    fetch(`${API_URL}/projects?user_email=${userEmail}`)
        .then(res => res.json())
        .then(data => {
            setProjects(data);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
  }, [userEmail]);

  const handleDelete = async (id: number) => {
    if(!confirm("Delete this project?")) return;
    try {
        await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
        setProjects(projects.filter(p => p.id !== id));
    } catch {
        alert("Delete failed.");
    }
  };

  return (
    <main className="min-h-screen p-6 md:p-12 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-4 transition-colors">
                <ArrowLeft size={18} /> Back to Workspace
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">My Projects</h1>
        </div>
      </div>

      {loading ? (
          <div className="text-center py-20 text-gray-400">Loading your library...</div>
      ) : projects.length === 0 ? (
        <GlassContainer className="py-20 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Layers size={40} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No projects yet</h3>
            <p className="text-slate-500 max-w-md mb-8">Start brainstorming or use a template to create your first hardware blueprint.</p>
            <Link href="/dashboard" className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-blue-600 transition-colors">
                Create New Project
            </Link>
        </GlassContainer>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
                <div key={p.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all group relative flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                        {/* Safely read the optional category. */}
                        <div className="bg-blue-50 text-primary-blue text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                            {p.project?.category?.[0] || "Project"}
                        </div>
                        <button
                            onClick={() => handleDelete(p.id)}
                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{p.project?.title || "Untitled"}</h3>
                    <p className="text-slate-500 text-sm line-clamp-2 mb-6 flex-grow">{p.project?.description || "No description"}</p>

                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                            <Calendar size={12} />
                            {p.savedAt || "Unknown Date"}
                        </div>
                        <div className="text-sm font-bold text-slate-900">${p.project?.estimated_cost_usd || 0}</div>
                    </div>
                </div>
            ))}
        </div>
      )}
    </main>
  );
}
