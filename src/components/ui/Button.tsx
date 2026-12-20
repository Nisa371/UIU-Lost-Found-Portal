import { Loader2 } from 'lucide-react';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'outline-inverse'
  | 'ghost'
  | 'ghost-inverse'
  | 'danger'
  | 'danger-outline'
  | 'danger-ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-uiu-orange text-white hover:bg-uiu-orange-hover focus-visible:ring-uiu-orange shadow-sm',
  secondary:
    'bg-uiu-navy text-white hover:bg-uiu-navy-dark focus-visible:ring-uiu-navy shadow-sm',
  outline:
    'border border-surface-border bg-white text-uiu-navy hover:bg-surface focus-visible:ring-uiu-orange',
  'outline-inverse':
    'border border-white/40 bg-uiu-navy-dark/80 text-white hover:bg-uiu-navy-light hover:border-white/60 focus-visible:ring-uiu-orange',
  ghost:
    'bg-transparent text-uiu-slate hover:bg-slate-100 hover:text-uiu-navy focus-visible:ring-slate-400',
  'ghost-inverse':
    'bg-transparent text-amber-200 hover:bg-uiu-navy-light hover:text-white focus-visible:ring-amber-200',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-600 shadow-sm',
  'danger-outline':
    'border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 focus-visible:ring-rose-500',
  'danger-ghost':
    'bg-transparent text-rose-600 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-rose-500',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-base gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 whitespace-nowrap',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}
