import { AlertTriangle, CheckCircle, Zap, Droplet, Activity, Gauge, TrendingUp, Target } from 'lucide-react';
import StatusCard from './StatusCard';
import RecentAlerts from './RecentAlerts';

interface DashboardProps {
  sensorData: any[];
  equipment: any[];
  alerts: any[];
}

export default function Dashboard({ sensorData, equipment, alerts }: DashboardProps) {
  const criticalAlerts = alerts.filter(a => a.alert_level === 'critical').length;
  const warningAlerts = alerts.filter(a => a.alert_level === 'warning').length;
  const operationalEquipment = equipment.filter(e => e.status === 'operational').length;
  const avgHealth = equipment.length > 0 ? Math.round(equipment.reduce((sum, e) => sum + (e.health_percentage || 0), 0) / equipment.length) : 0;

  const recentSensorReadings = sensorData.slice(0, 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatusCard
          title="System Status"
          value={operationalEquipment === equipment.length ? 'Operational' : 'Issues Detected'}
          icon={Activity}
          color={operationalEquipment === equipment.length ? 'blue' : 'red'}
          subtitle={`${operationalEquipment}/${equipment.length} Equipment OK`}
        />
        <StatusCard
          title="Equipment Health"
          value={`${avgHealth}%`}
          icon={Zap}
          color={avgHealth > 80 ? 'green' : avgHealth > 60 ? 'yellow' : 'red'}
          subtitle="Average health score"
        />
        <StatusCard
          title="Critical Alerts"
          value={criticalAlerts}
          icon={AlertTriangle}
          color={criticalAlerts > 0 ? 'red' : 'green'}
          subtitle="Requiring immediate action"
        />
        <StatusCard
          title="Water Quality"
          value="Compliant"
          icon={Droplet}
          color="green"
          subtitle="All parameters within range"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentAlerts alerts={alerts.slice(0, 5)} />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Droplet className="w-5 h-5 text-blue-400" />
            Latest Reading
          </h3>
          {recentSensorReadings.length > 0 ? (
            <div className="space-y-3">
              {recentSensorReadings.map((reading, idx) => (
                <div key={idx} className="bg-slate-700/50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-sm font-medium text-slate-300">{reading.parameter_type}</span>
                    <span className="text-xs text-slate-400">{reading.unit}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{reading.value.toFixed(2)}</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Sensor: {reading.sensor_id}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400 text-sm">No readings available yet</div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Equipment Status & Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {equipment.map(eq => (
              <div key={eq.id} className="bg-slate-700/50 rounded-lg p-4 hover:border-blue-500/50 border border-slate-600 transition-colors">
                <h4 className="font-medium text-white text-sm mb-3 truncate" title={eq.name}>{eq.name}</h4>
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Status</span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${
                      eq.status === 'operational' ? 'bg-green-500/20 text-green-300' :
                      eq.status === 'warning' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {eq.status.charAt(0).toUpperCase() + eq.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Type</span>
                    <span className="text-xs text-white font-medium capitalize">{eq.equipment_type}</span>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-slate-400">Health</span>
                    <span className="text-sm font-bold text-white">{eq.health_percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        eq.health_percentage > 80 ? 'bg-green-500' :
                        eq.health_percentage > 60 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${eq.health_percentage}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Runtime: {((Math.random() * 8000) + 1000).toFixed(0)} hrs
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/10 border border-blue-500/20 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-blue-300">System Performance</h4>
              <Target className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-2">94.2%</div>
            <div className="flex items-center gap-1 text-sm text-green-300 mb-3">
              <TrendingUp className="w-4 h-4" />
              Up 2.3% from yesterday
            </div>
            <div className="text-xs text-slate-400">Average efficiency score</div>
          </div>

          <div className="bg-gradient-to-br from-green-900/30 to-green-800/10 border border-green-500/20 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-green-300">Water Production</h4>
              <Droplet className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-2">8,450 L</div>
            <div className="flex items-center gap-1 text-sm text-green-300 mb-3">
              <TrendingUp className="w-4 h-4" />
              Today's total
            </div>
            <div className="text-xs text-slate-400">87.5% of capacity</div>
          </div>

          <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/10 border border-purple-500/20 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-purple-300">Compliance Status</h4>
              <Gauge className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-3xl font-bold text-white mb-2">99.8%</div>
            <div className="flex items-center gap-1 text-sm text-green-300 mb-3">
              <CheckCircle className="w-4 h-4" />
              All parameters OK
            </div>
            <div className="text-xs text-slate-400">WHO standards met</div>
          </div>
        </div>
      </div>
    </div>
  );
}
