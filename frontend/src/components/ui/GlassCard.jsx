export default function GlassCard({ children, className = '', hover = true, ...props }) {
  return (
    <div
      className={`
        glass-light rounded-2xl p-6
        ${hover ? 'hover:shadow-xl hover:shadow-snap-yellow/5 hover:-translate-y-0.5 transition-all duration-300' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
