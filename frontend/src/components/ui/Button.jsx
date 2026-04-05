import { useTheme } from '../../context/ThemeContext';

const variants = {
  primary: 'bg-snap-yellow hover:bg-snap-yellow-hover text-gray-900 font-semibold shadow-lg shadow-snap-yellow/20 hover:shadow-snap-yellow/40',
  secondary: 'bg-gray-800 hover:bg-gray-700 text-white dark:bg-gray-200 dark:hover:bg-gray-300 dark:text-gray-900',
  ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 dark:hover:bg-gray-800 dark:text-gray-300',
  danger: 'bg-danger hover:bg-danger-hover text-white',
  outline: 'border-2 border-snap-yellow text-snap-yellow hover:bg-snap-yellow hover:text-gray-900',
  'outline-white': 'border-2 border-white/30 text-white hover:bg-white/10',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
  xl: 'px-9 py-4 text-lg rounded-2xl',
};

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, className = '',
  icon: Icon, iconRight: IconRight, ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        transition-all duration-200 ease-out
        disabled:opacity-50 disabled:cursor-not-allowed
        active:scale-[0.97]
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeLinecap="round" className="opacity-25" />
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="24" strokeLinecap="round" />
        </svg>
      ) : Icon ? <Icon className="w-4 h-4" /> : null}
      {children}
      {IconRight && !loading && <IconRight className="w-4 h-4" />}
    </button>
  );
}
