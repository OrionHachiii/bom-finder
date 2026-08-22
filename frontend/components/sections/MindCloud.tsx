// frontend/components/sections/MindCloud.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassContainer } from '../ui/Layout/GlassContainer';
import { Loader2, RotateCcw, Sparkles, Plus, Check, X, CircuitBoard } from 'lucide-react';

interface MindCloudProps {
  onGenerate: (tags: string[]) => void;
  isProcessing: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const DEMO_IDEAS = ["ESP32", "Arduino Uno", "Robotics", "Smart Home", "OLED Display", "Voice Control", "Solar Power", "GPS Tracking", "Servo Motor", "Automation", "Wearable", "Education"];

// BubbleItem hover treatment: glow, scale, and border color.
const BubbleItem = ({ label, selected, onClick, delay }: any) => (
  <motion.button
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{
      opacity: 1,
      scale: selected ? 1.05 : 1,
      backgroundColor: selected ? '#0071e3' : '#ffffff',
      color: selected ? '#ffffff' : '#1d1d1f',
      borderColor: selected ? '#0071e3' : '#e5e7eb'
    }}
    // Add a glow and subtle lift on hover.
    whileHover={{
        scale: 1.1,
        borderColor: selected ? '#0071e3' : '#3b82f6',
        boxShadow: "0px 4px 12px rgba(59, 130, 246, 0.3)"
    }}
    whileTap={{ scale: 0.95 }}
    transition={{ duration: 0.2, delay: delay * 0.02 }}
    onClick={() => onClick(label)}
    className="flex items-center gap-2 px-5 py-2.5 rounded-full border shadow-sm text-sm font-medium transition-colors"
  >
    {label}
    {selected ? <Check size={14} /> : <Plus size={14} className="opacity-50" />}
  </motion.button>
);

export const MindCloud: React.FC<MindCloudProps> = ({ onGenerate, isProcessing }) => {
  const [ideas, setIdeas] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(true);

  const fetchIdeas = async () => {
    setIsLoadingIdeas(true);
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      setIdeas(DEMO_IDEAS.filter(tag => !selectedTags.includes(tag)));
      setIsLoadingIdeas(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/ideas?count=24`);
      const data = await res.json();
      const newIdeas = data.map((i: any) => i.tag).filter((t: string) => !selectedTags.includes(t));
      setIdeas(newIdeas);
    } catch {
      setIdeas(["ESP32", "Sensors", "Robot", "Display", "IoT", "Automation"]);
    } finally {
      setIsLoadingIdeas(false);
    }
  };

  // Load a fresh idea set once when the cloud opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchIdeas(); }, []);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  return (
    <section className="w-full max-w-5xl mx-auto flex flex-col justify-center relative pb-28">

      {/* 1. Selected Tags Area */}
      <AnimatePresence>
        {selectedTags.length > 0 && (
            <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mb-8 overflow-hidden"
            >
                <div className="flex flex-wrap gap-2 justify-center bg-blue-50/50 p-6 rounded-3xl border border-blue-100 shadow-inner">
                    <div className="w-full text-center text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Selected Elements</div>
                    {selectedTags.map(tag => (
                        <motion.button
                            key={tag}
                            layout
                            onClick={() => toggleTag(tag)}
                            className="flex items-center gap-2 bg-white text-slate-800 px-3 py-1.5 rounded-lg text-sm font-semibold shadow-sm border border-blue-100 hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-colors group"
                        >
                            {tag}
                            <X size={14} className="text-slate-400 group-hover:text-red-400" />
                        </motion.button>
                    ))}
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Header */}
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-slate-900 mb-3 flex items-center justify-center gap-2">
           <Sparkles className="text-primary-blue" size={32} /> Mind Cloud
        </h2>
        <p className="text-slate-500 mb-6">Tap bubbles to combine components.</p>
        <div className="flex justify-center">
            <button
                onClick={fetchIdeas}
                disabled={isLoadingIdeas}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 hover:text-primary-blue transition-colors bg-white border border-gray-200 px-4 py-2 rounded-full hover:bg-gray-50 hover:shadow-sm"
            >
                <RotateCcw size={12} className={isLoadingIdeas ? "animate-spin" : ""} />
                {isLoadingIdeas ? "Loading..." : "Shuffle Ideas"}
            </button>
        </div>
      </div>

      {/* 3. Bubble Grid */}
      <div className="relative min-h-[300px] flex content-center flex-wrap justify-center gap-4 px-4 transition-all">
        {isLoadingIdeas ? (
            <div className="absolute inset-0 flex items-center justify-center opacity-50">
                <Loader2 className="animate-spin text-primary-blue" size={40}/>
            </div>
        ) : (
            ideas.map((tag, index) => (
              <BubbleItem
                key={tag}
                label={tag}
                selected={selectedTags.includes(tag)}
                onClick={toggleTag}
                delay={index}
              />
            ))
        )}
      </div>

      {/* Compact action bar */}
      <AnimatePresence>
        {selectedTags.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="sticky bottom-8 left-0 right-0 flex justify-center z-[100] pointer-events-none mt-8"
          >
            {/* Content-sized pill control */}
            <div className="pointer-events-auto shadow-2xl rounded-full w-fit">
              <GlassContainer className="!py-2 !px-4 rounded-full flex items-center gap-4 bg-slate-900/95 border-slate-700/50 shadow-2xl backdrop-blur-xl ring-1 ring-white/10">

                <div className="flex items-center gap-2 px-2 border-r border-gray-700">
                   <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">{selectedTags.length}</span>
                   <span className="text-gray-300 text-sm font-medium hidden sm:inline">selected</span>
                </div>

                <button
                  onClick={() => onGenerate(selectedTags)}
                  disabled={isProcessing}
                  className="group bg-white text-slate-900 hover:bg-blue-50 rounded-full px-5 py-2 font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <CircuitBoard size={16} className="group-hover:text-blue-600 transition-colors" />}
                  <span>Generate Blueprint</span>
                </button>
              </GlassContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
