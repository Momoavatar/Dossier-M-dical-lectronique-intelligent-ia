import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateMedicalVisitDto } from './dto/create-medical-visit.dto';
import { UpdateMedicalVisitDto } from './dto/update-medical-visit.dto';
import { DatabaseService } from 'src/database/database.service';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MedicalVisitService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService,
  ) {}
  private readonly logger = new Logger(MedicalVisitService.name);

  async create(createMedicalVisitDto: CreateMedicalVisitDto, user: any) {
    try {
      const medicalFileId = createMedicalVisitDto.medicalFileId;
      const medicalFile = await this.databaseService.medicalFile.findFirst({
        where: { medicalFileId },
      });
      if (!medicalFile) {
        throw new NotFoundException('Any file found');
      }
      if (
        !createMedicalVisitDto.year ||
        !createMedicalVisitDto.weight ||
        !createMedicalVisitDto.hemoglobinLevel ||
        !createMedicalVisitDto.bloodSugar ||
        !createMedicalVisitDto.creatinineLevel ||
        !createMedicalVisitDto.hemoglyquée
      ) {
        throw new BadRequestException('Please provide all the field');
      }
      createMedicalVisitDto = this.encryptMedicalVisitField(
        createMedicalVisitDto,
      );

      const createdBy = user.sub.split('@')[0];

      const medicalVisit = await this.databaseService.annualMedicalVisit.create(
        {
          data: { ...createMedicalVisitDto, createdBy: createdBy },
        },
      );

      this.logger.log(
        `User ${user.userId} create medical visit ${medicalVisit.visitId}`,
      );
      return { medicalVisit };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      console.error(error);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findAllByConsultation(id: number, user: any) {
    const medicalFile = await this.databaseService.medicalFile.findUnique({
      where: { medicalFileId: id },
    });
    if (!medicalFile) {
      throw new NotFoundException('Any medical file found');
    }
    const medicalVisits =
      await this.databaseService.annualMedicalVisit.findMany({
        where: { medicalFileId: id },
        orderBy: {createdAt: 'desc'}
      });
    const decrypted = medicalVisits.map((medicalVisit) => {
      medicalVisit = this.decryptMedicalVisitField(medicalVisit);
      return medicalVisit;
    });
    this.logger.log(
      `User ${user.userId} fetch all medical visit of patient ${medicalFile.patientNumberId}`,
    );
    return decrypted;
  }

  async findOne(id: number, user: any) {
    let medicalVisit = await this.databaseService.annualMedicalVisit.findUnique(
      { where: { visitId: id } },
    );
    if (!medicalVisit) {
      throw new NotFoundException('No medicalVisit with this id found');
    }
    /**
     * Before sending the data to the client the below instruction
     * decrypt it
     */
    medicalVisit = this.decryptMedicalVisitField(medicalVisit);
    this.logger.log(
      `User ${user.userId} get info about medical visit ${medicalVisit?.visitId}`,
    );
    return medicalVisit;
  }

  async update(
    id: number,
    updateMedicalVisitDto: UpdateMedicalVisitDto,
    user: any,
  ) {
    try {
      const medicalVisitId = id;
      if (!medicalVisitId) {
        throw new BadRequestException('medicalVisitId not provided');
      }
      const medicalVisit =
        await this.databaseService.annualMedicalVisit.findUnique({
          where: { visitId: medicalVisitId },
        });

      if (!medicalVisit) {
        throw new NotFoundException('No medicalVisit found with this id');
      }

      updateMedicalVisitDto = this.encryptMedicalVisitField(
        updateMedicalVisitDto,
      );

      await this.databaseService.annualMedicalVisit.update({
        where: { visitId: medicalVisitId },
        data: updateMedicalVisitDto,
      });
      this.logger.log(
        `User ${user.userId} update medical visit ${medicalVisit.visitId}`,
      );
      return {
        message: 'The medicalVisit updated successfully',
        status_code: 200,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async remove(id: number, user: any) {
    try {
      const medicalVisit =
        await this.databaseService.annualMedicalVisit.findUnique({
          where: { visitId: id },
        });

      if (!medicalVisit) {
        throw new NotFoundException('No medicalVisit found');
      }

      await this.databaseService.annualMedicalVisit.delete({
        where: { visitId: id },
      });
      this.logger.log(
        `User ${user.userId} delete medical visit ${medicalVisit.visitId}`,
      );

      return {
        message: 'Medical visit deleted successfully',
        status_code: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  decryptMedicalVisitField(medicalVisit: any) {
    if (medicalVisit.weight)
      medicalVisit.weight = this.encryptionService.decrypt(medicalVisit.weight);
    if (medicalVisit.hemoglobinLevel)
      medicalVisit.hemoglobinLevel = this.encryptionService.decrypt(
        medicalVisit.hemoglobinLevel,
      );
    if (medicalVisit.bloodSugar)
      medicalVisit.bloodSugar = this.encryptionService.decrypt(
        medicalVisit.bloodSugar,
      );
    if (medicalVisit.creatinineLevel)
      medicalVisit.creatinineLevel = this.encryptionService.decrypt(
        medicalVisit.creatinineLevel,
      );
    if (medicalVisit.hemoglyquée)
      medicalVisit.hemoglyquée = this.encryptionService.decrypt(
        medicalVisit.hemoglyquée,
      );
    return medicalVisit;
  }

  encryptMedicalVisitField(medicalVisit: any) {
    if (medicalVisit.weight)
      medicalVisit.weight = this.encryptionService.encrypt(medicalVisit.weight);
    if (medicalVisit.hemoglobinLevel)
      medicalVisit.hemoglobinLevel = this.encryptionService.encrypt(
        medicalVisit.hemoglobinLevel,
      );
    if (medicalVisit.bloodSugar)
      medicalVisit.bloodSugar = this.encryptionService.encrypt(
        medicalVisit.bloodSugar,
      );
    if (medicalVisit.creatinineLevel)
      medicalVisit.creatinineLevel = this.encryptionService.encrypt(
        medicalVisit.creatinineLevel,
      );
    if (medicalVisit.hemoglyquée)
      medicalVisit.hemoglyquée = this.encryptionService.encrypt(
        medicalVisit.hemoglyquée,
      );

    return medicalVisit;
  }

  async generateMedicalVisitPdf(id: number, user: any): Promise<Buffer> {
    let medicalVisit = await this.databaseService.annualMedicalVisit.findUnique(
      {
        where: { visitId: id },
        include: {
          medicalFile: {
            include: {
              employee: true,
            },
          },
        },
      },
    );
    if (!medicalVisit) {
      throw new NotFoundException('Medical visit not found');
    }

    medicalVisit = this.decryptMedicalVisitField(medicalVisit);

    const doc = new jsPDF();

    // Logos and header
    const logostartPath = path.join(
      process.cwd(),
      'src',
      'asset',
      'Star of life.png',
    );
    const startLogo = fs.readFileSync(logostartPath);

    doc.addImage(startLogo, 'PNG', 9, 8, 30, 30);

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

    const phoneIconPath = path.join(process.cwd(), 'src', 'asset', 'call.png');
    const emailIconPath = path.join(process.cwd(), 'src', 'asset', 'mail.png');

    const phoneIcon = fs.readFileSync(phoneIconPath);
    const emailIcon = fs.readFileSync(emailIconPath);

    doc.setTextColor(0, 0, 0); // Black
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.addImage(phoneIcon, 'SVG', 14, 41, 4, 4);
    doc.text('(221) 76 675 00 01', 20, 44);

    doc.addImage(emailIcon, 'SVG', 14, 47, 4, 4);
    doc.text('doctors@free.sn', 20, 50);

    const prescriptionDate = medicalVisit?.createdAt
      ? new Date(medicalVisit.createdAt).toLocaleDateString('fr-FR')
      : new Date().toLocaleDateString('fr-FR');

    doc.text(`Dakar le ${prescriptionDate}`, 163, 43);

    const employee = medicalVisit?.medicalFile.employee;

    let y = 70;
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('VISITE MEDICALE ANNUELLE', 105, y, { align: 'center' });
    y += 5;

    doc.setTextColor(255, 255, 255);
    doc.setFillColor(0, 0, 255);
    doc.rect(14, y, 70, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    y += 7;
    doc.text("FICHE D'EXAMEN CLINIQUE", 20, y);
    y -= 7;
    doc.setTextColor(255, 255, 255);
    doc.setFillColor(0, 0, 255);
    doc.rect(115, y, 70, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    y += 7;
    doc.text(`ANNÉE : ${medicalVisit?.year}`, 150, y, { align: 'center' });

    y += 15;
    doc.setFillColor(255, 255, 255);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`NOM : ${employee?.employeename}`, 20, y);
    doc.text(`PRENOM : ${employee?.employeefirstname}`, 90, y);
    y += 10;
    doc.text(`DEPARTEMENT : ${employee?.department}`, 20, y);
    y += 7;
    doc.text(`FONCTION : ${employee?.poste}`, 100, y);
    y += 10;
    doc.text(`ADRESSE : ${employee?.home}`, 20, y);
    y += 10;
    doc.text(
      `DATE ET LIEU DE NAISSANCE : ${employee?.birthday && new Date(employee.birthday).toLocaleDateString('fr')}`,
      20,
      y,
    );
    y += 10;
    doc.text(`SEXE : ${employee?.sexe}`, 20, y);
    y += 15;

    let constantX = 20;
    doc.text(`POIDS : ${medicalVisit?.weight} kg`, constantX, y);
    constantX += 45;
    doc.text(
      `HEMOGLOBINE : ${medicalVisit?.hemoglobinLevel} mg/dl`,
      constantX,
      y,
    );
    constantX += 60;
    doc.text(
      `HbA1c : ${medicalVisit?.hemoglyquée} %`,
      constantX,
      y,
    );

    y += 10;
    constantX = 20;
    doc.text(`GLYCEMIE : ${medicalVisit?.bloodSugar} mg/dl`, constantX, y);
    constantX += 55;
    doc.text(
      `CREATININE : ${medicalVisit?.creatinineLevel} mg/dl`,
      constantX,
      y,
    );

    y += 15;

    doc.setFont('helvetica', 'bold');
    doc.text('ATCD', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    doc.text('- MEDICAUX', 25, y);
    y += 5;
    doc.text('- CHIRURGICAUX', 25, y);
    y += 5;
    doc.text('- GYNECO-OBST', 25, y);
    y += 5;
    doc.text('- HABITUS', 25, y);
    // end ATCD SECTION
    y += 10;

    doc.setFont('helvetica', 'bold');
    doc.text('EXAMEN :', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    doc.text('- RADIO', 25, y);
    y += 5;
    doc.text('- CLINIQUE', 25, y);

    // end EXAMEN SECTION
    y += 10;

    doc.setFont('helvetica', 'bold');
    doc.text('AUTRES :', 20, y);

    const pageWidth = 210;
    const pageHeight = 297;

    const footerHeight = 12;

    doc.setFillColor(0, 0, 255); // Blue
    doc.rect(0, pageHeight - footerHeight, pageWidth, footerHeight, 'F');

    return Buffer.from(doc.output('arraybuffer'));
  }
}
