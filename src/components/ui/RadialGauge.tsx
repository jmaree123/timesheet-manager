interface RadialGaugeProps {
  value: number; // 0-100
  label?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

function getColour(value: number): string {
  if (value < 50) return '#EF4444';
  if (value < 80) return '#F59E0B';
  return '#22C55E';
}

export function RadialGauge({
  value,
  label,
  size = 120,
  strokeWidth = 10,
  className = '',
}: RadialGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const colour = getColour(clamped);

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colour}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-text-primary tabular-nums">
            {Math.round(clamped)}%
          </span>
        </div>
      </div>
      {label && (
        <span className="text-sm font-medium text-text-secondary">{label}</span>
      )}
    </div>
  );
}
