import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';
import { DatabaseService } from 'src/database/database.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { capitalise } from 'src/utils/common';

@Injectable()
export class ConsultationService {
  constructor(
    private databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService,
  ) { }
  private readonly logger = new Logger(ConsultationService.name);

  async create(createConsultationDto: CreateConsultationDto, user: any) {
    try {
      const employeeExists = await this.databaseService.employee.findUnique({
        where: { patientNumberId: createConsultationDto.patientNumberId },
      });

      if (!employeeExists) {
        throw new BadRequestException('the patient does not exist');
      }
      const generatedReference = `C-${employeeExists.employeefirstname.slice(0, 3).toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      if (!createConsultationDto.opinion) {
        createConsultationDto.opinion = '';
      }
      if (!createConsultationDto.clinicalIntelligence) {
        createConsultationDto.clinicalIntelligence = '';
      }
      const consultationPayload = {
        ...createConsultationDto,
        reference: generatedReference,
        opinion: this.encryptionService.encrypt(createConsultationDto.opinion),
        clinicalIntelligence: this.encryptionService.encrypt(
          createConsultationDto.clinicalIntelligence,
        ),
      };

      const consultation = await this.databaseService.consultation.create({
        data: consultationPayload,
      });

      await this.databaseService.medicalFile.update({
        where: { patientNumberId: createConsultationDto.patientNumberId },
        data: {
          lastVisitDateAt: new Date(),
        },
      });
      this.logger.log(
        `User ${user.userId} created a consultation for patient ${employeeExists.patientNumberId}`,
      );

      return consultation;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findAll() {
    try {
      const consultations = await this.databaseService.consultation.findMany({
        include: {
          employee: {
            select: {
              employeefirstname: true,
              employeename: true,
              email: true,
            },
          },
        },
        orderBy: {
          consultationDate: 'desc'
        }
      });
      consultations.map((con) => {
        con.opinion &&
          (con.opinion = this.encryptionService.decrypt(con.opinion));
      });

      return { consultations };
    } catch (error) {
      throw new InternalServerErrorException('Internal error occurs');
    }
  }

  async findAllByPatient(patientNumberId: number) {
    try {
      const consultations = await this.databaseService.consultation.findMany({
        where: {
          patientNumberId,
        },
        orderBy:{
          consultationDate: 'desc'
        }
      });
      consultations.map((con) => {
        con.opinion &&
          (con.opinion = this.encryptionService.decrypt(con.opinion));
      });

      return consultations;
    } catch (error) {
      throw new InternalServerErrorException('An error occured');
    }
  }

  async findOne(id: number, user?: any) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: {
          consultationId: id,
        },
        include: {
          employee: {
            include: {
              MedicalFile: {
                select: {
                  medicalFileId: true,
                },
              },
            },
          },
          ClinicalExamination: true,
          Orientation: true,
          Prescription: true,
          Diagnostic: true,
          Document: true,
          Constant: true
        },
      });
      this.logger.log(
        `User ${user.userId} access to consultation ${consultation?.consultationId} of patient ${consultation?.employee.patientNumberId}`,
      );
      consultation?.opinion &&
        (consultation.opinion = this.encryptionService.decrypt(
          consultation.opinion,
        ));
      consultation?.clinicalIntelligence &&
        (consultation.clinicalIntelligence = this.encryptionService.decrypt(
          consultation.clinicalIntelligence,
        ));
      return consultation;
    } catch (error) {
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async update(id: number, updateConsultationDto: UpdateConsultationDto) {
    try {
      if (updateConsultationDto.opinion) {
        updateConsultationDto.opinion = this.encryptionService.encrypt(
          updateConsultationDto.opinion,
        );
      }
      if (updateConsultationDto.clinicalIntelligence) {
        updateConsultationDto.clinicalIntelligence =
          this.encryptionService.encrypt(
            updateConsultationDto.clinicalIntelligence,
          );
      }
      return await this.databaseService.consultation.update({
        where: {
          consultationId: id,
        },
        data: {
          ...updateConsultationDto,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async remove(id: number) {
    try {
      return await this.databaseService.consultation.delete({
        where: {
          consultationId: id,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async generatePdf(id: number, user?: any): Promise<Buffer> {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where:{
          consultationId: id
        },
        include: {
          employee: true,
          Diagnostic: true,
        }
      })

      if (!consultation) {
        throw new NotFoundException('Consultation not found');
      }

      const doc = new jsPDF();

      // zone du header - header zone
      const logoYasPath = path.join(
        process.cwd(),
        'src',
        'asset',
        'Yas Logo 2024.png',
      );
      const yasLogo = fs.readFileSync(logoYasPath);

      const logoSenegalPath = path.join(
        process.cwd(),
        'src',
        'asset',
        'Senegal Flag.png',
      );
      const senegalLogo = fs.readFileSync(logoSenegalPath);

      doc.addImage(yasLogo, 'PNG', 14, 10, 40, 25);
      doc.addImage(senegalLogo, 'PNG', 150, 20, 20, 10);

      doc.setFontSize(20);
      doc.text(`Fiche de Consultation `, 105, 40, { align: 'center' });

      doc.setFontSize(12);
      doc.text(
        `N• ${consultation.reference ? consultation.reference : 'N/D'}`,
        105,
        45,
        { align: 'center' },
      );

      doc.setFontSize(12);
      doc.text(
        `Date de consultation: ${new Date(consultation.consultationDate).toLocaleDateString('fr')}`,
        14,
        50,
      );

      doc.setFontSize(12);
      doc.text(
        `Date d'impression: ${new Date().toLocaleDateString('fr')}`,
        138,
        50,
      );

      // zone information du patient - patient zone information
      doc.line(14, 55, 196, 55);
      const {employeefirstname, employeename, email, birthday, home, telNumber} = consultation.employee

      doc.setFontSize(18);
      doc.text('Information du patient', 105, 65, { align: 'center' });

      doc.setFontSize(12);
      doc.text('Prenom:', 20, 73);
      doc.text(`${employeefirstname}`, 150, 73);
      doc.text('Nom:', 20, 77);
      doc.text(`${employeename}`, 150, 77);
      doc.text('Date de naissance:', 20, 81);
      doc.text(
        `${birthday ? new Date(birthday).toLocaleDateString('fr') : 'N/D'}`,
        150,
        81,
      );
      doc.text('Email:', 20, 85);
      doc.text(`${email}`, 150, 85);
      doc.text('Adresse:', 20, 89);
      doc.text(`${home}`, 150, 89);
      doc.text('Numero de telephone:', 20, 94);
      doc.text(`${telNumber}`, 150, 94);

      doc.line(14, 97, 196, 97);

      let y = 110;
      const addSection = (title: string, content: string) => {
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
        doc.text(title, 14, y);
        doc.text(content, 55, y, { maxWidth: 135 });
        y += 20;
      };

      addSection(
        'Diagnostic:',
        consultation.Diagnostic && consultation.Diagnostic.length > 0
          ? consultation.Diagnostic.map((d: any) => {
            return this.encryptionService.decrypt(d.disease)
          }).join(', ')
          : 'N/A',
      );

      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.line(14, 280, 196, 280);
        doc.text('Signature du médecin:', 180, 260, { align: 'right' });
      }
      this.logger.log(`User ${user.userId} generate consultation assessment`);
      return Buffer.from(doc.output('arraybuffer'));
    } catch (error) {
      this.logger.error('Error generating consultation PDF:', error);
      console.error(error);
      throw new InternalServerErrorException('Failed to generate opinion PDF');
    }
  }

  async generateOpinionPdf(id: number, user: any): Promise<Buffer> {
  try {
    const consultation = await this.databaseService.consultation.findUnique({
      where: { consultationId: id },
      include: { employee: true },
    });

    if (!consultation) {
      throw new NotFoundException('Consultation not found');
    }

    const [part1, part2] = user.sub.split('@')[0].split('.');

    const doc: any = new jsPDF(); // cast any si nécessaire pour GState

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // helper pour dessiner le filigrane sur la page courante
   const drawWatermark = () => {
  // Sauvegarde et applique un état graphique local (opacité)
      if (doc.saveGraphicsState) doc.saveGraphicsState();

      if ((doc as any).GState && doc.setGState) {
        const gState = (doc as any).GState({ opacity: 0.06 });
        doc.setGState(gState);
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(72);
      doc.setTextColor(80, 80, 80);

      // Coordonnées centrées (ajustement Y de -20 pour un vrai centrage visuel)
      const x = pageWidth / 2 + 30;
      const y = pageHeight / 2 + 60;

      try {
        doc.text('CONFIDENTIEL', x, y, {
          align: 'center',
          angle: 45,
        });
      } catch (e) {
        doc.text('CONFIDENTIEL', x - 30, y);
      }

      if (doc.restoreGraphicsState) doc.restoreGraphicsState();
    };

    // Dessiner le filigrane sur la première page
    drawWatermark();


    // --- Logos et en-tête ---
    const logostartPath = path.join(process.cwd(), 'src', 'asset', 'Star of life.png');
    const startLogo = fs.readFileSync(logostartPath);
    doc.addImage(startLogo, 'PNG', 9, 8, 30, 30);

    // Texte header
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICE', 36, 18);
    doc.text('MEDICAL', 36, 25);
    doc.text("D'ENTREPRISE", 36, 32);

    doc.setTextColor(255, 200, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'italic');
    doc.text('yas', 75, 32);

    // Icônes de contact
    const phoneIconPath = path.join(process.cwd(), 'src', 'asset', 'call.png');
    const emailIconPath = path.join(process.cwd(), 'src', 'asset', 'mail.png');
    const phoneIcon = fs.readFileSync(phoneIconPath);
    const emailIcon = fs.readFileSync(emailIconPath);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    doc.addImage(phoneIcon, 'SVG', 14, 41, 4, 4);
    doc.text('(221) 76 675 00 01', 20, 44);

    doc.addImage(emailIcon, 'SVG', 14, 47, 4, 4);
    doc.text('doctors@free.sn', 20, 50);

    // Date en haut à droite
    const OpinionDate = new Date().toLocaleDateString('fr-FR');
    doc.text(`Dakar le ${OpinionDate}`, pageWidth - 45, 43); 

    // Nom du patient
    const employee = consultation.employee;
    const patientName = `${employee?.employeefirstname || ''} ${employee?.employeename || ''}`.trim();
    doc.setFontSize(12);
    doc.text('Nom du patient :', 14, 65);
    doc.text(patientName, 52, 65);

    // Titre AVIS MEDICAL centré et en gras
    let y = 80;
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(`AVIS MEDICAL`, pageWidth / 2, y, { align: 'center' });

    // Corps du certificat (exemple : on gère le texte sur plusieurs lignes si long)
    y = 90;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    const opinionText = (consultation.opinion && this.encryptionService.decrypt(consultation.opinion)) || 'Aucun avis médical disponible';

    // Si le texte est long, découpe en lignes pour éviter qu'il dépasse la page
    const lineHeight = 6;
    const maxLineWidth = pageWidth - 28; // marges gauche/droite
    const splitLines = doc.splitTextToSize(opinionText, maxLineWidth);
    for (const line of splitLines) {
      doc.text(line, 14, y);
      y += lineHeight;
      if (y > pageHeight - 60) {
        doc.addPage();
        // réappliquer filigrane sur la nouvelle page
        drawWatermark();
        y = 20;
      }
    }

    // Signature
    y = Math.max(y + 10, 238);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Dr ${capitalise(part1)} ${part2 ? part2.toUpperCase() : ''}`.trim(), pageWidth - 60, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.text('Signature', pageWidth - 60, y);
    doc.rect(pageWidth - 60, y + 5, 45, 15);

    // Bandeau bleu en bas (footer) 
    const footerHeight = 12;
    doc.setFillColor(0, 0, 255);
    doc.rect(0, pageHeight - footerHeight, pageWidth, footerHeight, 'F');

    // Retourne le buffer
    return Buffer.from(doc.output('arraybuffer'));
  } catch (error) {
    this.logger.error('Error generating opinion PDF:', error);
    console.error(error);
    throw new InternalServerErrorException('Failed to generate opinion PDF');
  }
}

}
