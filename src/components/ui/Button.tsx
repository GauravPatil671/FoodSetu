import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#176B45] text-white hover:bg-[#115234] shadow-sm shadow-[#176B45]/15 border border-transparent',
  secondary:
    'bg-[#4CAF78]/15 text-[#176B45] hover:bg-[#4CAF78]/25 border border-[#4CAF78]/30',
  accent:
    'bg-[#F4A340] text-[#202820] hover:bg-[#e5922d] shadow-sm border border-transparent font-semibold',
  outline:
    'bg-white text-[#202820] hover:bg-[#F8FAF7] border border-[#202820]/15 shadow-xs',
  ghost:
    'bg-transparent text-[#202820]/80 hover:bg-[#176B45]/8 hover:text-[#176B45] border border-transparent',
  danger:
    'bg-red-600 text-white hover:bg-red-700 shadow-xs border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-sm rounded-lg gap-1.5',
  md: 'min-h-[44px] px-4.5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-base rounded-xl gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] ${variantClasses[variant]} ${sizeClasses[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={17} aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
};
