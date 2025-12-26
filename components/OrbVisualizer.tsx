import React from 'react';
import { SessionStatus } from '../types';

interface OrbVisualizerProps {
  status: SessionStatus;
}

export const OrbVisualizer: React.FC<OrbVisualizerProps> = ({ status }) => {
  const getOrbColor = () => {
    switch (status) {
      case 'listening': return 'bg-emerald-500';
      case 'speaking': return 'bg-teal-400';
      case 'processing': return 'bg-emerald-300';
      case 'connecting': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-zinc-700';
    }
  };

  const isActive = status === 'listening' || status === 'speaking' || status === 'processing';
  
  return (
    <div className="flex items-center gap-1.5 h-full w-full justify-center px-4">
      {[...Array(20)].map((_, i) => (
        <div 
          key={i}
          className={`w-1 rounded-full transition-all duration-300 ${getOrbColor()} ${isActive ? 'opacity-100' : 'opacity-20'}`}
          style={{ 
            height: isActive ? `${Math.max(4, Math.random() * 32)}px` : '4px',
            transitionDelay: `${i * 30}ms`,
            animation: isActive ? `wave 1.5s infinite ease-in-out ${i * 0.1}s` : 'none'
          }}
        ></div>
      ))}
      <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.8); }
        }
      `}</style>
    </div>
  );
};