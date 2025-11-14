import { Droplet, TrendingUp } from 'lucide-react';

interface SensorReading {
  id: string;
  sensor_id: string;
  parameter_type: string;
  value: number;
  unit: string;
  time: string;
  quality_flag: number;
}

export default function SensorMonitor({ sensorData }: { sensorData: SensorReading[] }) {
  const groupedBySensor = sensorData.reduce((acc, reading) => {
    if (!acc[reading.sensor_id]) {
      acc[reading.sensor_id] = [];
    }
    acc[reading.sensor_id].push(reading);
    return acc;
  }, {} as Record<string, SensorReading[]>);

  const getQualityBadge = (flag: number) => {
    switch (flag) {
      case 0:
        return <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded font-medium">Good</span>;
      case 1:
        return <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded font-medium">Questionable</span>;
      case 2:
        return <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded font-medium">Bad</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
        <Droplet className="w-6 h-6 text-blue-400" />
        Real-Time Sensor Data
      </h2>

      {Object.entries(groupedBySensor).length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-12 text-center">
          <p className="text-slate-400">No sensor data available</p>
        </div>
      ) : (
        Object.entries(groupedBySensor).map(([sensorId, readings]) => (
          <div key={sensorId} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">{sensorId}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {readings.slice(0, 6).map(reading => (
                <div key={reading.id} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-slate-300">{reading.parameter_type}</h4>
                    {getQualityBadge(reading.quality_flag)}
                  </div>
                  <div className="mb-2">
                    <div className="text-3xl font-bold text-white">{reading.value.toFixed(2)}</div>
                    <div className="text-sm text-slate-400">{reading.unit}</div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-600">
                    <span>{new Date(reading.time).toLocaleTimeString()}</span>
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
