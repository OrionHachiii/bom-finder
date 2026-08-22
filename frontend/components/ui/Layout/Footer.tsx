// frontend/components/ui/Layout/Footer.tsx
'use client';

import { useState } from 'react';
import { Mail, Heart, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Footer = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <footer className="w-full py-8 border-t border-gray-100 bg-white/50 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">

          <div className="text-sm text-gray-400">
            © 2025 BOM Finder. Open Source Intelligence.
          </div>

          <div
            onClick={() => setIsOpen(true)}
            className="group cursor-pointer flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors"
          >
            <div className="relative">
              <Mail size={20} className="text-gray-500 group-hover:text-primary-blue transition-colors" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            </div>
            <span className="text-sm font-medium text-gray-600 group-hover:text-primary-blue">
              Developer: <span className="font-serif italic text-lg ml-1">Zesen Long</span>
            </span>
          </div>

        </div>
      </footer>

      {/* Contact envelope modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#fffbf0] w-full max-w-lg rounded-xl shadow-2xl overflow-hidden relative border border-[#f0e6d2]"
              style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.1)" }}
            >
              {/* Paper texture */}
              <div className="absolute inset-0 opacity-5 pointer-events-none"
                   style={{ backgroundImage: "radial-gradient(#444 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
              </div>

              <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800">
                <X size={20} />
              </button>

              <div className="p-8 md:p-12">
                <div className="flex justify-center mb-6">
                   <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center">
                      <Heart size={24} fill="currentColor" />
                   </div>
                </div>

                <h3 className="text-2xl font-serif font-bold text-gray-800 text-center mb-6">
                  Hello, Maker!
                </h3>

                <div className="space-y-4 text-gray-600 leading-relaxed font-serif text-lg">
                  <p>
                    I built <strong>BOM Finder</strong> because I know the pain of staring at a blank page, wondering which parts to buy for a cool idea.
                  </p>
                  <p>
                    This tool is completely free and designed to bridge the gap between your imagination and reality. I hope it saves you hours of searching and sparks your next great invention.
                  </p>
                  <p>
                    Keep building amazing things.
                  </p>
                </div>

                <div className="mt-10 pt-6 border-t border-gray-200/50 flex justify-end">
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Yours sincerely,</p>
                    <p className="font-serif italic text-3xl text-slate-800" style={{ fontFamily: 'Times New Roman, serif' }}>
                      Zesen Long
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
