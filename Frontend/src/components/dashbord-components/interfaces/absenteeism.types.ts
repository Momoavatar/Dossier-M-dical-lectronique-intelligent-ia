export interface AbsenteeismTotalRate {
  month: number;
  year: number;
  totalEmployees: number;
  employeesWithCertificate: number;
  absenteeismRate: number; // En pourcentage
}

export interface AbsenteeismDepartmentRate {
  month: number;
  year: number;
  departments: Array<{
    department: string;
    totalEmployees: number;
    employeesWithCertificate: number;
    absenteeismRate: number; 
  }>;
}

export interface AbsenteeismAverageDuration {
  month: number;
  year: number;
  departments: Array<{
    department: string;
    totalDuration: number; 
    employeeCountWithCertificat: number; 
    averageDuration: number; 
  }>;
}

export interface AvailableMonth {
  month: number;
  year: number;
  label: string;
}