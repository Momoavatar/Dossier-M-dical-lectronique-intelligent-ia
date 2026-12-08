export interface MonthlyConsultationData {
  month: number;
  year: number;
  departments: Array<{
    department: string;
    consultations: number;
  }>;
}

export interface MonthlyRateData {
  month: number;
  year: number;
  departments: Array<{
    department: string;
    totalEmployees: number;
    consultedEmployees: number;
    rate: number;
  }>;
}

export interface DepartmentRiskLevel {
  month: number;
  year: number;
  departments: Array<{
    department: string;
    consultationRate: number;
    riskColor: 'green' | 'yellow' | 'red';
    riskLevel: 'Faible' | 'Modéré' | 'Élevé';
  }>;
}

export interface AvailableMonth {
  month: number;
  year: number;
  label: string;
}