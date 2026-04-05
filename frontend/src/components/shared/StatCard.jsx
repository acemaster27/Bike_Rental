export default function StatCard({ title, value, subtitle, icon, trend, color = 'yellow' }) {
  const colors = {
    yellow: 'from-snap-yellow/20 to-snap-yellow/5 border-snap-yellow/20',
    cyan: 'from-cyan-frost/20 to-cyan-frost/5 border-cyan-frost/20',
    danger: 'from-danger/20 to-danger/5 border-danger/20',
    info: 'from-info/20 to-info/5 border-info/20',
  };

  const iconColors = {
    yellow: 'bg-snap-yellow/20 text-snap-yellow',
    cyan: 'bg-cyan-frost/20 text-cyan-frost',
    danger: 'bg-danger/20 text-danger',
    info: 'bg-info/20 text-info',
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${colors[color]} p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${trend >= 0 ? 'text-cyan-frost' : 'text-danger'}`}>
              <svg className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" />
              </svg>
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-xl ${iconColors[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
