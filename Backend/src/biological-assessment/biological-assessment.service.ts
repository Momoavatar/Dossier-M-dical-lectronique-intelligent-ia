import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateBiologicalAssessmentDto } from './dto/create-biological-assessment.dto';
import { UpdateBiologicalAssessmentDto } from './dto/update-biological-assessment.dto';
import { DatabaseService } from 'src/database/database.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import autoTable from 'jspdf-autotable';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { capitalise } from 'src/utils/common';

@Injectable()
export class BiologicalAssessmentService {
  constructor(
    private databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService,
  ) {}
  private readonly logger = new Logger(BiologicalAssessmentService.name);

  async create(
    createBiologicalAssessmentDto: CreateBiologicalAssessmentDto,
    user: any,
  ) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId: createBiologicalAssessmentDto.consultationId },
      });

      if (!consultation) {
        throw new NotFoundException('No consultation found');
      }

      const newBiologicalAssessment =
        await this.databaseService.biologicalAssessment.create({
          data: createBiologicalAssessmentDto,
        });

      this.logger.log(
        `User ${user.userId} create biological assessment ${newBiologicalAssessment.assessmentId} for patient ${consultation.patientNumberId}`,
      );
      return { newBiologicalAssessment };
    } catch (error) {
      throw error;
    }
  }

  async findAllByconsultation(consultationId: number, user: any) {
    const consultation = await this.databaseService.consultation.findUnique({
      where: { consultationId },
    });

    if (!consultation) {
      throw new NotFoundException('No medical file found');
    }
    const biologicalAssessments =
      await this.databaseService.biologicalAssessment.findMany({
        where: { consultation },
      });

    this.logger.log(
      `User ${user.userId} fetched all the assessment of patient ${consultation.patientNumberId}`,
    );
    return biologicalAssessments;
  }

  async findOne(id: number, user: any) {
    const biologcalAssessment =
      await this.databaseService.biologicalAssessment.findUnique({
        where: { assessmentId: id },
      });
    this.logger.log(`User ${user.userId} got info about the assessment ${id}`);
    return biologcalAssessment;
  }

  async update(
    id: number,
    updateBiologicalAssessmentDto: UpdateBiologicalAssessmentDto,
    user: any,
  ) {
    try {
      const biologcalAssessment =
        await this.databaseService.biologicalAssessment.findUnique({
          where: { assessmentId: id },
        });
      if (!biologcalAssessment) {
        throw new NotFoundException('No biological assessment found');
      }
      const updatedBiologicalAssessment =
        await this.databaseService.biologicalAssessment.update({
          where: { assessmentId: id },
          data: updateBiologicalAssessmentDto,
        });
      this.logger.log(`User ${user.userId} updated the assessment ${id}`);
      return { updatedBiologicalAssessment };
    } catch (error) {
      throw error;
    }
  }

  async remove(id: number, user: any) {
    const biologcalAssessment =
      await this.databaseService.biologicalAssessment.findUnique({
        where: { assessmentId: id },
      });
    if (!biologcalAssessment) {
      throw new NotFoundException('No biological assessment found');
    }
    await this.databaseService.biologicalAssessment.delete({
      where: { assessmentId: id },
    });
    this.logger.log(`User ${user.userId} removed the assessment ${id}`);
    return {
      message: 'Assessment delete successfully',
      statusCode: 200,
    };
  }

  async generateBilan(assessmentId: number, user: any) {
    try {
      // getting the biological assessment info

      const biologcalAssessment =
        await this.databaseService.biologicalAssessment.findUnique({
          where: { assessmentId },
        });

      if (!biologcalAssessment) {
        throw new NotFoundException('No assessment found with this id');
      }
      const consultationId = biologcalAssessment?.consultationId;

      // getting patient information
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId },
      });

      if (!consultation) {
        throw new NotFoundException('No medical file with this id found');
      }
      const patientId = consultation.patientNumberId;

      const employee = await this.databaseService.employee.findUnique({
        where: { patientNumberId: patientId },
      });

      if (!employee) {
        throw new NotFoundException('No employee found');
      }
      const { employeefirstname, employeename, birthday } = employee;
      const createdBy = user.sub.split('@')[0];

      const doc = new jsPDF();

      // Logos and header
      const logostartPath = path.join(
        process.cwd(),
        'src',
        'asset',
        'Star of life.png',
      );
      const startLogo = fs.readFileSync(logostartPath);

      // Top-left logo with medical symbol
      doc.addImage(startLogo, 'PNG', 9, 8, 30, 30);

      // "SERVICE MEDICAL D'ENTREPRISE Yas" text in blue
      doc.setTextColor(0, 0, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('SERVICE', 36, 18);
      doc.text('MEDICAL', 36, 25);
      doc.text("D'ENTREPRISE", 36, 32);

      doc.setTextColor(255, 200, 0); // Yellow for "Yas"
      doc.setFontSize(16);
      doc.setFont('helvetica', 'italic');
      doc.text('yas', 75, 32);

      const phoneIconPath = path.join(
        process.cwd(),
        'src',
        'asset',
        'call.png',
      );
      const emailIconPath = path.join(
        process.cwd(),
        'src',
        'asset',
        'mail.png',
      );

      const phoneIcon = fs.readFileSync(phoneIconPath);
      const emailIcon = fs.readFileSync(emailIconPath);

      // Contact information
      doc.setTextColor(0, 0, 0); // Black
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      // Add phone icon
      doc.addImage(phoneIcon, 'SVG', 14, 41, 4, 4);
      doc.text('(221) 76 675 00 01', 20, 44);

      // Add email icon
      doc.addImage(emailIcon, 'SVG', 14, 47, 4, 4);
      doc.text('doctors@free.sn', 20, 50);

      // Date on the top right
      const prescriptionDate = new Date().toLocaleDateString('fr-FR');

      doc.text(`Dakar le ${prescriptionDate}`, 163, 43);

      // Centered and bold title "BILAN BIOLOGIQUE"
      let y = 75;
      doc.setTextColor(0, 0, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('BILAN BIOLOGIQUE', 105, y, { align: 'center' });

      y += 15;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');

      doc.text(`Nom: ${employeename}`, 20, y);
      doc.text(`Prenom (s): ${employeefirstname}`, 100, y);
      y += 7;
      doc.text(
        `Date de naissance: ${birthday.toLocaleDateString('fr-FR')}`,
        20,
        y,
      );
      y += 7;
      doc.text(
        `Service/Prescripteur: Dr ${capitalise(createdBy.split('.')[0])} ${createdBy.split('.')[1].toUpperCase()}`,
        20,
        y,
      );
      y += 7;
      const decryptedIntelligence = consultation.clinicalIntelligence
        ? this.encryptionService.decrypt(consultation.clinicalIntelligence)
        : 'N/D';
      doc.text(`Renseignement clinique: ${decryptedIntelligence}`, 20, y);
      y += 7;

      // Results section
      y = 120;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');

      const head = [['', '']];

      const body = (biologcalAssessment?.test ?? []).map((testName, index) => [
        `${testName}`,
        ``,
      ]);

      autoTable(doc, {
        head: head,
        body: body,
        startY: y,
        theme: 'grid',
        styles: {
          fontSize: 11, // Réduit la taille de la police
          cellPadding: { top: 2, bottom: 2 }, // Réduit l'espacement vertical
        },
        columnStyles: {
          0: { cellWidth: 80 },
          1: { cellWidth: 110 },
        },
        headStyles: { fillColor: [255, 255, 255] }, // Couleur en-tête
      });

      // A4 PDF dimensions: 210mm x 297mm
      const pageWidth = 210;
      const pageHeight = 297;

      // Height of the Blue banner (adjustable)
      const footerHeight = 12;

      // blue background color at the bottom
      doc.setFillColor(0, 0, 255); // Blue
      doc.rect(0, pageHeight - footerHeight, pageWidth, footerHeight, 'F'); // 'F' for fill

      // Centered white text
      doc.setTextColor(255, 255, 255); // White
      doc.setFontSize(15);
      doc.setFont('helvetica', 'italic');
      doc.text(
        'Veuillez rapporter cette ordonnance à la prochaine consultation',
        pageWidth / 2,
        pageHeight - 4, // Vertical position in the banner
        { align: 'center' },
      );

      this.logger.log(
        `User ${user.userId} generate a biological assessment for patient ${employee.patientNumberId}`,
      );
      return Buffer.from(doc.output('arraybuffer'));
    } catch (error) {
      throw error;
    }
  }
}
