import { useMemo } from 'react';
import { useWaterSimulation } from '../context/SimulationContext';
import { INITIAL_ALERTS } from '../mocks/mockData';

export function useAlerts(_limitCount: number = 30) {
  const simulation = useWaterSimulation();

  // Combine initial mock alerts with simulation alerts if any
  const alerts = useMemo(() => {
    return [...simulation.simulationAlerts, ...INITIAL_ALERTS];
  }, [simulation.simulationAlerts]);

  const activeAlerts = useMemo(() => alerts.filter((a) => !a.resolved), [alerts]);

  return {
    alerts,
    activeAlerts,
    loading: false,
    error: null,
    isEmpty: alerts.length === 0,
    refresh: () => {},
    resolveAlert: async () => {},
  };
}
