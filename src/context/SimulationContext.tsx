import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import { SensorReading, SensorStatus, AlertItem } from '../types';

export type SimulationStage = 'clean' | 'transition' | 'unsafe';

interface SimulationContextType {
  isActive: boolean;
  isRunning: boolean;
  elapsedSeconds: number;
  stage: SimulationStage;
  stageLabel: string;
  readings: SensorReading[];
  statuses: SensorStatus[];
  wqi: { score: number; status: string; color: string };
  indicators: { greenLed: boolean; redLed: boolean; buzzer: boolean };
  simulationAlerts: AlertItem[];
  maxTurbidity: number;
  avgTemperature: number;
  unsafeReachedTimestamp: string | null;
  startSimulation: () => void;
  pauseSimulation: () => void;
  restartSimulation: () => void;
  toggleSimulation: () => void;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

// Initial clean readings for start
const generateInitialCleanReadings = (): SensorReading[] => {
  const readings: SensorReading[] = [];
  const now = Date.now();
  for (let i = 9; i >= 0; i--) {
    readings.push({
      timestamp: new Date(now - i * 2000).toISOString(),
      temperature: Number((27.0 + (Math.random() * 0.6 - 0.3)).toFixed(1)),
      turbidity: Number((4.5 + (Math.random() * 2.0 - 1.0)).toFixed(1)),
      flowRate: Number((6.8 + (Math.random() * 0.4 - 0.2)).toFixed(1)),
    });
  }
  return readings;
};

export function calculateSimulationWQI(readings: {
  temperature: number;
  turbidity: number;
  flowRate: number;
}): { score: number; status: string; color: string } {
  // Prototype WQI formula per requirements:
  let turbScore = 15;
  const t = readings.turbidity;
  if (t <= 1) turbScore = 100;
  else if (t <= 5) turbScore = 90;
  else if (t <= 10) turbScore = 75;
  else if (t <= 25) turbScore = 55;
  else if (t <= 50) turbScore = 35;
  else turbScore = 15;

  let tempScore = 50;
  const temp = readings.temperature;
  if (temp >= 10 && temp <= 30) tempScore = 100;
  else if (temp >= 5 && temp <= 35) tempScore = 75;
  else tempScore = 50;

  const score = Math.round(turbScore * 0.70 + tempScore * 0.30);

  let status = 'Good Water Quality';
  let color = '#10B981';
  if (t > 30 || score < 60) {
    status = 'Unsafe Water (Poor / Contaminated)';
    color = '#EF4444';
  } else if (score >= 80) {
    status = 'Excellent Water Quality (High Purity)';
    color = '#10B981';
  } else {
    status = 'Fair Water Quality';
    color = '#F59E0B';
  }

  return { score, status, color };
}

const fallbackReadings = generateInitialCleanReadings();
const fallbackReading = fallbackReadings[fallbackReadings.length - 1];

const defaultSimulationContext: SimulationContextType = {
  isActive: true,
  isRunning: true,
  elapsedSeconds: 0,
  stage: 'clean',
  stageLabel: 'Clean Water (Stage 1)',
  readings: fallbackReadings,
  statuses: [
    { id: 'temperature', name: 'Water Temperature', value: fallbackReading.temperature, unit: '°C', status: 'normal', minThreshold: 18, maxThreshold: 28, lastUpdated: 'Just now' },
    { id: 'turbidity', name: 'Turbidity', value: fallbackReading.turbidity, unit: 'NTU', status: 'normal', minThreshold: 0, maxThreshold: 30, lastUpdated: 'Just now' },
    { id: 'flowRate', name: 'Flow Rate', value: fallbackReading.flowRate, unit: 'L/min', status: 'normal', minThreshold: 2, maxThreshold: 15, lastUpdated: 'Just now' },
  ],
  wqi: calculateSimulationWQI(fallbackReading),
  indicators: { greenLed: true, redLed: false, buzzer: false },
  simulationAlerts: [],
  maxTurbidity: 5.5,
  avgTemperature: 27.0,
  unsafeReachedTimestamp: null,
  startSimulation: () => {},
  pauseSimulation: () => {},
  restartSimulation: () => {},
  toggleSimulation: () => {},
};

export const SimulationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [readings, setReadings] = useState<SensorReading[]>(generateInitialCleanReadings());
  const [alertTriggered, setAlertTriggered] = useState<boolean>(false);
  const [simulationAlerts, setSimulationAlerts] = useState<AlertItem[]>([]);
  const [unsafeReachedTimestamp, setUnsafeReachedTimestamp] = useState<string | null>(null);

  const stage: SimulationStage = useMemo(() => {
    if (elapsedSeconds < 10) return 'clean';
    if (elapsedSeconds < 18) return 'transition';
    return 'unsafe';
  }, [elapsedSeconds]);

  const stageLabel = useMemo(() => {
    if (stage === 'clean') return 'Clean Water (Stage 1)';
    if (stage === 'transition') return 'Contamination in Progress (Stage 2)';
    return 'Unsafe Water (Stage 3)';
  }, [stage]);

  useEffect(() => {
    if (!isActive || !isRunning) return;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, isRunning]);

