export interface ReportConfig {
  reportTitle: string;
  preparedBy: string;
  department: string;
  dateRange: '24h' | '7d' | '30d' | 'custom';
  selectedSensors: Array<'temperature' | 'turbidity' | 'flowRate'>;
  includeCharts: boolean;
  includeAnomalyLog: boolean;
  format: 'pdf' | 'csv' | 'json';
}

export interface ReportSummaryStats {
  averageWqi: number;
  wqiGrade: string;
  totalSamples: number;
  complianceRate: number; // %
  anomaliesDetected: number;
  tempAvg: number;
  turbidityAvg: number;
  flowRateAvg: number;
}
