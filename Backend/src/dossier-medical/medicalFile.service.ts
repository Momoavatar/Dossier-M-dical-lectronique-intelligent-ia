import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMedicalFileDto } from './dto/create-medical-file.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { UpdateMedicalRecord } from './dto/update-medical-file.dto';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import autoTable from 'jspdf-autotable';
import { capitalise } from 'src/utils/common';

@Injectable()
export class MedicalFileService {
  constructor(private databaseService: DatabaseService) {}
  private readonly logger = new Logger(MedicalFileService.name);

  async create(employeeDto: CreateMedicalFileDto) {
    try {
      const existingEmployee = await this.databaseService.employee.findUnique({
        where: { patientNumberId: employeeDto.patientNumberId },
      });

      if (!existingEmployee) {
        throw new NotFoundException(`No employee found`);
      }

      const existingMedicalFile =
        await this.databaseService.medicalFile.findUnique({
          where: { patientNumberId: employeeDto.patientNumberId },
        });

      if (existingMedicalFile) {
        throw new ConflictException(
          `A medical record is already create for this employee`,
        );
      }

      const medicalFile = await this.databaseService.medicalFile.create({
        data: {
          patientNumberId: employeeDto.patientNumberId,
          lastVisitDateAt: new Date(employeeDto.lastVisitDateAt),
          commentaires: employeeDto.commentaires ?? '',
        },
        select: {
          medicalFileId: true,
          patientNumberId: true,
          createdAt: true,
          updatedAt: true,
          lastVisitDateAt: true,
          commentaires: true,
          employee: {
            select: {
              employeefirstname: true,
              employeename: true,
              email: true,
              telNumber: true,
              sexe: true,
              poste: true,
              department: true,
            },
          },
        },
      });

      return {
        message: 'medical file created successfully',
        medicalFile,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `A medical record is already create for this employee`,
          );
        }
      }
      throw error;
    }
  }

  async findAll(searchField?: string) {
    try {
      const baseInclude = {
        employee: {
          select: {
            employeefirstname: true,
            employeename: true,
            sexe: true,
            poste: true,
            department: true,
            Consultation: {
              include: {
                ClinicalExamination: true,
                Orientation: true,
                Prescription: true,
                Document: true,
                Diagnostic: true,
              },
            },
          },
        },
      };

      if (searchField) {
        return await this.databaseService.medicalFile.findMany({
          where: {
            employee: {
              OR: [
                {
                  matricule: {
                    contains: searchField,
                    mode: 'insensitive'
                  }
                },
                {
                  insuranceNumber: {
                    contains: searchField,
                    mode: 'insensitive'
                  }
                },
                {
                  employeefirstname: {
                    contains: searchField,
                    mode: 'insensitive',
                  },
                },
                {
                  employeename: {
                    contains: searchField,
                    mode: 'insensitive',
                  },
                },
                {
                  telNumber: {
                    contains: searchField,
                    mode: 'insensitive',
                  },
                },
              ],
              AND: [
                {
                  status: true,
                },
              ],
            },
          },
          include: baseInclude,
          orderBy: {
            lastVisitDateAt: 'desc'
          }
        });
      }

      return await this.databaseService.medicalFile.findMany({
        include: baseInclude,
        where: {
          employee: {
            status: true,
          },
        },
      });
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findOne(id: number, user?: any) {
    const medicalFileId = id;
    const baseInclude = {
      employee: {
        select: {
          matricule: true,
          insuranceNumber: true,
          employeefirstname: true,
          employeename: true,
          sexe: true,
          bloodtype: true,
          birthday: true,
          birthplace: true,
          pregnancyStatus: true,
          Consultation: {
            include: {
              ClinicalExamination: true,
              Orientation: true,
              Prescription: true,
              Document: true,
              Diagnostic: true,
            },
          },
        },
      },
    };
    try {
      this.logger.log(
        `User ${user.userId} access to medical file ${medicalFileId}`,
      );
      return await this.databaseService.medicalFile.findFirst({
        where: { medicalFileId },
        include: baseInclude,
      });
    } catch (error) {
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async update(
    medicalFileId: number,
    updateData: UpdateMedicalRecord,
    user?: any,
  ) {
    try {
      const existingMedicalFile =
        await this.databaseService.medicalFile.findUnique({
          where: { medicalFileId },
        });

      if (!existingMedicalFile) {
        throw new NotFoundException('Medical file not found');
      }

      const updatedMedicalFile = await this.databaseService.medicalFile.update({
        where: { medicalFileId },
        data: {
          ...(updateData.commentaires !== undefined && {
            commentaires: updateData.commentaires,
          }),
          ...(updateData.lastVisitDateAt && {
            lastVisitDateAt: new Date(updateData.lastVisitDateAt),
          }),
        },
        select: {
          medicalFileId: true,
          patientNumberId: true,
          createdAt: true,
          updatedAt: true,
          lastVisitDateAt: true,
          commentaires: true,
          employee: {
            select: {
              employeefirstname: true,
              employeename: true,
              email: true,
              telNumber: true,
              sexe: true,
              poste: true,
              department: true,
              pregnancyStatus: true,
            },
          },
        },
      });

      this.logger.log(
        `User ${user.userId} update medical file ${medicalFileId}`,
      );
      return {
        message: 'Medical file updated successfully',
        medicalFile: updatedMedicalFile,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        throw new BadRequestException('Error updating medical file');
      }
      throw error;
    }
  }

  async delete(medicalFileId: number) {
    try {
      await this.databaseService.medicalFile.delete({
        where: { medicalFileId },
      });
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('an error occurs during deletion');
    }
  }

  async generateBilan(id: number, user: any) {
    try {
      const medicalFile = await this.databaseService.medicalFile.findUnique({
        where: { medicalFileId: id },
      });

      if (!medicalFile) {
        throw new NotFoundException('No medical file with this id found');
      }
      const patientId = medicalFile.patientNumberId;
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
      doc.text(
        `Renseignements cliniques: ...............................................................................`,
        20,
        y,
      );
      y += 7;

      // Results section
      y = 118;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');

      const head = [['', '']];
      const body = [
        [' NFS', ''],
        [' TP/TCA', ' '],
        [' GSRH', ' '],
        [' SODIUM', ' '],
        [' POTASSIUM', ''],
        [' UREE', ''],
        [' GLYCEMIE A JEUN', ''],
        [' CREATINE', ''],
        [' PROTIDES', ''],
        [" TEST D'EMMEL", ''],
        [' CALCIUM', ''],
        [' PHOSPHORE', ''],
        [' MAGNESIUM', ''],
        [' BILIRUBINE T/C', ''],
        [' CHOLESTROL TOTAL/HDL/LDL', ''],
        [' ASSAT/ALAT', ''],
        [' ECBU', ''],
        [' PSA', ''],
        [' WIDAL', ''],
        [' ASLO', ''],
        [' GOUTTE EPAISSE', ''],
        [' SEROLOGIES', ''],
        [' PCR', ''],
      ];

      autoTable(doc, {
        head: head,
        body: body,
        startY: y,
        theme: 'grid',
        styles: {
          fontSize: 11, // Réduit la taille de la police
          cellPadding: { top: 1, bottom: 1 }, // Réduit l'espacement vertical
        },
        columnStyles: {
          1: { cellWidth: 50 },
        },
        headStyles: { fillColor: [255, 255, 255] }, // Couleur en-tête
      });

      // A4 PDF dimensions: 210mm x 297mm
      const pageWidth = 210;
      const pageHeight = 297;

      // Height of the Blue banner (adjustable)
      const footerHeight = 12;

      // Red background color at the bottom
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
      console.error(error);
      throw error;
    }
  }
}
