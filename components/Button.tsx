import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "font-bold rounded-2xl transition-all active:scale-95 transform border-b-4 focus:outline-none focus:ring-4 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:border-b-0 disabled:translate-y-1";
  
  const variants = {
    primary: "bg-brand-blue border-blue-700 text-white hover:bg-blue-400 focus:ring-blue-300",
    secondary: "bg-brand-purple border-purple-700 text-white hover:bg-purple-400 focus:ring-purple-300",
    success: "bg-brand-green border-green-700 text-white hover:bg-green-400 focus:ring-green-300",
    danger: "bg-brand-red border-red-700 text-white hover:bg-red-400 focus:ring-red-300",
    neutral: "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-200",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm border-b-2",
    md: "px-6 py-3 text-lg",
    lg: "px-8 py-4 text-xl md:text-2xl",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};