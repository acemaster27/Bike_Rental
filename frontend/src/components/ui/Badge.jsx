export default function Badge({ children, variant = 'default', className = '' }) {
  const styles = {
    default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    yellow: 'bg-snap-yellow/15 text-snap-yellow-dark dark:text-snap-yellow',
    cyan: 'bg-cyan-frost/15 text-cyan-800 dark:text-cyan-frost',
    danger: 'bg-danger/15 text-danger',
    info: 'bg-info/15 text-info',
    warning: 'bg-warning/15 text-warning',
    success: 'bg-cyan-frost/15 text-cyan-800 dark:text-cyan-frost',
  };

  return (
    <span className={`
      inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
      ${styles[variant] || styles.default} ${className}
    `}>
      {children}
    </span>
  );
}

export function StatusBadge({ status, config }) {
  const statusConfig = config?.[status];
  if (!statusConfig) return <Badge>{status}</Badge>;

  const variantMap = {
    'bg-snap-yellow': 'yellow',
    'bg-cyan-frost': 'cyan',
    'bg-danger': 'danger',
    'bg-info': 'info',
    'bg-warning': 'warning',
  };

  return (
    <Badge variant={variantMap[statusConfig.color] || 'default'}>
      {statusConfig.label}
    </Badge>
  );
}
