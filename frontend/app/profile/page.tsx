'use client';

import { useState } from 'react';
import { GlassContainer } from '../../components/ui/Layout/GlassContainer';
import { User, Mail, Save, ArrowLeft } from 'lucide-react';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("Demo User");
  const [bio, setBio] = useState("Hardware enthusiast & Maker.");

  return (
    <main className="min-h-screen p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in duration-500">
      <a href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 transition-colors">
        <ArrowLeft size={18} /> Back to Workspace
      </a>

      <h1 className="text-3xl font-bold text-slate-900 mb-8">Account Settings</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
        {/* Avatar card */}
        <GlassContainer className="flex flex-col items-center text-center p-8 h-fit">
          <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-4xl font-bold text-white mb-6 shadow-lg">
            {name[0]}
          </div>
          <h2 className="text-xl font-bold text-slate-900">{name}</h2>
          <p className="text-slate-500 text-sm mt-1">Free Plan</p>
          <button className="mt-6 text-sm text-blue-600 hover:underline">Change Avatar</button>
        </GlassContainer>

        {/* Profile editor */}
        <GlassContainer className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-900">Profile Information</h3>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-sm font-medium text-blue-600 hover:bg-blue-50 px-3 py-1 rounded-lg transition-colors"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <User size={16} /> Display Name
              </label>
              <input
                type="text"
                value={name}
                disabled={!isEditing}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50 disabled:text-gray-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <Mail size={16} /> Email Address
              </label>
              <input
                type="email"
                value="user@example.com"
                disabled
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">Email managed by Google Login.</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Bio</label>
              <textarea
                rows={4}
                value={bio}
                disabled={!isEditing}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50 disabled:text-gray-500 transition-all resize-none"
              />
            </div>

            {isEditing && (
              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-blue-600 transition-all flex items-center gap-2 shadow-lg"
                >
                  <Save size={16} /> Save Changes
                </button>
              </div>
            )}
          </div>
        </GlassContainer>
      </div>
    </main>
  );
}
