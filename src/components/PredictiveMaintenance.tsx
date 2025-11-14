import { AlertTriangle, Wrench, Calendar, Zap, TrendingDown, CheckCircle2, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface MaintenanceTask {
  id: string;
  equipment_id: string;
  task_type: string;
  priority: string;
  status: string;
  description: string;
  predicted_date: string;
  scheduled_date: string;
  estimated_hours: number;
}

interface MembraneHealth {
  membrane_id: string;
  transmembrane_pressure: number;
  pressure_trend: string;
  fouling_degree: number;
  flux_rate: number;
  estimated_remaining_life_days: number;
  chemical_clean_scheduled: boolean;
}

export default function PredictiveMaintenance() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [membranes, setMembranes] = useState<MembraneHealth[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, membranesRes] = await Promise.all([
          supabase.from('maintenance_tasks').select('*').order('priority'),
          supabase.from('membrane_health').select('*').order('time', { ascending: false }).limit(4),
        ]);

        if (tasksRes.data) setTasks(tasksRes.data);
        if (membranesRes.data) setMembranes(membranesRes.data);
      } catch (error) {
        console.error('Error fetching maintenance data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-500/20 border-red-500/30 text-red-300';
      case 'high':
        return 'bg-orange-500/20 border-orange-500/30 text-orange-300';
      case 'medium':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300';
      default:
        return 'bg-green-500/20 border-green-500/30 text-green-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'in_progress':
        return <Zap className="w-5 h-5 text-yellow-400" />;
      case 'scheduled':
        return <Calendar className="w-5 h-5 text-blue-400" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getFoulingStatus = (foulingDegree: number) => {
    if (foulingDegree > 70) return { text: 'Critical', color: 'text-red-400', bg: 'bg-red-500/20' };
    if (foulingDegree > 50) return { text: 'High', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    if (foulingDegree > 30) return { text: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    return { text: 'Good', color: 'text-green-400', bg: 'bg-green-500/20' };
  };

  if (loading) {
    return <div className="text-slate-400">Loading maintenance data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Wrench className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">Predictive Maintenance & Equipment Health</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              Scheduled Maintenance Tasks
            </h3>
            <div className="space-y-3">
              {tasks.length === 0 ? (
                <div className="text-slate-400 text-center py-8">No maintenance tasks</div>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className={`${getPriorityColor(task.priority)} border rounded-lg p-4`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(task.status)}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-base capitalize">{task.task_type.replace('_', ' ')}</h4>
                          <p className="text-sm opacity-90 mt-1">{task.description}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ml-2 ${
                        task.status === 'completed' ? 'bg-green-500/30 text-green-300' :
                        task.status === 'in_progress' ? 'bg-yellow-500/30 text-yellow-300' :
                        'bg-blue-500/30 text-blue-300'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs opacity-75 mt-3 pt-3 border-t border-current">
                      <span>Equipment: {task.equipment_id}</span>
                      {task.scheduled_date && (
                        <span>Due: {new Date(task.scheduled_date).toLocaleDateString()}</span>
                      )}
                      <span>{task.estimated_hours} hrs estimated</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <h4 className="font-semibold text-red-300 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Critical Issues
            </h4>
            <p className="text-sm text-slate-300">{tasks.filter(t => t.priority === 'critical').length} tasks requiring immediate action</p>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-300 mb-2">High Priority</h4>
            <p className="text-sm text-slate-300">{tasks.filter(t => t.priority === 'high').length} tasks scheduled</p>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <h4 className="font-semibold text-green-300 mb-2">Completed</h4>
            <p className="text-sm text-slate-300">{tasks.filter(t => t.status === 'completed').length} tasks finished</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-purple-400" />
          Membrane Health & Fouling Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {membranes.map(membrane => {
            const foulingStatus = getFoulingStatus(membrane.fouling_degree);
            const pressureTrend = membrane.pressure_trend === 'increasing' ? '↑' : '↓';
            const trendColor = membrane.pressure_trend === 'increasing' ? 'text-red-400' : 'text-green-400';

            return (
              <div key={membrane.membrane_id} className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-white text-sm">{membrane.membrane_id}</h4>
                  <span className={`text-lg font-bold ${trendColor}`}>{pressureTrend}</span>
                </div>

                <div className="space-y-2 mb-3">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">TMP (bar)</div>
                    <div className="text-lg font-bold text-blue-300">{membrane.transmembrane_pressure.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Fouling Status</div>
                    <span className={`text-sm font-semibold ${foulingStatus.color}`}>{foulingStatus.text}</span>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Flux Rate (LMH)</div>
                    <div className="text-base font-bold text-white">{membrane.flux_rate.toFixed(1)}</div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-slate-400">Fouling Degree</span>
                    <span className="text-xs font-bold text-white">{membrane.fouling_degree.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${
                        membrane.fouling_degree > 70 ? 'bg-red-500' :
                        membrane.fouling_degree > 50 ? 'bg-orange-500' :
                        membrane.fouling_degree > 30 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${membrane.fouling_degree}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-600">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Life Remaining</span>
                    <span className={`font-semibold ${
                      membrane.estimated_remaining_life_days > 300 ? 'text-green-400' :
                      membrane.estimated_remaining_life_days > 100 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {membrane.estimated_remaining_life_days} days
                    </span>
                  </div>
                  {membrane.chemical_clean_scheduled && (
                    <div className="mt-2 px-2 py-1 bg-orange-500/20 border border-orange-500/30 rounded text-xs text-orange-300 font-medium text-center">
                      Chemical Clean Scheduled
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
