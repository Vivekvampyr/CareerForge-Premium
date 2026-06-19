import React from 'react';

// ==================== BUTTON ====================
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) {
  const baseStyle = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 active:scale-98 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20 border border-brand-500/10',
    secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-dark-800 dark:hover:bg-dark-700 dark:text-dark-100 border border-slate-300/30 dark:border-dark-700/50',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/20 border border-rose-500/10',
    outline: 'border border-slate-300 dark:border-dark-700 hover:bg-slate-50 dark:hover:bg-dark-850 text-slate-700 dark:text-dark-200',
    ghost: 'hover:bg-slate-100 dark:hover:bg-dark-850 text-slate-600 dark:text-dark-300',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
}

// ==================== CARD ====================
export function Card({
  children,
  className = '',
  hoverable = false,
  glass = false,
  ...props
}) {
  const baseStyle = 'rounded-2xl border transition-all duration-300 overflow-hidden';
  const themeStyle = glass 
    ? 'bg-white/60 dark:bg-dark-900/60 backdrop-blur-md border-slate-200/50 dark:border-dark-850/50' 
    : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-dark-850 shadow-sm';
  const hoverStyle = hoverable 
    ? 'hover:-translate-y-1 hover:shadow-md hover:border-slate-300 dark:hover:border-dark-700' 
    : '';

  return (
    <div className={`${baseStyle} ${themeStyle} ${hoverStyle} ${className}`} {...props}>
      {children}
    </div>
  );
}

// ==================== INPUT ====================
export function Input({
  label,
  error,
  className = '',
  ...props
}) {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-400">{label}</label>}
      <input
        className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 rounded-xl text-sm text-slate-800 dark:text-dark-100 placeholder-slate-400 dark:placeholder-dark-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all ${
          error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/10' : ''
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
    </div>
  );
}

// ==================== SELECT ====================
export function Select({
  label,
  options = [],
  error,
  className = '',
  ...props
}) {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-400">{label}</label>}
      <select
        className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 rounded-xl text-sm text-slate-800 dark:text-dark-100 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all ${
          error ? 'border-rose-500 focus:border-rose-500' : ''
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
    </div>
  );
}

// ==================== BADGE ====================
export function Badge({
  children,
  color = 'brand',
  className = '',
  ...props
}) {
  const colors = {
    brand: 'bg-brand-50 dark:bg-brand-950/40 border-brand-200 dark:border-brand-900 text-brand-700 dark:text-brand-300',
    green: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300',
    yellow: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300',
    rose: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300',
    slate: 'bg-slate-50 dark:bg-dark-800 border-slate-200 dark:border-dark-750 text-slate-700 dark:text-dark-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold ${colors[color]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

// ==================== MODAL ====================
export function Modal({
  isOpen,
  onClose,
  title,
  children,
  className = '',
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      {/* Modal Wrapper */}
      <div className={`relative bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-fade-in z-10 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-dark-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-dark-100">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-dark-200 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Content */}
        <div className="py-4 overflow-y-auto max-h-[70vh]">
          {children}
        </div>
      </div>
    </div>
  );
}
