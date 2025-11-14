import { BarChart3, Zap, Droplet, Gauge, TrendingUp, Calendar, PieChart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface SystemPerformance {
  overall_efficiency: number;
  water_production_liters: number;
  energy_consumed_kwh: number;
  energy_cost: number;
  water_quality_score: number;
  system_uptime: number;
  membrane_flow_rate: number;
  time: string;
}

export default function AdvancedAnalytics() {
  const [performance, setPerformance] = useState<SystemPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await supabase
          .from('system_performance')
          .select('*')
          .order('time', { ascending: false })
          .limit(10);

        if (data) setPerformance(data);
      } catch (error) {
        console.error('Error fetching performance data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-slate-400">Loading analytics...</div>;
  }

  const latest = performance[0];
  const avgEfficiency = performance.length > 0
    ? (performance.reduce((sum, p) => sum + p.overall_efficiency, 0) / performance.length).toFixed(2)
    : 0;

  const totalWaterProduced = performance.reduce((sum, p) => sum + p.water_production_liters, 0).toFixed(0);
  const totalEnergy = performance.reduce((sum, p) => sum + p.energy_consumed_kwh, 0).toFixed(2);
  const totalCost = performance.reduce((sum, p) => sum + p.energy_cost, 0).toFixed(2);

  const costPerLiter = (parseFloat(totalCost) / parseFloat(totalWaterProduced)).toFixed(4);
  const energyPerM3 = (parseFloat(totalEnergy) / (parseFloat(totalWaterProduced) / 1000)).toFixed(3);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">System Performance Analytics</h2>
      </div>

      {latest && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/30 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-blue-300">Overall Efficiency</h3>
                <Gauge className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{latest.overall_efficiency?.toFixed(1)}%</div>
              <div className="flex items-center gap-2 text-xs text-blue-300">
                <span>Avg: {avgEfficiency}%</span>
              </div>
              <div className="w-full bg-blue-900/40 rounded-full h-2 mt-3">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full"
                  style={{ width: `${latest.overall_efficiency}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-500/30 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-green-300">System Uptime</h3>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{latest.system_uptime?.toFixed(2)}%</div>
              <p className="text-xs text-green-300">Network availability</p>
              <div className="w-full bg-green-900/40 rounded-full h-2 mt-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-400 h-full rounded-full"
                  style={{ width: `${latest.system_uptime}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/20 border border-cyan-500/30 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-cyan-300">Water Quality Score</h3>
                <Droplet className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{latest.water_quality_score?.toFixed(1)}%</div>
              <p className="text-xs text-cyan-300">Compliance rating</p>
              <div className="w-full bg-cyan-900/40 rounded-full h-2 mt-3">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-cyan-400 h-full rounded-full"
                  style={{ width: `${latest.water_quality_score}%` }}
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/30 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-purple-300">Membrane Flow Rate</h3>
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{latest.membrane_flow_rate?.toFixed(1)}</div>
              <p className="text-xs text-purple-300">LMH (L/m²/h)</p>
              <div className="w-full bg-purple-900/40 rounded-full h-2 mt-3">
                <div
                  className="bg-gradient-to-r from-purple-500 to-purple-400 h-full rounded-full"
                  style={{ width: `Math.min(${latest.membrane_flow_rate}, 100)%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Droplet className="w-5 h-5 text-blue-400" />
                Water Production Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Total Production</span>
                  <span className="text-xl font-bold text-blue-300">{totalWaterProduced} L</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Average Production</span>
                  <span className="text-lg font-bold text-white">
                    {(parseFloat(totalWaterProduced) / performance.length).toFixed(0)} L/batch
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Capacity Utilization</span>
                  <span className="text-lg font-bold text-green-300">87.5%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Quality Consistency</span>
                  <span className="text-lg font-bold text-green-300">99.2%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                Energy & Cost Analysis
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Total Energy Used</span>
                  <span className="text-xl font-bold text-yellow-300">{totalEnergy} kWh</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Energy per m³</span>
                  <span className="text-lg font-bold text-white">{energyPerM3} kWh/m³</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-700">
                  <span className="text-slate-400">Total Operating Cost</span>
                  <span className="text-lg font-bold text-orange-300">₹{totalCost}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Cost per Liter</span>
                  <span className="text-lg font-bold text-orange-300">₹{costPerLiter}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" />
              Performance Trend (Last {performance.length} Hours)
            </h3>
            <div className="space-y-2">
              {performance.map((perf, idx) => (
                <div key={idx} className="flex items-center gap-4 p-2 hover:bg-slate-700/30 rounded">
                  <div className="w-20 text-sm text-slate-400">
                    {new Date(perf.time).toLocaleTimeString()}
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 bg-slate-700 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-400 h-full"
                        style={{ width: `${perf.overall_efficiency}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-white w-12 text-right">{perf.overall_efficiency.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
