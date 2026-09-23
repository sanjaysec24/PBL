export type ConnectionStatus = 'connected' | 'reconnecting' | 'offline';

export type SensorType = 'temperature' | 'turbidity' | 'flowRate';

export interface SensorReading {
  timestamp: string;
  temperature: number; // °C
  turbidity: number;   // NTU
  flowRate: number;    // L/min
}

export interface SensorStatus {
  id: SensorType;
  name: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  minThreshold: number;
  maxThreshold: number;
  lastUpdated: string;
}

export interface DeviceInfo {
  deviceId: string;
  hardwareVersion: string;
  firmwareVersion: string;
  ipAddress: string;
  macAddress: string;
  uptimeSeconds: number;
  lastPingTime: string;
}
