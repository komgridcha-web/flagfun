import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-3xl shadow-xl border-4 border-white/50 overflow-hidden ${className}`}>
      {children}
    </div>
  );
};