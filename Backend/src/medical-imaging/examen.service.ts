import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateExamanDto } from './dto/create-examan.dto';
import { UpdateExamanDto } from './dto/update-examan.dto';
import { DatabaseService } from 'src/database/database.service';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ExamenService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService,
  ) {}

  private readonly logger = new Logger(ExamenService.name);
  /**
   * Creates a new paraclinical examination record.
   * @param createExamanDto - The data for creating the examination.
   * @param user - The user performing the action.
   * @returns The created examination.
   * @throws HttpException if no consultation is found or if no exam is provided.
   */
  async create(createExamanDto: CreateExamanDto, user: any) {
    try {
      const consultationId = createExamanDto.consultationId;
      // Check if the consultation exists
      const consultation = await this.databaseService.consultation.findFirst({
        where: { consultationId },
      });
      if (!consultation) {
        throw new NotFoundException('Any consultation found');
      }
      // Normalize exam type before encryption
      createExamanDto.type = createExamanDto.type.toUpperCase();

      // Encrypt sensitive fields
      createExamanDto = this.encryptExamField(createExamanDto);

      const createdBy = user.sub.split('@')[0];

      // Create the paraclinical examination
      const examination = await this.databaseService.medicalImaging.create({
        data: { ...createExamanDto, createdBy: createdBy },
      });
      this.logger.log(
        `User ${user.userId} create a new medical imaging ${examination.medicalImagingId} for patient ${consultation.patientNumberId}`,
      );
      return { examination };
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

  /**
   * Finds all examinations for a given consultation.
   * @param id - The ID of the consultation.
   * @returns A list of examinations for the consultation.
   * @throws NotFoundException if no consultation is found.
   */
  async findAllByConsultation(id: number, user?: any) {
    const consultation = await this.databaseService.consultation.findUnique({
      where: { consultationId: id },
    });
    if (!consultation) {
      throw new NotFoundException('Any consultation found');
    }
    const examinations = await this.databaseService.medicalImaging.findMany({
      where: { consultationId: id },
      orderBy: {createdAt: 'desc'}
    });
    this.logger.log(
      `User ${user.userId} fetch all medical imaging of patient ${consultation.patientNumberId}`,
    );
    // Decrypt sensitive fields before returning
    const decrypted = examinations.map((examination) => {
      examination = this.decryptExamField(examination);
      return examination;
    });
    return decrypted;
  }

  /**
   * Finds a single examination by its ID.
   * @param id - The ID of the examination.
   * @returns The found examination.
   * @throws NotFoundException if no examination is found with the given ID.
   */
  async findOne(id: number, user?: any) {
    let exam = await this.databaseService.medicalImaging.findUnique({
      where: { medicalImagingId: id },
    });
    if (!exam) {
      throw new NotFoundException('No exam with this id found');
    }
    /**
     * Before sending the data to the client the below instruction
     * decrypt it
     */
    exam = this.decryptExamField(exam);
    this.logger.log(
      `User ${user.userId} get info about medical imaging ${exam?.medicalImagingId}`,
    );
    return exam;
  }

  /**
   * Updates an existing examination.
   * @param id - The ID of the examination to update.
   * @param updateExamanDto - The data for updating the examination.
   * @returns A success message and status code.
   * @throws HttpException if the examination is not found or if no exam is provided.
   */
  async update(id: number, updateExamanDto: UpdateExamanDto, user?: any) {
    try {
      const medicalImagingId = id;
      if (!medicalImagingId) {
        throw new BadRequestException('medicalImagingId not provided');
      }
      const exam = await this.databaseService.medicalImaging.findUnique({
        where: { medicalImagingId },
      });

      if (!exam) {
        throw new NotFoundException('No Exam found with this id');
      }
      if (updateExamanDto.type)
        updateExamanDto.type = updateExamanDto.type.toUpperCase();

      // Encrypt sensitive fields
      updateExamanDto = this.encryptExamField(updateExamanDto);

      const updatedExam = await this.databaseService.medicalImaging.update({
        where: { medicalImagingId },
        data: updateExamanDto,
      });

      this.logger.log(
        `User ${user.userId} update medical imaging ${exam?.medicalImagingId}`,
      );
      return updatedExam;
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

  /**
   * Removes an examination by its ID.
   * @param id - The ID of the examination to remove.
   * @returns A success message and status code.
   * @throws HttpException if the examination is not found.
   */
  async remove(id: number, user?: any) {
    try {
      const exam = await this.databaseService.medicalImaging.findUnique({
        where: { medicalImagingId: id },
      });

      if (!exam) {
        throw new NotFoundException('No paramedicalExam found');
      }

      await this.databaseService.medicalImaging.delete({
        where: { medicalImagingId: id },
      });
      this.logger.log(
        `User ${user.userId} delete medical imaging ${exam?.medicalImagingId}`,
      );
      return {
        message: 'Paramedical exam deleted successfully',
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

  /**
   * Generates a PDF for a medical imaging examination.
   * @param id - The ID of the examination.
   * @returns A buffer containing the generated PDF.
   * @throws HttpException if the examination is not found.
   */
  async generateImagerieMedicalPdf(id: number, user?: any): Promise<Buffer> {
    let exam = await this.databaseService.medicalImaging.findUnique({
      where: { medicalImagingId: id },
      include: {
        consultation: {
          include: {
            employee: true,
          },
        },
      },
    });
    const patientNumberId = exam?.consultation.employee.patientNumberId;
    const medicalFile = await this.databaseService.medicalFile.findUnique({
      where: { patientNumberId },
      include: {
        MedicalHistory: true,
      },
    });
    const medicalHistory = medicalFile?.MedicalHistory;

    // Decrypt sensitive fields
    exam = this.decryptExamField(exam);
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }
    const capitalize = (str: string) =>
      str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';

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

    const phoneIconPath = path.join(process.cwd(), 'src', 'asset', 'call.png');
    const emailIconPath = path.join(process.cwd(), 'src', 'asset', 'mail.png');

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
    const prescriptionDate = exam.createdAt
      ? new Date(exam.createdAt).toLocaleDateString('fr-FR')
      : new Date().toLocaleDateString('fr-FR');

    doc.text(`Dakar le ${prescriptionDate}`, 163, 43);

    // Patient's name
    const employee = exam.consultation.employee;
    const patientName =
      `${employee?.employeefirstname || ''} ${employee?.employeename || ''}`.trim();

    doc.setFontSize(12);
    doc.text('Nom du patient :', 14, 65);
    doc.text(patientName, 52, 65);

    // Centered and bold title "IMAGERIE MEDICALE"
    let y = 90;
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('IMAGERIE MEDICALE', 105, y, { align: 'center' });

    y += 15;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');

    doc.text(
      `Date de naissance: ${employee.birthday.toLocaleDateString('fr-FR')}`,
      20,
      y,
    );
    y += 7;
    doc.text(
      `Service/Prescripteur: Dr ${capitalize(exam.createdBy.split('.')[0])} ${exam.createdBy ? capitalize(exam.createdBy.split('.')[1]) : ' '}`,
      20,
      y,
    );
    y += 7;
    const decryptedIntelligence = exam.consultation.clinicalIntelligence
      ? this.encryptionService.decrypt(exam.consultation.clinicalIntelligence)
      : 'N/D';
    doc.text(`Renseignement cliniques: ${decryptedIntelligence}`, 20, y);
    y += 7;
    doc.text(`Antecedent medicaux: `, 20, y);
    if (medicalHistory && medicalHistory.length > 0) {
      let x = 70;
      medicalHistory.forEach((history) => {
        doc.text(` ${history.name}, `, x, y);
        x += 4;
      });
    } else {
      doc.text('N/A', 70, y);
    }

    // Requested exams section
    y = 150;
    doc.setTextColor(0, 0, 255); // Blue
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');

    doc.text('EXAMENS DEMANDES', 20, y);
    doc.setDrawColor(0, 0, 255);
    doc.line(78, y, 197, y);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    y += 15;
    doc.text(`${exam.type} : ${exam.label}`, 20, y);

    // A4 PDF dimensions: 210mm x 297mm
    const pageWidth = 210;
    const pageHeight = 297;

    // Height of the red banner (adjustable)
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
      `User ${user.userId} generate a medical imgaging pdf for patient ${exam.consultation.patientNumberId}`,
    );
    return Buffer.from(doc.output('arraybuffer'));
  }

  /**
   * Decrypts sensitive fields of an examination.
   * @param exam - The examination object.
   * @returns The examination object with decrypted fields.
   */
  decryptExamField(exam: any) {
    if (exam.label) exam.label = this.encryptionService.decrypt(exam.label);

    return exam;
  }

  /**
   * Encrypts sensitive fields of an examination.
   * @param exam - The examination object.
   * @returns The examination object with encrypted fields.
   */
  encryptExamField(exam: any) {
    if (exam.label) exam.label = this.encryptionService.encrypt(exam.label);

    return exam;
  }
}
