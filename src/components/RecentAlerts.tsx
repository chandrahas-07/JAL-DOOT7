import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface Alert {
  id: string;
  alert_level: string;
  alert_type: string;
  message: string;
  time: string;
  status: string;
}

export default function RecentAlerts({ alerts }: { alerts: Alert[] }) {
  const getIcon = (level: string) => {
    switch (level) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'warning':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <AlertCircle className="w-5 h-5" />
        Recent Alerts
      </h3>
      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map(alert => (
            <div key={alert.id} className={`${getLevelColor(alert.alert_level)} border rounded-lg p-3`}>
              <div className="flex items-start gap-3">
                {getIcon(alert.alert_level)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-medium truncate">{alert.alert_type}</h4>
                    <span className="text-xs whitespace-nowrap text-slate-400">
                      {new Date(alert.time).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-2">{alert.message}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-slate-400">
            <p>No active alerts</p>
          </div>
        )}
      </div>
    </div>
  );
}
