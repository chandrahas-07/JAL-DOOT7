import { useState, useEffect } from 'react';
import { AlertCircle, Droplet, Activity, Zap, Gauge, Users, Wrench } from 'lucide-react';
import Dashboard from './components/Dashboard';
import SensorMonitor from './components/SensorMonitor';
import AlertSystem from './components/AlertSystem';
import Analytics from './components/Analytics';
import RealTimeVisualization from './components/RealTimeVisualization';
import PredictiveMaintenance from './components/PredictiveMaintenance';
import UserManagement from './components/UserManagement';
import AdvancedAnalytics from './components/AdvancedAnalytics';
import { supabase } from './lib/supabase';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sensorData, setSensorData] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sensorsRes, equipmentRes, alertsRes] = await Promise.all([
          supabase.from('sensor_readings').select('*').order('time', { ascending: false }).limit(100),
          supabase.from('equipment').select('*'),
          supabase.from('alerts').select('*').eq('status', 'open').order('time', { ascending: false }).limit(20),
        ]);

        if (sensorsRes.data) setSensorData(sensorsRes.data);
        if (equipmentRes.data) setEquipment(equipmentRes.data);
        if (alertsRes.data) setAlerts(alertsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const tabItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'realtime', label: 'Real-Time Data', icon: Gauge },
    { id: 'sensors', label: 'Sensor Monitor', icon: Droplet },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'alerts', label: 'Alerts', icon: AlertCircle },
    { id: 'analytics', label: 'Deep Analytics', icon: Zap },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <header className="border-b border-slate-700 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <Droplet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">JAL-DOOT</h1>
            <span className="text-slate-400">Water Management System</span>
          </div>
        </div>
      </header>

      <nav className="border-b border-slate-700 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {tabItems.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-400'
                      : 'border-transparent text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-slate-400">Loading system data...</div>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && <Dashboard sensorData={sensorData} equipment={equipment} alerts={alerts} />}
            {activeTab === 'realtime' && <RealTimeVisualization />}
            {activeTab === 'sensors' && <SensorMonitor sensorData={sensorData} />}
            {activeTab === 'maintenance' && <PredictiveMaintenance />}
            {activeTab === 'alerts' && <AlertSystem alerts={alerts} />}
            {activeTab === 'analytics' && <AdvancedAnalytics />}
            {activeTab === 'users' && <UserManagement />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
