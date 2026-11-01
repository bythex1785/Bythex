import React from 'react';
import { Sparkles } from 'lucide-react';

interface AppLogoProps {
  variant?: 'icon' | 'full';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AppLogo({ variant = 'full', size = 'md', className = '' }: AppLogoProps) {
  const iconSizeClasses = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-10 h-10 rounded-2xl',
    lg: 'w-14 h-14 rounded-3xl',
  }[size];

  const textSizes = {
    sm: 'text-sm',
    md: 'text-xl',
    lg: 'text-2xl',
  }[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* App Icon Mark: Cosmic rounded square with rocket & fiery exhaust */}
      <div className={`relative ${iconSizeClasses} bg-gradient-to-tr from-indigo-950 via-purple-900 to-pink-600 flex items-center justify-center shadow-lg overflow-hidden border border-white/20 group flex-shrink-0`}>
        {/* Cosmic starfield / nebula background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-pink-500/40 via-purple-900/60 to-indigo-950" />
        <div className="absolute top-1 left-2 w-1 h-1 bg-white rounded-full animate-ping opacity-80" />
        <div className="absolute bottom-2 right-1.5 w-1.5 h-1.5 bg-yellow-300 rounded-full blur-[0.5px]" />
        
        {/* Stylized Rocket taking off with fiery trail */}
        <div className="relative z-10 flex items-center justify-center transform -rotate-45 group-hover:scale-110 transition-transform duration-300">
          <svg className="w-5 h-5 text-white filter drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 1 3 1z" />
            <path d="M12 15v5s3.03-.55 4-2c1.08-1.62-1-3-1-3z" />
          </svg>
          {/* Fiery exhaust trail */}
          <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-xs opacity-90 animate-pulse" />
        </div>

        {/* Glossy reflection overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/30 pointer-events-none" />
      </div>

      {/* Full Logo Text */}
      {variant === 'full' && (
        <div className="flex flex-col leading-none">
          <span className={`font-display font-extrabold ${textSizes} tracking-tight text-neutral-900 dark:text-white flex items-center`}>
            <span className="text-neutral-800 dark:text-neutral-100">By</span>
            <span className="text-purple-600 dark:text-purple-400">the</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-teal-400 relative">
              x
              <Sparkles className="absolute -top-2.5 -right-3 w-3.5 h-3.5 text-yellow-400 animate-spin" style={{ animationDuration: '6s' }} />
            </span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-widest text-purple-600/80 font-bold mt-0.5">Cosmic Edition</span>
        </div>
      )}
    </div>
  );
}
