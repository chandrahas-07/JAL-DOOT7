interface LineChartProps {
  data: number[];
  label: string;
  color: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
  height?: number;
}

export default function LineChart({
  data,
  label,
  color,
  height = 200,
}: LineChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center" style={{ height: `${height}px` }}>
        <div className="text-slate-400">No data available</div>
      </div>
    );
  }

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const colorClasses = {
    blue: 'stroke-blue-500',
    green: 'stroke-green-500',
    red: 'stroke-red-500',
    yellow: 'stroke-yellow-500',
    purple: 'stroke-purple-500',
  };

  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((value - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div>
      <h3 className="font-medium text-white mb-3">{label}</h3>
      <div className="bg-slate-700/30 rounded-lg p-2">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ height: `${height}px`, width: '100%' }}
          className="drop-shadow-lg"
        >
          <polyline
            points={points}
            fill="none"
            className={`${colorClasses[color]} stroke-2`}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="flex justify-between text-xs text-slate-400 mt-2">
        <span>Min: {min.toFixed(2)}</span>
        <span>Max: {max.toFixed(2)}</span>
        <span>Avg: {(data.reduce((a, b) => a + b) / data.length).toFixed(2)}</span>
      </div>
    </div>
  );
}
