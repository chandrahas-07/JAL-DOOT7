import { BarChart3, TrendingUp, Calendar } from 'lucide-react';
import { useMemo } from 'react';

interface SensorReading {
  id: string;
  sensor_id: string;
  parameter_type: string;
  value: number;
  unit: string;
  time: string;
}

export default function Analytics({ sensorData }: { sensorData: SensorReading[] }) {
  const analytics = useMemo(() => {
    const byParameter: Record<string, number[]> = {};
    const byHour: Record<string, number> = {};

    sensorData.forEach(reading => {
      if (!byParameter[reading.parameter_type]) {
        byParameter[reading.parameter_type] = [];
      }
      byParameter[reading.parameter_type].push(reading.value);

      const hour = new Date(reading.time).getHours();
      const hourKey = `${hour}:00`;
      if (!byHour[hourKey]) {
        byHour[hourKey] = 0;
      }
      byHour[hourKey]++;
    });

    const stats = Object.entries(byParameter).map(([param, values]) => {
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const min = Math.min(...values);
      const max = Math.max(...values);
      return { param, avg, min, max, count: values.length };
    });

    return { stats, hourly: byHour };
  }, [sensorData]);

  const totalReadings = sensorData.length;
  const uniqueSensors = new Set(sensorData.map(r => r.sensor_id)).size;
  const uniqueParameters = new Set(sensorData.map(r => r.parameter_type)).size;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-blue-400" />
        Water Quality Analytics
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-slate-400">Total Readings</h4>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-white">{totalReadings}</div>
          <p className="text-xs text-slate-400 mt-2">Data points collected</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-slate-400">Active Sensors</h4>
            <BarChart3 className="w-4 h-4 text-green-400" />
          </div>
          <div className="text-3xl font-bold text-white">{uniqueSensors}</div>
          <p className="text-xs text-slate-400 mt-2">Monitoring devices</p>
        </div>
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-slate-400">Parameters</h4>
            <Calendar className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-bold text-white">{uniqueParameters}</div>
          <p className="text-xs text-slate-400 mt-2">Measured types</p>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Parameter Statistics</h3>
        <div className="space-y-3">
          {analytics.stats.length > 0 ? (
            analytics.stats.map((stat, idx) => (
              <div key={idx} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-white">{stat.param}</h4>
                  <span className="text-sm text-slate-400">{stat.count} readings</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-600 rounded p-2">
                    <div className="text-xs text-slate-400 mb-1">Average</div>
                    <div className="text-lg font-bold text-white">{stat.avg.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-600 rounded p-2">
                    <div className="text-xs text-slate-400 mb-1">Min</div>
                    <div className="text-lg font-bold text-blue-300">{stat.min.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-600 rounded p-2">
                    <div className="text-xs text-slate-400 mb-1">Max</div>
                    <div className="text-lg font-bold text-red-300">{stat.max.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-slate-400 text-center py-8">No parameter data available</div>
          )}
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Readings by Hour</h3>
        <div className="space-y-2">
          {Object.entries(analytics.hourly).length > 0 ? (
            Object.entries(analytics.hourly)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([hour, count]) => {
                const maxCount = Math.max(...Object.values(analytics.hourly));
                const percentage = (count / maxCount) * 100;
                return (
                  <div key={hour} className="flex items-center gap-3">
                    <div className="w-12 text-sm text-slate-400 font-medium">{hour}</div>
                    <div className="flex-1">
                      <div className="w-full bg-slate-600 rounded-full h-6 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-400 flex items-center justify-end pr-2"
                          style={{ width: `${percentage}%` }}
                        >
                          {percentage > 15 && (
                            <span className="text-xs font-bold text-white">{count}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="w-8 text-right text-sm text-slate-400">{count}</div>
                  </div>
                );
              })
          ) : (
            <div className="text-slate-400 text-center py-8">No hourly data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
