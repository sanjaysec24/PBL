import React, { useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeader } from '../components/common/SectionHeader';
import { ReportConfig, ReportSummaryStats } from '../types';
import { APP_CONFIG } from '../constants/config';
import { useReports } from '../hooks/useReports';
import { useWaterSimulation } from '../context/SimulationContext';
import {
  FileText,
  Printer,
  ShieldCheck,
  BarChart3,
  CheckCircle,
  Download,
  Calendar,
  Layers,
  Sparkles,
  Clock,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { formatISOToShortTime } from '../utils/date';
import { cn } from '../lib/utils';

export const ReportsPage: React.FC = () => {
  const { generateReport, loading: isGenerating } = useReports();
  const { maxTurbidity, avgTemperature, unsafeReachedTimestamp, stage, elapsedSeconds } = useWaterSimulation();
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('weekly');
  const [config, setConfig] = useState<ReportConfig>({
    reportTitle: 'Water Safety & Environmental Quality Compliance Report (Simulation Mode)',
    preparedBy: APP_CONFIG.labUserName,
    department: APP_CONFIG.organization,
    dateRange: '7d',
    selectedSensors: ['temperature', 'turbidity', 'flowRate'],
    includeCharts: true,
    includeAnomalyLog: true,
    format: 'pdf',
  });

  // Recent Reports data list
  const recentReports = [
    {
      id: 'REP-SIM-01',
      title: 'Water Contamination Simulation & Threshold Audit',
      type: 'Simulation Audit',
      dateRange: 'Live Simulation Session',
      generatedAt: 'Just now',
      wqi: maxTurbidity > 30 ? 45 : 88,
      status: maxTurbidity > 30 ? 'Unsafe / Contaminated' : 'Compliant / Clean',
      samples: elapsedSeconds,
    },
    {
      id: 'REP-2026-08W3',
      title: 'Weekly Water Safety & Potability Audit',
      type: 'Weekly Audit',
      dateRange: 'Aug 19 – Aug 26, 2026',
      generatedAt: 'Today, 09:30 AM',
      wqi: 87,
      status: 'Compliant',
      samples: 336,
    },
    {
      id: 'REP-2026-07M',
      title: 'Monthly CCME Water Quality Evaluation',
      type: 'Monthly Audit',
      dateRange: 'Jul 01 – Jul 31, 2026',
      generatedAt: 'Aug 01, 2026',
      wqi: 89,
      status: 'Compliant',
      samples: 1440,
    },
  ];

  // Calculated Statistics reflecting simulation data
  const stats: ReportSummaryStats = {
    averageWqi: maxTurbidity > 30 ? 52 : 88,
    wqiGrade: maxTurbidity > 30 ? 'D (Unsafe / Contaminated)' : 'B (Good Quality)',
    totalSamples: elapsedSeconds || 48,
    complianceRate: maxTurbidity > 30 ? 72.5 : 99.1,
    anomaliesDetected: maxTurbidity > 30 ? 1 : 0,
    tempAvg: avgTemperature,
    turbidityAvg: maxTurbidity,
    flowRateAvg: 6.8,
  };

  const handleGeneratePdf = async () => {
    try {
      await generateReport(config);
      window.print();
    } catch (err) {
      console.warn('Report generation failed:', err);
      window.print();
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Page Header */}
      <PageHeader
        title="Reports & Analytics"
        description="Generate formal laboratory compliance summaries and simulation audit documentation"
        badgeText="Simulation Data Verified"
        actions={
          <button
            onClick={handleGeneratePdf}
            disabled={isGenerating}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0BAA9F] hover:bg-[#0BAA9F]/90 rounded-xl shadow-soft flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Export PDF / Print</span>
          </button>
        }
      />

      {/* Simulation Compliance Banner */}
      <div className="bg-[#F3FBFF] border border-[#B6CCD9] rounded-2xl p-5 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-[#0E6B6B] font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-[#0BAA9F]" />
          <span>Simulated Demonstration Data Summary</span>
        </div>
        <p className="text-xs text-[#7FA3B8] leading-relaxed">
          This report reflects data generated locally from the <strong className="text-[#0E6B6B]">Water Quality Contamination Simulation Mode</strong>. It tracks the 3-stage progression from clean water (0–10s) through gradual contamination (10–18s) to high contamination (&gt;18s).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-mono">
          <div className="p-3 bg-white rounded-xl border border-[#B6CCD9]/60">
            <span className="text-[#7FA3B8] font-sans block text-[10px]">Maximum Observed Turbidity</span>
            <span className="text-base font-bold text-[#0E6B6B]">{maxTurbidity} NTU</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-[#B6CCD9]/60">
            <span className="text-[#7FA3B8] font-sans block text-[10px]">Average Temperature</span>
            <span className="text-base font-bold text-[#0E6B6B]">{avgTemperature} °C</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-[#B6CCD9]/60">
            <span className="text-[#7FA3B8] font-sans block text-[10px]">Unsafe Threshold Crossed At</span>
            <span className="text-base font-bold text-[#EF4444]">
              {unsafeReachedTimestamp ? formatISOToShortTime(unsafeReachedTimestamp) : 'Not Reached Yet (Nominal)'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Report Configuration & Recent Archives */}
        <div className="space-y-6">
          {/* Report Configuration Card */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] p-5 sm:p-6 shadow-soft space-y-4">
            <SectionHeader
              title="Report Generator"
              subtitle="Configure scope and metadata"
              icon={FileText}
            />

            {/* Report Type Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0E6B6B]">Report Period Type</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(['daily', 'weekly', 'monthly', 'custom'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setReportType(type)}
                    className={cn(
                      'py-2 px-3 rounded-xl font-semibold capitalize transition-all cursor-pointer border',
                      reportType === type
                        ? 'bg-[#0BAA9F] text-white border-[#0BAA9F] shadow-soft'
                        : 'bg-[#F3FBFF] text-[#7FA3B8] border-[#B6CCD9]/60 hover:text-[#0E6B6B]'
                    )}
                  >
                    {type} Report
                  </button>
                ))}
              </div>
            </div>

            {/* Report Title Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0E6B6B]">Report Title</label>
              <input
                type="text"
                value={config.reportTitle}
                onChange={(e) => setConfig({ ...config, reportTitle: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#F3FBFF] border border-[#B6CCD9] text-[#0E6B6B] focus:outline-hidden focus:ring-2 focus:ring-[#0BAA9F]/30"
              />
            </div>

            {/* Prepared By */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#0E6B6B]">Prepared By</label>
              <input
                type="text"
                value={config.preparedBy}
                onChange={(e) => setConfig({ ...config, preparedBy: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#F3FBFF] border border-[#B6CCD9] text-[#0E6B6B] focus:outline-hidden focus:ring-2 focus:ring-[#0BAA9F]/30"
              />
            </div>
          </div>

          {/* Recent Report Archives */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] p-5 sm:p-6 shadow-soft space-y-4">
            <SectionHeader
              title="Simulation & Recent Archives"
              subtitle="Previously generated compliance records"
              icon={Calendar}
            />

            <div className="space-y-3">
              {recentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3.5 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 hover:border-[#0BAA9F] transition-all space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0E6B6B]">{rep.id}</span>
                    <span className="font-mono text-[10px] text-[#7FA3B8]">{rep.generatedAt}</span>
                  </div>
                  <h4 className="text-xs font-semibold text-[#0E6B6B] leading-tight">{rep.title}</h4>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#B6CCD9]/40">
                    <span className="text-[#7FA3B8]">{rep.dateRange}</span>
                    <span className="font-semibold text-[#0BAA9F]">WQI: {rep.wqi}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Formal Report Preview & Statistics Matrix */}
        <div className="lg:col-span-2 space-y-6">
          {/* Formal PDF Report Preview Sheet */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] p-6 sm:p-8 shadow-card space-y-6 relative overflow-hidden">
            {/* Watermark badge */}
            <div className="absolute top-4 right-6 text-right">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#0BAA9F] bg-[#E6F6FF] px-2.5 py-1 rounded-md border border-[#B6CCD9]/60">
                Simulation Certified
              </span>
            </div>

            {/* Header info */}
            <div className="space-y-2 border-b border-[#B6CCD9]/60 pb-6">
              <div className="flex items-center gap-2 text-[#0BAA9F] font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
                {config.department}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0E6B6B]">
                {config.reportTitle}
              </h2>
              <p className="text-xs text-[#7FA3B8]">
                Prepared by <strong className="text-[#0E6B6B]">{config.preparedBy}</strong> • Generated on {new Date().toLocaleDateString()}
              </p>
            </div>

            {/* Key Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 space-y-1">
                <span className="text-[11px] text-[#7FA3B8] font-sans">Water Quality Index</span>
                <p className="text-xl font-bold font-mono text-[#0E6B6B]">{stats.averageWqi} / 100</p>
                <span className="text-[10px] font-semibold text-[#0BAA9F]">{stats.wqiGrade}</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 space-y-1">
                <span className="text-[11px] text-[#7FA3B8] font-sans">Simulation Samples</span>
                <p className="text-xl font-bold font-mono text-[#0E6B6B]">{stats.totalSamples}</p>
                <span className="text-[10px] font-semibold text-[#16A34A]">Active Ticks</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 space-y-1">
                <span className="text-[11px] text-[#7FA3B8] font-sans">Compliance Rate</span>
                <p className="text-xl font-bold font-mono text-[#0E6B6B]">{stats.complianceRate}%</p>
                <span className="text-[10px] font-semibold text-[#16A34A]">ISO Safe Standard</span>
              </div>

              <div className="p-4 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9]/60 space-y-1">
                <span className="text-[11px] text-[#7FA3B8] font-sans">Anomalies / Spikes</span>
                <p className="text-xl font-bold font-mono text-[#EF4444]">{stats.anomaliesDetected}</p>
                <span className="text-[10px] font-semibold text-[#EF4444]">Contamination Triggered</span>
              </div>
            </div>

            {/* Parameter Metric Summary Matrix Table */}
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-[#0E6B6B] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#0BAA9F]" />
                <span>Parameter Metric Summary Matrix</span>
              </h3>

              <div className="overflow-x-auto rounded-xl border border-[#B6CCD9]/60">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3FBFF] text-[#0E6B6B] font-semibold border-b border-[#B6CCD9]/60">
                    <tr>
                      <th className="px-4 py-3">Parameter</th>
                      <th className="px-4 py-3">Observed Average</th>
                      <th className="px-4 py-3">Safe Threshold</th>
                      <th className="px-4 py-3 text-right">Evaluation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#B6CCD9]/40">
                    <tr className="hover:bg-[#E6F6FF]/30">
                      <td className="px-4 py-3 font-sans font-medium text-[#0E6B6B]">Water Temperature</td>
                      <td className="px-4 py-3 font-bold text-[#0E6B6B]">{stats.tempAvg} °C</td>
                      <td className="px-4 py-3 text-[#7FA3B8] font-sans">18.0 – 28.0 °C</td>
                      <td className="px-4 py-3 text-right font-sans">
                        <span className="text-[#16A34A] font-semibold">Nominal</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-[#E6F6FF]/30">
                      <td className="px-4 py-3 font-sans font-medium text-[#0E6B6B]">Turbidity (Simulated Max)</td>
                      <td className="px-4 py-3 font-bold text-[#0E6B6B]">{stats.turbidityAvg} NTU</td>
                      <td className="px-4 py-3 text-[#7FA3B8] font-sans">0.0 – 30.0 NTU (Safe limit)</td>
                      <td className="px-4 py-3 text-right font-sans">
                        <span className={cn('font-semibold', stats.turbidityAvg > 30 ? 'text-[#EF4444]' : 'text-[#16A34A]')}>
                          {stats.turbidityAvg > 30 ? 'Contaminated (>30 NTU)' : 'Nominal'}
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-[#E6F6FF]/30">
                      <td className="px-4 py-3 font-sans font-medium text-[#0E6B6B]">Flow Rate</td>
                      <td className="px-4 py-3 font-bold text-[#0E6B6B]">{stats.flowRateAvg} L/min</td>
                      <td className="px-4 py-3 text-[#7FA3B8] font-sans">2.0 – 15.0 L/min</td>
                      <td className="px-4 py-3 text-right font-sans">
                        <span className="text-[#16A34A] font-semibold">Nominal</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Audit Verification Footer */}
            <div className="p-4 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7FA3B8]">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-[#16A34A] shrink-0" />
                <div>
                  <p className="font-bold text-[#0E6B6B]">Certified Simulation Compliance Report</p>
                  <p className="text-[11px] text-[#7FA3B8]">
                    Telemetry generated via AquaMonitor Frontend Contamination Simulation Mode.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  const json = JSON.stringify({ config, stats, generatedAt: new Date().toISOString() }, null, 2);
                  const blob = new Blob([json], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `aquamonitor_simulation_audit_${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                }}
                className="px-3.5 py-1.5 bg-white border border-[#B6CCD9] hover:bg-[#E6F6FF] rounded-xl font-semibold text-[#0E6B6B] flex items-center gap-1.5 cursor-pointer shadow-soft transition-colors"
              >
                <Download className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
