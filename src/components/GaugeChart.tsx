interface GaugeChartProps {
  value: number;
  max: number;
  min: number;
  label: string;
  unit: string;
  criticalThreshold: number;
  warningThreshold: number;
}

export default function GaugeChart({
  value,
  max,
  min,
  label,
  unit,
  criticalThreshold,
  warningThreshold,
}: GaugeChartProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const gaugePercentage = Math.min(Math.max(percentage, 0), 100);

  let status = 'good';
  let statusColor = 'text-green-400';
  let gaugeColor = 'from-green-500 to-green-400';

  if (value >= criticalThreshold) {
    status = 'critical';
    statusColor = 'text-red-400';
    gaugeColor = 'from-red-600 to-red-500';
  } else if (value >= warningThreshold) {
    status = 'warning';
    statusColor = 'text-yellow-400';
    gaugeColor = 'from-yellow-500 to-yellow-400';
  }

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (gaugePercentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-32 h-32 mb-4">
        <svg width="140" height="140" viewBox="0 0 140 140" className="transform -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-700"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="url(#gauge-gradient)"
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          <defs>
            <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" className={gaugeColor} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-2xl font-bold ${statusColor}`}>{value.toFixed(1)}</div>
          <div className="text-xs text-slate-400">{unit}</div>
        </div>
      </div>
      <h3 className="font-medium text-white text-center mb-2">{label}</h3>
      <div className="flex items-center justify-center gap-2">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
          status === 'good' ? 'bg-green-500/20 text-green-300' :
          status === 'warning' ? 'bg-yellow-500/20 text-yellow-300' :
          'bg-red-500/20 text-red-300'
        }`}>
          {status}
        </span>
      </div>
      <div className="text-xs text-slate-400 mt-3 text-center">
        Range: {min} - {max}
      </div>
    </div>
  );
}
