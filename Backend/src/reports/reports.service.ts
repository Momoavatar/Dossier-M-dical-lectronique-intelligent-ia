import { Injectable } from '@nestjs/common';
import { StatisticsService } from 'src/statistics/statistics.service';
import jsPDF from 'jspdf';
import {autoTable} from 'jspdf-autotable';
import { capitalise } from 'src/utils/common';

@Injectable()
export class ReportsService {
  constructor (
    private readonly statisticService: StatisticsService
  ){}
  async generatePdfReport(user: any ,month?: number, year?: number) {
    const doc = new jsPDF('p', 'mm', 'a4');
    let y = 40;
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;

    // Helper: add text with auto page break
    function addTextLine(text: string, lineHeight = 10, fontSize = 12, fontStyle: 'normal' | 'bold' = 'normal') {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        y = 40;
      }
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', fontStyle);
      doc.text(text, margin, y);
      y += lineHeight;
    }

    // Compute period
    let startDate: Date | undefined;
    let endDate: Date | undefined;
    if (month && year) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0, 23, 59, 59);
    } else if (year) {
      startDate = new Date(year, 0, 1);
      endDate = new Date(year, 11, 31, 23, 59, 59);
    }
    const periodText = (month && year) ? `${month}/${year}` : "N/A";
    const generationDate = new Date().toLocaleString();
    let generatedBy = 'Unknown User';
    if (user && user.sub) {
      const emailPrefix = user.sub.split('@')[0];
      const nameParts = emailPrefix.split('.');

      // Capitalize each part and join them with a space
      generatedBy = nameParts.map(part => capitalise(part)).join(' ');

      // Fallback if the processed name is empty (e.g., user.sub was "@domain.com")
      if (generatedBy.trim() === '') {
        generatedBy = 'Unknown User';
      }
    }

    // Fetch data
    const topDiseases = await this.statisticService.getMostDiseases(5, startDate, endDate);
    const topDrugs = await this.statisticService.getMostPrescribedDrug(5, startDate, endDate);
    const generalStats = await this.statisticService.getStats(startDate, endDate);
    const annualVisit = await this.statisticService.getAnnualVisiteRate(year);
    const departmentStats = await this.statisticService.getConsultationsByDepartment(month, year);

    // Header
    doc.setFontSize(16);
    doc.text('YAS Sénégal - Service Médical', 105, y, {
      align: 'center'
    });
    y += 7;

    doc.setFontSize(12);
    doc.text('Rapport de Santé des Employés', 105, y, {
      align: 'center'
    });
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.text(`Période : ${periodText}`, margin, y);
    y += 6;

    doc.text(`Généré le : ${generationDate}`, margin, y);
    y += 6;

    doc.text(`Généré par : ${generatedBy}`, margin, y);
    y += 10;

    // KPIs
    addTextLine(`Total Consultations: ${generalStats.total_consultation}`, 8, 12);
    addTextLine(`Employés consultés: ${generalStats.consulted_employees}`, 8, 12);
    addTextLine(`Taux de couverture: ${generalStats.consultation_rate} %`, 8, 12);
    addTextLine(`Taux de visite medical annuelle: ${annualVisit.annualVisitRate} %`, 10, 12);

    // Top Diseases Table
    addTextLine('Maladies les plus fréquentes', 10, 14, 'bold');

    autoTable(doc, {
      startY: y,
      head: [['Maladie', 'Nombre de consultations']],
      body: topDiseases.map(d => [d.disease, d.count]),
      margin: { left: margin, right: margin },
      headStyles: { fillColor: [41, 128, 185], halign: 'center' },
      bodyStyles: { fillColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 11 },
      didDrawPage: () => this.addFooter(doc),
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    // Top Drugs Table
    addTextLine('Médicaments les plus prescrits', 10, 14, 'bold');

    autoTable(doc,{
      startY: y,
      head: [['Médicament', 'Nombre de prescriptions']],
      body: topDrugs.map(d => [d.name, d.count]),
      margin: { left: margin, right: margin },
      headStyles: { fillColor: [41, 128, 185], halign: 'center' },
      bodyStyles: { fillColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 11 },
      didDrawPage: () => this.addFooter(doc),
    });
    y = (doc as any).lastAutoTable.finalY + 10;

    let departmentStatsForPeriod = departmentStats;

  // If a specific month/year is provided, filter to that single month
  if (month !== undefined && year !== undefined) {
    departmentStatsForPeriod = departmentStats.filter(
      (data) => data.month === Number(month) && data.year === Number(year)
    );
  }

  // Loop over the filtered stats (will be only one if period is specified)
  for (const monthData of departmentStatsForPeriod) {
    addTextLine(
      monthData.month && monthData.year
        ? `Consultations par département - ${monthData.month}/${monthData.year}`
        : 'Consultations par département',
      10,
      14,
      'bold'
    );

    const tableData = monthData.departments.map(d => [d.department, d.consultations]);
    autoTable(doc, {
      startY: y,
      head: [['Département', 'Consultations']],
      body: tableData,
      margin: { left: margin, right: margin },
      headStyles: { fillColor: [41, 128, 185], halign: 'center' },
      bodyStyles: { fillColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 11 },
      didDrawPage: () => this.addFooter(doc),
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  }

    return Buffer.from(doc.output('arraybuffer'));
  }

  // Footer helper
  private addFooter(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    const pageNumber = doc.getCurrentPageInfo().pageNumber;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${pageNumber} / ${pageCount}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
  }
  
}
