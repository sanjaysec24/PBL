import React from 'react';
import { useWaterSimulation } from '../../context/SimulationContext';
import { Play, Pause, RotateCcw, Activity, ShieldAlert, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

export const SimulationControlWidget: React.FC = () => {
  const {
    isRunning,
    elapsedSeconds,
    stage,
    stageLabel,
    indicators,
    startSimulation,
    pauseSimulation,
    restartSimulation,
  } = useWaterSimulation();

  // Format elapsed seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#B6CCD9] p-5 sm:p-6 shadow-card space-y-4 relative overflow-hidden">
      {/* Background ambient badge glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#E6F6FF] to-transparent pointer-events-none rounded-bl-full opacity-60" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#B6CCD9]/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E6F6FF] text-[#0BAA9F] border border-[#B6CCD9]/60 flex items-center justify-center shadow-soft shrink-0">
            <Activity className="w-5 h-5 stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#0E6B6B] tracking-tight">
                Water Contamination Simulation Hub
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#0BAA9F]/10 text-[#0BAA9F] border border-[#0BAA9F]/30 px-2 py-0.5 rounded-full">
                Interactive Demo
              </span>
            </div>
            <p className="text-xs text-[#7FA3B8] font-normal mt-0.5">
              Demonstrating clean water, gradual contamination, and unsafe critical alert thresholds.
            </p>
          </div>
        </div>

        {/* Timer & Stage Badge */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-[#F3FBFF] border border-[#B6CCD9] font-mono text-xs font-bold text-[#0E6B6B] flex items-center gap-1.5 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#0BAA9F] animate-pulse" />
            <span>Time: {formatTime(elapsedSeconds)}</span>
          </div>

          <span
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 shadow-xs',
              stage === 'clean'
                ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                : stage === 'transition'
                ? 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30'
                : 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30'
            )}
          >
            {stage === 'clean' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            <span>{stageLabel}</span>
          </span>
        </div>
      </div>

      {/* Control Buttons & Hardware Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {/* Simulation Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 bg-[#F3FBFF] p-3.5 rounded-xl border border-[#B6CCD9]/60">
          <span className="text-xs font-bold text-[#0E6B6B] mr-1">Controls:</span>
          {isRunning ? (
            <button
              onClick={pauseSimulation}
              className="px-3.5 py-2 text-xs font-semibold text-[#0E6B6B] bg-[#FFFFFF] hover:bg-[#E6F6FF] border border-[#B6CCD9] rounded-xl shadow-soft flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Pause Simulation</span>
            </button>
          ) : (
            <button
              onClick={startSimulation}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0BAA9F] hover:bg-[#0BAA9F]/95 rounded-xl shadow-soft flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume / Start</span>
            </button>
          )}

          <button
            onClick={restartSimulation}
            className="px-3.5 py-2 text-xs font-semibold text-[#0E6B6B] bg-[#FFFFFF] hover:bg-[#E6F6FF] border border-[#B6CCD9] rounded-xl shadow-soft flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0BAA9F]" />
            <span>Restart Clean State</span>
          </button>
        </div>

        {/* Local Hardware Peripherals Status (ESP32 LEDs & Buzzer) */}
        <div className="flex items-center justify-around bg-[#F3FBFF] p-3.5 rounded-xl border border-[#B6CCD9]/60 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'w-3 h-3 rounded-full transition-all duration-300',
                indicators.greenLed ? 'bg-[#16A34A] shadow-[0_0_10px_#16A34A]' : 'bg-[#B6CCD9] opacity-40'
              )}
            />
            <span className="text-[#0E6B6B] font-bold">Green LED</span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                'w-3 h-3 rounded-full transition-all duration-300',
                indicators.redLed ? 'bg-[#EF4444] shadow-[0_0_10px_#EF4444] animate-pulse' : 'bg-[#B6CCD9] opacity-40'
              )}
            />
            <span className="text-[#0E6B6B] font-bold">Red LED</span>
          </div>

          <div className="flex items-center gap-2">
            <Zap
              className={cn(
                'w-4 h-4 transition-all duration-300',
                indicators.buzzer ? 'text-[#EF4444] animate-bounce' : 'text-[#7FA3B8] opacity-40'
              )}
            />
            <span className="text-[#0E6B6B] font-bold">Buzzer</span>
          </div>
        </div>
      </div>
    </div>
  );
};
