export function formatTemperature(val: number): string {
  return `${val.toFixed(1)} °C`;
}

export function formatTurbidity(val: number): string {
  return `${val.toFixed(1)} NTU`;
}

export function formatFlowRate(val: number): string {
  return `${val.toFixed(1)} L/min`;
}
