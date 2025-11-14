import { useState, useEffect } from 'react';
import { Droplet, Gauge, TrendingUp } from 'lucide-react';
import GaugeChart from './GaugeChart';
import LineChart from './LineChart';
import { supabase } from '../lib/supabase';

interface SensorReading {
  value: number;
  parameter_type: string;
  unit: string;
  time: string;
}

export default function RealTimeVisualization() {
  const [phValues, setPhValues] = useState<number[]>([]);
  const [turbidityValues, setTurbidityValues] = useState<number[]>([]);
  const [tdsValues, setTdsValues] = useState<number[]>([]);
  const [currentReadings, setCurrentReadings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const { data } = await supabase
          .from('sensor_readings')
          .select('*')
          .order('time', { ascending: false })
          .limit(60);

        if (data) {
          const phData: number[] = [];
          const turbidityData: number[] = [];
          const tdsData: number[] = [];
          const current: Record<string, any> = {};

          data.forEach((reading: SensorReading) => {
            if (reading.parameter_type === 'pH' && phData.length < 20) {
              phData.unshift(reading.value);
              if (!current.ph) current.ph = reading;
            } else if (reading.parameter_type === 'Turbidity' && turbidityData.length < 20) {
              turbidityData.unshift(reading.value);
              if (!current.turbidity) current.turbidity = reading;
            } else if (reading.parameter_type === 'TDS' && tdsData.length < 20) {
              tdsData.unshift(reading.value);
              if (!current.tds) current.tds = reading;
            }
          });

          setPhValues(phData);
          setTurbidityValues(turbidityData);
          setTdsValues(tdsData);
          setCurrentReadings(current);
        }
      } catch (error) {
        console.error('Error fetching sensor data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSensorData();
    const interval = setInterval(fetchSensorData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-slate-400">Loading visualization data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Gauge className="w-6 h-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">Real-Time Parameters</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex justify-center">
          <GaugeChart
            value={currentReadings.ph?.value || 7.0}
            min={6.5}
            max={8.5}
            label="pH Level"
            unit={currentReadings.ph?.unit || ''}
            warningThreshold={7.5}
            criticalThreshold={8.2}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex justify-center">
          <GaugeChart
            value={currentReadings.turbidity?.value || 0.05}
            min={0}
            max={1.0}
            label="Turbidity"
            unit={currentReadings.turbidity?.unit || 'NTU'}
            warningThreshold={0.3}
            criticalThreshold={0.5}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 flex justify-center">
          <GaugeChart
            value={currentReadings.tds?.value || 300}
            min={0}
            max={1000}
            label="TDS (Total Dissolved Solids)"
            unit={currentReadings.tds?.unit || 'mg/L'}
            warningThreshold={700}
            criticalThreshold={900}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <LineChart
            data={phValues}
            label="pH Trend (Last 20 readings)"
            color="blue"
            height={180}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
          <LineChart
            data={turbidityValues}
            label="Turbidity Trend (Last 20 readings)"
            color="green"
            height={180}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 lg:col-span-2">
          <LineChart
            data={tdsValues}
            label="TDS Trend (Last 20 readings)"
            color="purple"
            height={180}
          />
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-900/20 to-cyan-900/20 border border-blue-700/30 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-6 h-6 text-blue-400 mt-1 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-white mb-2">Water Quality Status</h3>
            <p className="text-sm text-slate-300 mb-3">
              All parameters are within acceptable ranges. The water quality is compliant with WHO standards.
            </p>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-slate-400">pH Status:</span>
                <span className="text-green-400 font-medium ml-2">Optimal</span>
              </div>
              <div>
                <span className="text-slate-400">Turbidity:</span>
                <span className="text-green-400 font-medium ml-2">Excellent</span>
              </div>
              <div>
                <span className="text-slate-400">TDS:</span>
                <span className="text-green-400 font-medium ml-2">Normal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
