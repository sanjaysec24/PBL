import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeader } from '../components/common/SectionHeader';
import { SimulationControlWidget } from '../components/dashboard/SimulationControlWidget';
import { SensorStatus, SensorType } from '../types';
import { useSensorReadings } from '../hooks/useSensorReadings';
import {
  Play,
  Pause,
  Activity,
  Layers,
  Thermometer,
  Eye,
  Gauge,
  Sparkles,
  Wifi
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatISOToShortTime } from '../utils/date';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const SENSOR_TABS: { id: SensorType; label: string; icon: React.ElementType; unit: string; range: string }[] = [
  { id: 'temperature', label: 'Temperature', icon: Thermometer, unit: '°C', range: '18 – 28 °C' },
  { id: 'turbidity', label: 'Turbidity', icon: Eye, unit: 'NTU', range: '0.0 – 5.0 NTU' },
  { id: 'flowRate', label: 'Flow Rate', icon: Gauge, unit: 'L/min', range: '2.0 – 15.0 L/min' },
];

export const LiveMonitorPage: React.FC = () => {
  const { statuses, readings: liveStreamBuffer } = useSensorReadings(30);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [sampleRateMs, setSampleRateMs] = useState<number>(2000);
  const [packetCount, setPacketCount] = useState<number>(2410);
  const [selectedSensorId, setSelectedSensorId] = useState<SensorType>('temperature');

  const activeSensorStatus = statuses.find((s) => s.id === selectedSensorId) || statuses[0];
  const activeTabConfig = SENSOR_TABS.find((t) => t.id === selectedSensorId) || SENSOR_TABS[0];
  const ActiveIcon = activeTabConfig.icon;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Page Header */}
      <PageHeader
        title="Live Sensor Monitoring"
        description="Real-time high-frequency telemetry observation from connected probe matrix"
        badgeText={isStreaming ? 'Stream Active' : 'Stream Paused'}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className={cn(
                'px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-soft',
                isStreaming
                  ? 'bg-[#FFFFFF] text-[#0E6B6B] border border-[#B6CCD9] hover:bg-[#E6F6FF]'
                  : 'bg-[#16A34A] text-white hover:bg-[#15803d]'
              )}
            >
              {isStreaming ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#F59E0B] stroke-[2]" />
                  <span>Pause Stream</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 stroke-[2]" />
                  <span>Resume Stream</span>
                </>
              )}
            </button>
          </div>
        }
      />

      {/* 1.5. Simulation Control Hub */}
      <section aria-label="Contamination Simulation Hub">
        <SimulationControlWidget />
      </section>

      {/* 2. Top Sensor Parameter Selector & Hardware Stream Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-3 sm:p-4 bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] shadow-soft">
        {/* Sensor Parameter Segmented Tabs */}
        <div className="flex items-center overflow-x-auto p-1 bg-[#F3FBFF] rounded-xl border border-[#B6CCD9]/60 max-w-full">
          {SENSOR_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedSensorId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedSensorId(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer',
                  isSelected
                    ? 'bg-[#E6F6FF] text-[#0E6B6B] border border-[#B6CCD9] shadow-xs'
                    : 'text-[#7FA3B8] hover:text-[#0E6B6B] hover:bg-[#FFFFFF]/60'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5 stroke-[1.75]', isSelected ? 'text-[#0BAA9F]' : 'text-[#7FA3B8]')} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Stream Status & Sample Rate Controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 font-mono text-[#0E6B6B]">
            <Wifi className="w-3.5 h-3.5 text-[#0BAA9F]" />
            <span>ESP32 Node (Online)</span>
          </div>

          <div className="flex items-center gap-1.5 bg-[#F3FBFF] border border-[#B6CCD9]/60 rounded-xl px-2.5 py-1 text-[#7FA3B8]">
            <span>Rate:</span>
            <select
              value={sampleRateMs}
              onChange={(e) => setSampleRateMs(Number(e.target.value))}
              aria-label="Select Sampling Rate"
              className="bg-transparent font-semibold text-[#0E6B6B] focus:outline-hidden cursor-pointer"
            >
              <option value={1000}>1.0s</option>
              <option value={2000}>2.0s</option>
              <option value={5000}>5.0s</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Main Oscilloscope / Area Chart Card */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] p-5 sm:p-7 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#B6CCD9]/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F6FF] text-[#0BAA9F] border border-[#B6CCD9]/60 flex items-center justify-center shadow-soft shrink-0">
              <ActiveIcon className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#0E6B6B] tracking-tight">
                  {activeTabConfig.label} Real-Time Oscilloscope
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                  Live Stream
                </span>
              </div>
              <p className="text-xs text-[#7FA3B8] font-normal mt-0.5">
                Optimal Operating Range: <span className="font-semibold text-[#0E6B6B] font-mono">{activeTabConfig.range}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-[#F3FBFF] border border-[#B6CCD9] px-4 py-2.5 rounded-xl shadow-xs">
            <div>
              <span className="text-[10px] text-[#7FA3B8] font-sans block">Current Live Value</span>
              <span className="text-2xl font-extrabold text-[#0E6B6B] leading-none">
                {Number.isFinite(activeSensorStatus?.value) ? activeSensorStatus.value : '--'} <span className="text-sm font-sans font-semibold text-[#7FA3B8]">{activeSensorStatus?.unit}</span>
              </span>
            </div>
            <div className="border-l border-[#B6CCD9] pl-4 text-right text-xs">
              <span className="text-[10px] text-[#7FA3B8] font-sans block">Sensor Status</span>
              <span className={cn('font-bold uppercase tracking-wider', activeSensorStatus?.status === 'normal' ? 'text-[#16A34A]' : 'text-[#EF4444]')}>
                {activeSensorStatus?.status || 'Normal'}
              </span>
            </div>
          </div>
        </div>

        {/* Recharts Area Chart */}
        <div className="h-72 sm:h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={liveStreamBuffer.map((r) => ({
                time: formatISOToShortTime(r.timestamp),
                value: r[selectedSensorId],
              }))}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="liveGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0BAA9F" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0BAA9F" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6F6FF" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: '#7FA3B8', fontFamily: 'monospace' }}
                tickLine={false}
                axisLine={{ stroke: '#B6CCD9' }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#7FA3B8', fontFamily: 'monospace' }}
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[#FFFFFF] text-[#0E6B6B] p-3 rounded-xl border border-[#B6CCD9] shadow-card text-xs font-mono space-y-1">
                        <p className="text-[11px] text-[#7FA3B8] font-sans font-medium">{label}</p>
                        <p className="text-[#0BAA9F] font-bold">
                          {activeTabConfig.label}: {payload[0]?.value} {activeTabConfig.unit}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0BAA9F"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#liveGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
