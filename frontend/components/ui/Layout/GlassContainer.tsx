// frontend/components/ui/Layout/GlassContainer.tsx
import { ReactNode, MouseEventHandler } from 'react';
import { twMerge } from 'tailwind-merge';

interface GlassContainerProps {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

/**
 * A reusable component applying the core Glassmorphism Card style.
 */
export const GlassContainer: React.FC<GlassContainerProps> = ({ children, className, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={twMerge(
        'glass-card p-6 md:p-10 transition-shadow duration-300',
        className
      )}
    >
      {children}
    </div>
  );
};
