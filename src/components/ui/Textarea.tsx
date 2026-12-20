import { type TextareaHTMLAttributes, useId } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  showCount?: boolean;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  required,
  showCount = false,
  maxLength,
  value,
  defaultValue,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const currentLength =
    typeof value === 'string'
      ? value.length
      : typeof defaultValue === 'string'
        ? defaultValue.length
        : 0;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-uiu-navy"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={textareaId}
        required={required}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'block w-full min-h-[100px] rounded-lg border bg-white px-3 py-2 text-sm text-uiu-navy placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
          error
            ? 'border-rose-500 focus-visible:ring-rose-500'
            : 'border-slate-300 focus-visible:border-uiu-orange focus-visible:ring-uiu-orange/40',
          className,
        )}
        {...props}
      />
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          {error ? (
            <p id={errorId} className="text-xs text-rose-600" role="alert">
              {error}
            </p>
          ) : (
            hint && (
              <p id={hintId} className="text-xs text-slate-500">
                {hint}
              </p>
            )
          )}
        </div>
        {showCount && (
          <p className="text-xs text-slate-400 tabular-nums shrink-0">
            {currentLength}
            {maxLength !== undefined ? `/${maxLength}` : ''}
          </p>
        )}
      </div>
    </div>
  );
}
