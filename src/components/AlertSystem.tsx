import { AlertTriangle, AlertCircle, Info, CheckCircle, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useState } from 'react';

interface Alert {
  id: string;
  alert_level: string;
  alert_type: string;
  message: string;
  time: string;
  status: string;
  sensor_id?: string;
  equipment_id?: string;
}

interface AlertSystemProps {
  alerts: Alert[];
}

export default function AlertSystem({ alerts }: AlertSystemProps) {
  const [resolving, setResolving] = useState<string | null>(null);

  const acknowledgeAlert = async (alertId: string) => {
    setResolving(alertId);
    try {
      await supabase
        .from('alerts')
        .update({ status: 'acknowledged', acknowledged_at: new Date().toISOString() })
        .eq('id', alertId);
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    } finally {
      setResolving(null);
    }
  };

  const getIcon = (level: string) => {
    switch (level) {
      case 'critical':
        return <AlertTriangle className="w-6 h-6" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6" />;
      default:
        return <Info className="w-6 h-6" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-500/20 border-red-500/30 text-red-300';
      case 'warning':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300';
      default:
        return 'bg-blue-500/20 border-blue-500/30 text-blue-300';
    }
  };

  const criticalCount = alerts.filter(a => a.alert_level === 'critical').length;
  const warningCount = alerts.filter(a => a.alert_level === 'warning').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-sm font-medium text-red-300">Critical</span>
          </div>
          <div className="text-3xl font-bold text-red-300">{criticalCount}</div>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-5 h-5 text-yellow-400" />
            <span className="text-sm font-medium text-yellow-300">Warning</span>
          </div>
          <div className="text-3xl font-bold text-yellow-300">{warningCount}</div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-5 h-5 text-blue-400" />
            <span className="text-sm font-medium text-blue-300">Total Open</span>
          </div>
          <div className="text-3xl font-bold text-blue-300">{alerts.length}</div>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-12 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <p className="text-slate-300 font-medium">All systems operational</p>
            <p className="text-slate-400 text-sm mt-1">No active alerts</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div
              key={alert.id}
              className={`${getLevelColor(alert.alert_level)} border rounded-lg p-4`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-1">
                    {getIcon(alert.alert_level)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base mb-1">{alert.alert_type}</h3>
                    <p className="text-sm opacity-90 mb-2">{alert.message}</p>
                    <div className="flex gap-3 flex-wrap text-xs opacity-75">
                      {alert.sensor_id && <span>Sensor: {alert.sensor_id}</span>}
                      {alert.equipment_id && <span>Equipment: {alert.equipment_id}</span>}
                      <span>{new Date(alert.time).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  disabled={resolving === alert.id}
                  className={`px-4 py-2 rounded font-medium text-sm whitespace-nowrap transition-colors ${
                    resolving === alert.id
                      ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-600 hover:bg-slate-500 text-white'
                  }`}
                >
                  {resolving === alert.id ? 'Acknowledging...' : 'Acknowledge'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