  useEffect(() => {
    if (!isActive) return;

    let newTemp = 27.0;
    let newTurb = 5.0;
    let newFlow = 6.8;

    if (elapsedSeconds <= 10) {
      newTemp = Number((26.5 + Math.random() * 1.0).toFixed(1));
      newTurb = Number((3.0 + Math.random() * 4.0).toFixed(1));
      newFlow = Number((6.0 + Math.random() * 1.5).toFixed(1));
    } else if (elapsedSeconds <= 18) {
      const p = Math.min(1, (elapsedSeconds - 10) / 8);
      newTemp = Number((27.0 + p * 4.0 + (Math.random() * 0.4 - 0.2)).toFixed(1));
      newTurb = Number((5.0 + p * 37.0 + (Math.random() * 2.0 - 1.0)).toFixed(1));
      newFlow = Number((5.5 + Math.random() * 2.0).toFixed(1));
    } else {
      newTemp = Number((30.0 + Math.random() * 4.0).toFixed(1));
      newTurb = Number((42.0 + Math.random() * 48.0).toFixed(1));
      newFlow = Number((4.0 + Math.random() * 3.5).toFixed(1));
    }

    const nowIso = new Date().toISOString();
    const newReading: SensorReading = {
      timestamp: nowIso,
      temperature: newTemp,
      turbidity: newTurb,
      flowRate: newFlow,
    };

    setReadings((prev) => [...prev.slice(-49), newReading]);

    if (newTurb > 30) {
      if (!unsafeReachedTimestamp) {
        setUnsafeReachedTimestamp(nowIso);
      }
      if (!alertTriggered) {
        setAlertTriggered(true);
        const newAlert: AlertItem = {
          id: `sim-alt-${Date.now()}`,
          sensorId: 'turbidity',
          sensorName: 'Turbidity',
          severity: 'critical',
          message: `Water turbidity has exceeded the safe limit. Current: ${newTurb} NTU (Safe Threshold: 30 NTU).`,
          value: newTurb,
          unit: 'NTU',
          threshold: '> 30 NTU',
          timestamp: nowIso,
          resolved: false,
        };
        setSimulationAlerts((prev) => [newAlert, ...prev]);
      }
    } else if (newTurb <= 30 && alertTriggered && elapsedSeconds < 10) {
      setAlertTriggered(false);
    }
  }, [elapsedSeconds, isActive, alertTriggered, unsafeReachedTimestamp]);

  const maxTurbidity = useMemo(() => {
    if (readings.length === 0) return 0;
    return Math.max(...readings.map((r) => r.turbidity));
  }, [readings]);

  const avgTemperature = useMemo(() => {
    if (readings.length === 0) return 27;
    const sum = readings.reduce((acc, r) => acc + r.temperature, 0);
    return Number((sum / readings.length).toFixed(1));
  }, [readings]);

  const latestReading = useMemo(() => {
    if (readings.length === 0) {
      return { timestamp: new Date().toISOString(), temperature: 27, turbidity: 4.5, flowRate: 6.8 };
    }
    return readings[readings.length - 1];
  }, [readings]);

  const isUnsafe = latestReading.turbidity > 30;

  const statuses = useMemo<SensorStatus[]>(() => {
    return [
      {
        id: 'temperature',
        name: 'Water Temperature',
        value: latestReading.temperature,
        unit: '°C',
        status: latestReading.temperature > 32 ? 'critical' : latestReading.temperature > 29 ? 'warning' : 'normal',
        minThreshold: 18.0,
        maxThreshold: 28.0,
        lastUpdated: 'Just now',
      },
      {
        id: 'turbidity',
        name: 'Turbidity',
        value: latestReading.turbidity,
        unit: 'NTU',
        status: isUnsafe ? 'critical' : latestReading.turbidity > 15 ? 'warning' : 'normal',
        minThreshold: 0,
        maxThreshold: 30.0,
        lastUpdated: 'Just now',
      },
      {
        id: 'flowRate',
        name: 'Flow Rate',
        value: latestReading.flowRate,
        unit: 'L/min',
        status: 'normal',
        minThreshold: 2.0,
        maxThreshold: 15.0,
        lastUpdated: 'Just now',
      },
    ];
  }, [latestReading, isUnsafe]);

  const wqi = useMemo(() => {
    return calculateSimulationWQI(latestReading);
  }, [latestReading]);

  const indicators = useMemo(() => {
    if (stage === 'clean') {
      return { greenLed: true, redLed: false, buzzer: false };
    }
    if (stage === 'transition') {
      if (isUnsafe) {
        return { greenLed: false, redLed: true, buzzer: true };
      }
      return { greenLed: true, redLed: false, buzzer: false };
    }
    return { greenLed: false, redLed: true, buzzer: true };
  }, [stage, isUnsafe]);

  const startSimulation = useCallback(() => {
    setIsActive(true);
    setIsRunning(true);
  }, []);

  const pauseSimulation = useCallback(() => {
    setIsRunning(false);
  }, []);

  const restartSimulation = useCallback(() => {
    setIsActive(true);
    setIsRunning(true);
    setElapsedSeconds(0);
    setReadings(generateInitialCleanReadings());
    setAlertTriggered(false);
    setSimulationAlerts([]);
    setUnsafeReachedTimestamp(null);
  }, []);

  const toggleSimulation = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        isActive,
        isRunning,
        elapsedSeconds,
        stage,
        stageLabel,
        readings,
        statuses,
        wqi,
        indicators,
        simulationAlerts,
        maxTurbidity,
        avgTemperature,
        unsafeReachedTimestamp,
        startSimulation,
        pauseSimulation,
        restartSimulation,
        toggleSimulation,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useWaterSimulation = (): SimulationContextType => {
  const context = useContext(SimulationContext);
  if (!context) {
    return defaultSimulationContext;
  }
  return context;
};
