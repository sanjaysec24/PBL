import { useWaterSimulation } from '../context/SimulationContext';

export function useSensorReadings(_limitCount: number = 50) {
  const simulation = useWaterSimulation();

  return {
    readings: simulation.readings,
    statuses: simulation.statuses,
    wqi: simulation.wqi,
    loading: false,
    error: null,
    isEmpty: simulation.readings.length === 0,
    refresh: () => {},
    addReading: async () => {},
  };
}
