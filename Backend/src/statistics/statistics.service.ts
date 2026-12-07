import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import {
  DepartmentRiskLevel,
  MonthlyConsultationData,
  MonthlyRateData,
  AnnualDepartmentConsultationRate,
  DepartmentStats,
} from './interfaces/department-risk.interface';
import {
  AbsenteeismTotalRate,
  AbsenteeismDepartmentRate,
  AbsenteeismAverageDuration,
} from './interfaces/absenteism.interface';
import { CERTIFICATENAME } from 'src/medical-certificate/certificateName.enum';
import { EncryptionService } from 'src/common/encryption/encryption.service';

@Injectable()
export class StatisticsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService
  ) { }
  async getStats(startDate?: Date, endDate?: Date) {
    const totalPatient = await this.databaseService.employee.count();
    const totalConsultation = await this.databaseService.consultation.count();
    const now = new Date();
    const consultedEmployees = await this.databaseService.consultation.groupBy(
      {
        by: ['patientNumberId'],
        _count: {
          patientNumberId: true
        },
        where: {
          consultationDate: {
            gte: startDate,
            lte: endDate,
          },
        },
      },
    );

    let consultationRate;

    if (!consultedEmployees) {
      consultationRate = 0;
    } else {
      consultationRate = Math.round(
        (consultedEmployees?.length / totalPatient) * 100,
      );
    }

    const stats = {
      total_patient: totalPatient,
      consulted_employees: consultedEmployees.length,
      total_consultation: totalConsultation,
      consultation_rate: consultationRate,
    };
    return stats;
  }

  async getAnnualVisiteRate(year?: number) {
    const currentYear = year || new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31, 23, 59, 59, 999);
    const totalEmployees = await this.databaseService.employee.count();

    // Récupérer toutes les visites médicales de l'année
    const annualMedicalVisits =
      await this.databaseService.annualMedicalVisit.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          medicalFile: {
            select: {
              patientNumberId: true,
            },
          },
        },
      });

    const visitedEmployees = new Set(
      annualMedicalVisits.map((visit) => visit.medicalFile.patientNumberId),
    );

    const annualVisitRate =
      totalEmployees > 0
        ? Math.round((visitedEmployees.size / totalEmployees) * 100)
        : 0;

    return {
      year: currentYear,
      totalEmployees,
      visitedEmployees: visitedEmployees.size,
      annualVisitRate,
    };
  }

  /**
   * Obtenir les données de consultation par département pour les 6 derniers mois
   */
  async getConsultationsByDepartment(
    month?: number,
    year?: number,
  ): Promise<MonthlyConsultationData[]> {
    const months = this.getLast6Months(month, year);
    const results: MonthlyConsultationData[] = [];

    for (const { month: m, year: y } of months) {
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59);

      // Récupérer les informations des employés pour obtenir les départements
      const employeeConsultations =
        await this.databaseService.consultation.findMany({
          where: {
            consultationDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          include: {
            employee: {
              select: {
                department: true,
              },
            },
          },
        });

      // Grouper par département
      const departmentCounts = employeeConsultations.reduce(
        (acc, consultation) => {
          const dept = consultation.employee.department;
          if (!acc[dept]) {
            acc[dept] = 0;
          }
          acc[dept]++;
          return acc;
        },
        {} as Record<string, number>,
      );

      const departments = Object.entries(departmentCounts).map(
        ([department, consultations]) => ({
          department,
          consultations,
        }),
      );

      results.push({
        month: m,
        year: y,
        departments: departments.sort(
          (a, b) => b.consultations - a.consultations,
        ),
      });
    }

    return results;
  }

  /**
   * Obtenir les taux de consultation par département pour les 6 derniers mois
   */
  async getConsultationRatesByDepartment(
    month?: number,
    year?: number,
  ): Promise<MonthlyRateData[]> {
    const months = this.getLast6Months(month, year);
    const results: MonthlyRateData[] = [];

    for (const { month: m, year: y } of months) {
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59);

      // Obtenir tous les employés par département
      const employeesByDept = await this.databaseService.employee.groupBy({
        by: ['department'],
        _count: {
          patientNumberId: true,
        },
      });

      // Obtenir les employés qui ont consulté ce mois-ci par département
      const consultedEmployees =
        await this.databaseService.consultation.findMany({
          where: {
            consultationDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            patientNumberId: true,
            employee: {
              select: {
                department: true,
              },
            },
          },
          distinct: ['patientNumberId'], // Éviter les doublons d'employés
        });

      const consultedByDept = consultedEmployees.reduce(
        (acc, consultation) => {
          const dept = consultation.employee.department;
          if (!acc[dept]) {
            acc[dept] = new Set();
          }
          acc[dept].add(consultation.patientNumberId);
          return acc;
        },
        {} as Record<string, Set<number>>,
      );

      const departments = employeesByDept.map((deptData) => {
        const department = deptData.department;
        const totalEmployees = deptData._count.patientNumberId;
        const consultedEmployees = consultedByDept[department]?.size || 0;
        const rate =
          totalEmployees > 0 ? (consultedEmployees / totalEmployees) * 100 : 0;

        return {
          department,
          totalEmployees,
          consultedEmployees,
          rate: Math.round(rate * 100) / 100, // Arrondir à 2 décimales
        };
      });

      results.push({
        month: m,
        year: y,
        departments: departments.sort((a, b) => b.rate - a.rate),
      });
    }

    return results;
  }

  /**
   * Obtenir les niveaux de risque par département
   */
  async getDepartmentRiskLevels(
    month?: number,
    year?: number,
  ): Promise<DepartmentRiskLevel[]> {
    const months = this.getLast6Months(month, year);
    const results: DepartmentRiskLevel[] = [];

    for (const { month: m, year: y } of months) {
      // Récupérer les taux pour CE mois
      const ratesData = await this.getConsultationRatesByDepartment(m, y);
      const currentMonthData = ratesData.find(
        (data) => data.month === m && data.year === y,
      );

      if (!currentMonthData) {
        continue;
      }

      // Mapper chaque département avec son niveau de risque
      const departments = currentMonthData.departments.map((dept) => {
        const rate = dept.rate;
        let riskColor: 'green' | 'yellow' | 'red';
        let riskLevel: 'Faible' | 'Modéré' | 'Élevé';

        if (rate < 25) {
          riskColor = 'green';
          riskLevel = 'Faible';
        } else if (rate >= 25 && rate <= 50) {
          riskColor = 'yellow';
          riskLevel = 'Modéré';
        } else {
          riskColor = 'red';
          riskLevel = 'Élevé';
        }

        return {
          department: dept.department,
          consultationRate: rate,
          riskColor,
          riskLevel,
        };
      });

      results.push({
        month: m,
        year: y,
        departments,
      });
    }

    return results;
  }

  async getTotalAbsenteeismRate(
    month?: number,
    year?: number,
  ): Promise<AbsenteeismTotalRate[]> {
    const months = this.getLast6Months(month, year);
    const results: AbsenteeismTotalRate[] = [];
    const totalEmployees = await this.databaseService.employee.count();

    for (const { month: m, year: y } of months) {
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59, 999);

      // Récupérer tous les certificats médicaux du mois
      const medicalCertificates =
        await this.databaseService.medicalCertificate.findMany({
          where: {
            certificateName: CERTIFICATENAME.CERTIFICAT_MEDICAL,
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          include: {
            consultation: {
              select: {
                patientNumberId: true,
              },
            },
          },
        });

      // Compter les employés uniques ayant pris au moins un certificat médical
      const uniqueEmployees = new Set(
        medicalCertificates.map((cert) => cert.consultation.patientNumberId),
      );

      const employeesWithCertificate = uniqueEmployees.size;
      const rate =
        totalEmployees > 0
          ? (employeesWithCertificate / totalEmployees) * 100
          : 0;

      results.push({
        month: m,
        year: y,
        totalEmployees,
        employeesWithCertificate,
        absenteeismRate: Math.round(rate * 100) / 100,
      });
    }

    return results;
  }

  async getAbsenteeismRateByDepartment(
    month?: number,
    year?: number,
  ): Promise<AbsenteeismDepartmentRate[]> {
    const months = this.getLast6Months(month, year);
    const results: AbsenteeismDepartmentRate[] = [];

    for (const { month: m, year: y } of months) {
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59, 999);

      // Récupérer le nombre total d'employés par département
      const employeesByDept = await this.databaseService.employee.groupBy({
        by: ['department'],
        _count: {
          patientNumberId: true,
        },
      });

      // Récupérer tous les certificats médicaux du mois avec les infos des employés
      const medicalCertificates =
        await this.databaseService.medicalCertificate.findMany({
          where: {
            certificateName: CERTIFICATENAME.CERTIFICAT_MEDICAL,
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          include: {
            consultation: {
              include: {
                employee: {
                  select: {
                    patientNumberId: true,
                    department: true,
                  },
                },
              },
            },
          },
        });

      // Grouper les employés uniques par département
      const employeesByDeptWithCert = medicalCertificates.reduce(
        (acc, cert) => {
          const dept = cert.consultation.employee.department;
          const employeeId = cert.consultation.employee.patientNumberId;

          if (!acc[dept]) {
            acc[dept] = new Set();
          }
          acc[dept].add(employeeId);

          return acc;
        },
        {} as Record<string, Set<number>>,
      );

      // Calculer les taux par département
      const departments = employeesByDept.map((deptData) => {
        const department = deptData.department;
        const totalEmployees = deptData._count.patientNumberId;
        const employeesWithCertificate =
          employeesByDeptWithCert[department]?.size || 0;
        const rate =
          totalEmployees > 0
            ? (employeesWithCertificate / totalEmployees) * 100
            : 0;

        return {
          department,
          totalEmployees,
          employeesWithCertificate,
          absenteeismRate: Math.round(rate * 100) / 100,
        };
      });

      results.push({
        month: m,
        year: y,
        departments: departments.sort(
          (a, b) => b.absenteeismRate - a.absenteeismRate,
        ),
      });
    }

    return results;
  }

  async getAverageAbsenteeismDuration(
    month?: number,
    year?: number,
  ): Promise<AbsenteeismAverageDuration[]> {
    const months = this.getLast6Months(month, year);
    const results: AbsenteeismAverageDuration[] = [];

    for (const { month: m, year: y } of months) {
      const startDate = new Date(y, m - 1, 1);
      const endDate = new Date(y, m, 0, 23, 59, 59, 999);

      // 1️⃣ Récupérer la liste des départements
      const employeesByDept = await this.databaseService.employee.groupBy({
        by: ['department'],
        _count: { patientNumberId: true },
      });

      // 2️⃣ Récupérer tous les certificats médicaux avec durée
      const medicalCertificates =
        await this.databaseService.medicalCertificate.findMany({
          where: {
            certificateName: CERTIFICATENAME.CERTIFICAT_MEDICAL,
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
            duration: { not: null },
          },
          select: {
            duration: true,
            consultation: {
              select: {
                patientNumberId: true,
                employee: { select: { department: true } },
              },
            },
          },
        });

      // 3️⃣ Construire les stats uniquement pour les départements qui ont des certificats
      const deptStats = medicalCertificates.reduce(
        (acc, cert) => {
          const dept = cert.consultation.employee.department;
          const employeeId = cert.consultation.patientNumberId;
          const duration = cert.duration || 0;

          if (!acc[dept]) {
            acc[dept] = { totalDuration: 0, employees: new Set<number>() };
          }

          acc[dept].totalDuration += duration;
          acc[dept].employees.add(employeeId);

          return acc;
        },
        {} as Record<string, { totalDuration: number; employees: Set<number> }>,
      );

      const departments = employeesByDept.map((deptData) => {
        const department = deptData.department;
        const stats = deptStats[department] || {
          totalDuration: 0,
          employees: new Set<number>(),
        };

        const employeeCountWithCertificat = stats.employees.size;
        const totalEmployees = deptData._count.patientNumberId;
        const averageDuration =
          totalEmployees > 0
            ? stats.totalDuration / totalEmployees
            : 0;

        return {
          department,
          totalDuration: stats.totalDuration,
          employeeCountWithCertificat,
          averageDuration: Math.round(averageDuration * 100) / 100,
        };
      });

      // 5️⃣ Pousser le résultat du mois
      results.push({
        month: m,
        year: y,
        departments: departments.sort(
          (a, b) => b.averageDuration - a.averageDuration,
        ),
      });
    }

    return results;
  }

  /**
   * Obtenir les 6 derniers mois à partir d'une date donnée
   */
  private getLast6Months(
    month?: number,
    year?: number,
  ): Array<{ month: number; year: number }> {
    const currentDate = month && year ? new Date(year, month - 1) : new Date();
    const months: Array<{ month: number; year: number }> = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1,
      );
      months.push({
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      });
    }

    return months;
  }

  /**
   * Obtenir les taux de consultation par département pour toute l'année en cours
   */
  async getAnnualConsultationRatesByDepartment(
    year?: number,
  ): Promise<AnnualDepartmentConsultationRate[]> {
    const currentYear = year || new Date().getFullYear();
    const results: AnnualDepartmentConsultationRate[] = [];

    // Générer tous les mois de l'année (1 à 12)
    for (let month = 1; month <= 12; month++) {
      const startDate = new Date(currentYear, month - 1, 1);
      const endDate = new Date(currentYear, month, 0, 23, 59, 59, 999);
      const now = new Date();

      // Vérifier si le mois est dans le futur
      const isFutureMonth = startDate > now;

      // Obtenir tous les employés par département
      const employeesByDept = await this.databaseService.employee.groupBy({
        by: ['department'],
        _count: {
          patientNumberId: true,
        },
      });

      let departments: DepartmentStats[] = [];

      if (isFutureMonth) {
        // Pour les mois futurs, retourner un taux de 0 pour chaque département
        departments = employeesByDept.map((deptData) => ({
          department: deptData.department,
          totalEmployees: deptData._count.patientNumberId,
          consultedEmployees: 0,
          rate: 0,
        }));
      } else {
        // Pour les mois passés et le mois en cours, calculer les taux réels
        const consultedEmployees =
          await this.databaseService.consultation.findMany({
            where: {
              consultationDate: {
                gte: startDate,
                lte: endDate,
              },
            },
            select: {
              patientNumberId: true,
              employee: {
                select: {
                  department: true,
                },
              },
            },
            distinct: ['patientNumberId'],
          });

        const consultedByDept = consultedEmployees.reduce(
          (acc, consultation) => {
            const dept = consultation.employee.department;
            if (!acc[dept]) {
              acc[dept] = new Set();
            }
            acc[dept].add(consultation.patientNumberId);
            return acc;
          },
          {} as Record<string, Set<number>>,
        );

        departments = employeesByDept.map((deptData) => {
          const department = deptData.department;
          const totalEmployees = deptData._count.patientNumberId;
          const consultedEmployees = consultedByDept[department]?.size || 0;
          const rate =
            totalEmployees > 0
              ? (consultedEmployees / totalEmployees) * 100
              : 0;

          return {
            department,
            totalEmployees,
            consultedEmployees,
            rate: Math.round(rate * 100) / 100,
          };
        });
      }

      results.push({
        month,
        year: currentYear,
        monthLabel: this.getMonthLabel(month, currentYear),
        departments: departments.sort((a, b) => b.rate - a.rate),
      });
    }

    return results;
  }

  // this retrive the most prescibed medication during consultation
  async getMostPrescribedDrug(limit?: number, startDate?: Date, endDate?: Date) {
    const currentLimit = Math.min(limit || 3, 5);

    const topDrug = await this.databaseService.drug.groupBy({
      by: ["drugName"],
      _count: {
        drugName: true
      },
      where: {
        prescription: {
          prescriptionDate: {gt: startDate, lt: endDate}
        }
      },
      orderBy: {
        _count: {
          drugName: 'desc'
        }
      },
      take: currentLimit
    })

    const result = topDrug.map(d => ({
      name: d.drugName,
      count: d._count.drugName,
    }));

    return result;
  }

  async getMostDiseases(limit?: number, startDate?: Date, endDate?: Date) {
    const currentLimit = Math.min(limit || 3, 5);
  
    const topDiseases = await this.databaseService.diagnostic.groupBy({
      by: ['diseaseId'],
      _count: { diseaseId: true },
      where: {
        diagnosticDate: {
          ...(startDate ? { gte: startDate } : {}),
          ...(endDate ? { lte: endDate } : {}),
        },
      },
      orderBy: {
        _count: { diseaseId: 'desc' },
      },
      take: currentLimit,
    });
  
    const result = await Promise.all(
      topDiseases.map(async (group) => {
        const record = await this.databaseService.disease.findUnique({
          where: { diseaseId: group.diseaseId },
          select: { name: true, codeCim11: true, category: true },
        });
  
        return {
          disease: record?.name || 'N/D',
          code: record?.codeCim11 || '',
          category: record?.category || '',
          count: group._count.diseaseId,
        };
      })
    );
  
    return result;
  }
  
  

  /**
   * Obtenir la liste des mois disponibles pour le tri
   */
  async getAvailableMonths(): Promise<
    Array<{ month: number; year: number; label: string }>
  > {
    const months = this.getLast6Months();
    return months.map(({ month, year }) => ({
      month,
      year,
      label: this.getMonthLabel(month, year),
    }));
  }

  private getMonthLabel(month: number, year: number): string {
    const monthNames = [
      'Janvier',
      'Février',
      'Mars',
      'Avril',
      'Mai',
      'Juin',
      'Juillet',
      'Août',
      'Septembre',
      'Octobre',
      'Novembre',
      'Décembre',
    ];
    return `${monthNames[month - 1]} ${year}`;
  }
}
