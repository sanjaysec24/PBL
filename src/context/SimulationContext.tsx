import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { SensorReading, SensorStatus, AlertItem } from '../types';

interface SimulationContextType {
  isActive: boolean;
  isRunning: boolean;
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

// Generate initial clean readings (3-7 NTU, 26-28°C)
const generateInitialCleanReadings = (): SensorReading[] => {
  const readings: SensorReading[] = [];
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    readings.push({
      timestamp: new Date(now - i * 2000).toISOString(),
      temperature: Number((26.5 + Math.random() * 1.5).toFixed(1)), // 26 - 28°C
      turbidity: Number((3.5 + Math.random() * 3.0).toFixed(1)), // 3 - 7 NTU
      flowRate: Number((6.5 + Math.random() * 1.0).toFixed(1)), // ~6.8 L/min
    });
  }
  return readings;
};

export function calculateCleanWQI(readings: {
  temperature: number;
  turbidity: number;
  flowRate: number;
}): { score: number; status: string; color: string } {
  // Healthy clean water WQI: 90 - 100
  const t = readings.turbidity;
  const temp = readings.temperature;

  let score = 95;
  if (t <= 5 && temp >= 26 && temp <= 28) {
    score = Math.round(92 + Math.random() * 8); // 92 - 100
  } else {
    score = Math.round(90 + Math.random() * 5); // 90 - 95
  }

  return {
    score: Math.min(100, Math.max(90, score)),
    status: 'Excellent Water Quality (High Purity)',
    color: '#10B981',
  };
}

const fallbackReadings = generateInitialCleanReadings();
const fallbackReading = fallbackReadings[fallbackReadings.length - 1];

const defaultSimulationContext: SimulationContextType = {
  isActive: true,
  isRunning: true,
  readings: fallbackReadings,
  statuses: [
    { id: 'temperature', name: 'Water Temperature', value: fallbackReading.temperature, unit: '°C', status: 'normal', minThreshold: 18, maxThreshold: 28, lastUpdated: 'Just now' },
    { id: 'turbidity', name: 'Turbidity', value: fallbackReading.turbidity, unit: 'NTU', status: 'normal', minThreshold: 0, maxThreshold: 30, lastUpdated: 'Just now' },
    { id: 'flowRate', name: 'Flow Rate', value: fallbackReading.flowRate, unit: 'L/min', status: 'normal', minThreshold: 2, maxThreshold: 15, lastUpdated: 'Just now' },
  ],
  wqi: calculateCleanWQI(fallbackReading),
  indicators: { greenLed: true, redLed: false, buzzer: false },
  simulationAlerts: [],
  maxTurbidity: 6.5,
  avgTemperature: 27.2,
  unsafeReachedTimestamp: null,
  startSimulation: () => {},
  pauseSimulation: () => {},
  restartSimulation: () => {},
  toggleSimulation: () => {},
};

export const SimulationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [readings, setReadings] = useState<SensorReading[]>(generateInitialCleanReadings());

  // Continuous live update every 2 seconds simulating healthy pure water
  useEffect(() => {
    const timer = setInterval(() => {
      const nextTemp = Number((26.5 + Math.random() * 1.5).toFixed(1)); // 26 - 28°C
      const nextTurb = Number((3.5 + Math.random() * 3.0).toFixed(1)); // 3 - 7 NTU
      const nextFlow = Number((6.5 + Math.random() * 1.0).toFixed(1));

      const newReading: SensorReading = {
        timestamp: new Date().toISOString(),
        temperature: nextTemp,
        turbidity: nextTurb,
        flowRate: nextFlow,
      };

      setReadings((prev) => [...prev.slice(-49), newReading]);
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const latestReading = useMemo(() => {
    if (readings.length === 0) return fallbackReading;
    return readings[readings.length - 1];
  }, [readings]);

  const statuses = useMemo<SensorStatus[]>(() => {
    return [
      {
        id: 'temperature',
        name: 'Water Temperature',
        value: latestReading.temperature,
        unit: '°C',
        status: 'normal',
        minThreshold: 18.0,
        maxThreshold: 28.0,
        lastUpdated: 'Just now',
      },
      {
        id: 'turbidity',
        name: 'Turbidity',
        value: latestReading.turbidity,
        unit: 'NTU',
        status: 'normal',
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
  }, [latestReading]);

  const wqi = useMemo(() => {
    return calculateCleanWQI(latestReading);
  }, [latestReading]);

  const indicators = { greenLed: true, redLed: false, buzzer: false };
  const simulationAlerts: AlertItem[] = []; // Zero alerts for normal healthy water

  const maxTurbidity = useMemo(() => {
    if (readings.length === 0) return 6.0;
    return Math.max(...readings.map((r) => r.turbidity));
  }, [readings]);

  const avgTemperature = useMemo(() => {
    if (readings.length === 0) return 27.0;
    const sum = readings.reduce((acc, r) => acc + r.temperature, 0);
    return Number((sum / readings.length).toFixed(1));
  }, [readings]);

  return (
    <SimulationContext.Provider
      value={{
        isActive: true,
        isRunning: true,
        readings,
        statuses,
        wqi,
        indicators,
        simulationAlerts,
        maxTurbidity,
        avgTemperature,
        unsafeReachedTimestamp: null,
        startSimulation: () => {},
        pauseSimulation: () => {},
        restartSimulation: () => {},
        toggleSimulation: () => {},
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
