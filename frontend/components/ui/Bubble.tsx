// frontend/components/ui/Bubble.tsx
'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Plus, Check } from 'lucide-react';

interface BubbleProps {
  label: string;
  onClick: (label: string) => void;
  selected?: boolean;
  delay?: number;
}

export const Bubble: React.FC<BubbleProps> = ({ label, onClick, selected = false, delay = 0 }) => {
  const [isHovered, setHovered] = useState(false);

  return (
    <motion.button
      // Fade in from below.
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: selected ? 1.1 : 1,
        backgroundColor: selected ? 'rgba(0, 113, 227, 1)' : 'rgba(255, 255, 255, 0.65)'
      }}
      transition={{ duration: 0.5, delay: delay * 0.05 }}

      // Provide tactile hover feedback.
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}

      onClick={() => onClick(label)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}

      className={`
        relative flex items-center gap-2 px-6 py-3 rounded-full
        border backdrop-blur-md transition-colors duration-300
        shadow-sm hover:shadow-md
        ${selected
          ? 'border-blue-500 text-white'
          : 'border-white/40 text-text-main hover:bg-white/80'
        }
      `}
    >
      <span className="font-medium text-sm md:text-base">{label}</span>

      {/* Selected-state icon animation */}
      <motion.div
        animate={{ rotate: selected ? 360 : 0, scale: selected ? 1 : 0 }}
        className="w-4 h-4"
      >
        {selected && <Check size={16} />}
      </motion.div>

      {/* Hover-only plus icon for unselected items */}
      {!selected && isHovered && (
        <motion.div layoutId="plus-icon" className="opacity-50">
          <Plus size={14} />
        </motion.div>
      )}
    </motion.button>
  );
};
