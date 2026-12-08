import { NavigationProvider } from './context/NavigationContext';
import { SimulationProvider } from './context/SimulationContext';
import { AppShell } from './components/layout/AppShell';

export default function App() {
  return (
    <NavigationProvider>
      <SimulationProvider>
        <AppShell />
      </SimulationProvider>
    </NavigationProvider>
  );
}
