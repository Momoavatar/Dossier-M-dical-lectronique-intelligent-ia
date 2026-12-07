import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { DatabaseService } from 'src/database/database.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import { ConsultationService } from 'src/consultation/consultation.service';
import { capitalise } from 'src/utils/common';

type AutoTable = (options: any) => jsPDF;

@Injectable()
export class MedicalCertificateService {
  constructor(
    private databaseService: DatabaseService,
    private consultationservice: ConsultationService,
  ) {}
  async create(certificateDto: CreateCertificateDto, user: any) {
    try {
      const consultationExists =
        await this.databaseService.consultation.findUnique({
          where: { consultationId: certificateDto.consultationId },
        });

      if (!consultationExists) {
        throw new BadRequestException('the consultation does not exist');
      }
      const doctorIdentity = user.sub.split('@')[0];

      let medicalOpinion: string | '' = certificateDto.medicalOpinion ?? '';
      let startDate: Date | undefined = certificateDto.startDate
        ? new Date(certificateDto.startDate)
        : undefined;
      let endDate: Date | undefined = certificateDto.endDate
        ? new Date(certificateDto.endDate)
        : undefined;
      let duration: number | undefined = certificateDto.duration ?? undefined;
      const notice: string = certificateDto.notice ?? '';
      let isSuitable: boolean | undefined;

      if (certificateDto.certificateName === 'VISITE_MEDICALE_APTITUDE') {
        medicalOpinion = '';
        startDate = undefined;
        endDate = undefined;
        duration = undefined;
        // notice = '';
      } else if (certificateDto.certificateName === 'CERTIFICAT_MEDICAL') {
        if (
          !medicalOpinion ||
          !startDate ||
          !endDate ||
          duration === undefined ||
          certificateDto.isSuitable === undefined
        ) {
          throw new BadRequestException(
            'For CERTIFICAT_MEDICAL, medicalOpinion, startDate, endDate,duration and isSuitable are required.',
          );
        }
        isSuitable = certificateDto.isSuitable;

        if (endDate < startDate) {
          throw new BadRequestException('endDate must be after startDate');
        }
        const timeDiff = endDate.getTime() - startDate.getTime();
        const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
        if (dayDiff !== duration) {
          throw new BadRequestException(
            `Duration should be ${dayDiff} days based on the provided startDate and endDate.`,
          );
        }
      } else {
        throw new BadRequestException(
          'certificateName must be either CERTIFICAT_MEDICAL or VISITE_MEDICALE_APTITUDE',
        );
      }

      const medicalCertificate =
        await this.databaseService.medicalCertificate.create({
          data: {
            consultationId: certificateDto.consultationId,
            certificateName: certificateDto.certificateName,
            medicalOpinion,
            startDate,
            endDate,
            duration: duration,
            notice,
            isSuitable,
            created_by: doctorIdentity,
            isSigned: certificateDto.isSigned,
          },
          select: {
            certificateName: true,
            medicalOpinion: true,
            startDate: true,
            endDate: true,
            duration: true,
            notice: true,
            isSuitable: true,
            isSigned: true,
            consultation: {
              select: {
                consultationId: true,
              },
            },
          },
        });
      return {
        message: 'MedicalCertificate created successfully',
        medicalCertificate,
      };
    } catch (error) {
      console.error(error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findAll() {
    try {
      const certificate =
        await this.databaseService.medicalCertificate.findMany({
          select: {
            certificateName: true,
            medicalOpinion: true,
            startDate: true,
            endDate: true,
            duration: true,
            notice: true,
            isSuitable: true,
            created_by: true,
            isSigned: true,
            consultation: {
              select: {
                consultationId: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc'
          }
        });

      return {
        message: 'certificates retrevied successfully',
        certificate,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findOne(id: number) {
    try {
      const certificate =
        await this.databaseService.medicalCertificate.findUnique({
          where: { certificateId: id },
          select: {
            certificateName: true,
            medicalOpinion: true,
            startDate: true,
            endDate: true,
            duration: true,
            isSigned: true,
            notice: true,
            isSuitable: true,
            created_by: true,
            createdAt: true,
            updatedAt: true,
            consultation: {
              select: {
                consultationId: true,
              },
            },
          },
        });

      if (!certificate) {
        throw new NotFoundException(`Medical history with id ${id} not found`);
      }

      return certificate;
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findByConsultation(consultationId: number) {
    try {
      // Vérifier si le dossier médical existe
      const existingConsultation =
        await this.databaseService.consultation.findUnique({
          where: { consultationId },
        });

      if (!existingConsultation) {
        throw new NotFoundException(
          `No consultation found with id ${consultationId}`,
        );
      }

      return await this.databaseService.medicalCertificate.findMany({
        where: { consultationId },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'An error occurs while fetching consultation for consultation',
      );
    }
  }

  async update(
    certificateId: number,
    updateCertificateDto: UpdateCertificateDto,
  ) {
    try {
      const existingCertificate =
        await this.databaseService.medicalCertificate.findUnique({
          where: { certificateId },
        });

      if (!existingCertificate) {
        throw new NotFoundException('Medical Certificate not found');
      }

      // Vérifier quel type de certificat on met à jour
      const certificateType =
        updateCertificateDto.certificateName ??
        existingCertificate.certificateName;

      const dataToUpdate: any = {};

      if (updateCertificateDto.consultationId) {
        dataToUpdate.consultationId = updateCertificateDto.consultationId;
      }
      if (updateCertificateDto.certificateName) {
        dataToUpdate.certificateName = updateCertificateDto.certificateName;
      }

      if (certificateType === 'CERTIFICAT_MEDICAL') {
        if (updateCertificateDto.medicalOpinion) {
          dataToUpdate.medicalOpinion = updateCertificateDto.medicalOpinion;
        }
        if (updateCertificateDto.startDate) {
          dataToUpdate.startDate = new Date(updateCertificateDto.startDate);
        }
        if (updateCertificateDto.endDate) {
          dataToUpdate.endDate = new Date(updateCertificateDto.endDate);
        }
        if (updateCertificateDto.duration) {
          dataToUpdate.duration = updateCertificateDto.duration;
        }
        if (typeof updateCertificateDto.isSuitable === 'boolean') {
          dataToUpdate.isSuitable = updateCertificateDto.isSuitable;
        }
      } else if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
        // 🔹 Override des champs si visite médicale
        dataToUpdate.medicalOpinion = null;
        dataToUpdate.startDate = null;
        dataToUpdate.endDate = null;
        dataToUpdate.duration = null;
        dataToUpdate.isSuitable = null;
        // dataToUpdate.notice = '';
      }

      if (updateCertificateDto.notice !== undefined) {
        dataToUpdate.notice = updateCertificateDto.notice;
      }

      if (typeof updateCertificateDto.isSigned === 'boolean') {
        dataToUpdate.isSigned = updateCertificateDto.isSigned;
      }

      const updatedCertificate =
        await this.databaseService.medicalCertificate.update({
          where: { certificateId },
          data: dataToUpdate,
          select: {
            certificateName: true,
            medicalOpinion: true,
            startDate: true,
            endDate: true,
            duration: true,
            notice: true,
            isSuitable: true,
            isSigned: true,
            consultation: {
              select: {
                consultationId: true,
              },
            },
          },
        });

      return {
        message: `Medical Certificate #${certificateId} updated successfully`,
        updatedCertificate,
      };
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async delete(id: number) {
    try {
      const foundMedicalCertificate =
        await this.databaseService.medicalCertificate.findUnique({
          where: { certificateId: id },
        });

      if (!foundMedicalCertificate) {
        throw new NotFoundException(
          `Medical Certificate with id ${id} not found`,
        );
      }

      await this.databaseService.medicalCertificate.delete({
        where: { certificateId: id },
      });

      return {
        message: `Medical Certificate #${id} deleted successfully`,
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs during deletion');
    }
  }

  async generatePdf(id: number, user: any): Promise<Buffer> {
    const certificate =
      await this.databaseService.medicalCertificate.findUnique({
        where: { certificateId: id },
      });

    if (!certificate) {
      throw new NotFoundException('Certificate not found');
    }

    const [part1, part2] = user.sub.split('@')[0].split('.');

    const consultation = await this.consultationservice.findOne(
      certificate.consultationId,
      user,
    );
    const documentName = certificate.certificateName;
    const doc = new jsPDF();

    // Logos et en-tête
    const logostartPath = path.join(
      process.cwd(),
      'src',
      'asset',
      'Star of life.png',
    );
    const startLogo = fs.readFileSync(logostartPath);

    // Logo en haut à gauche avec symbole médical
    doc.addImage(startLogo, 'PNG', 9, 8, 30, 30);

    // Texte "SERVICE MEDICAL D'ENTREPRISE yas"
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICE', 36, 18);
    doc.text('MEDICAL', 36, 25);
    doc.text("D'ENTREPRISE", 36, 32);

    doc.setTextColor(255, 200, 0); // Orange pour "yas"
    doc.setFontSize(16);
    doc.setFont('helvetica', 'italic');
    doc.text('yas', 75, 32);

    // Icônes de contact
    const phoneIconPath = path.join(process.cwd(), 'src', 'asset', 'call.png');
    const emailIconPath = path.join(process.cwd(), 'src', 'asset', 'mail.png');

    const phoneIcon = fs.readFileSync(phoneIconPath);
    const emailIcon = fs.readFileSync(emailIconPath);

    // Informations de contact
    doc.setTextColor(0, 0, 0); // Noir
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');

    doc.addImage(phoneIcon, 'SVG', 14, 41, 4, 4);
    doc.text('(221) 76 675 00 01', 20, 44);

    doc.addImage(emailIcon, 'SVG', 14, 47, 4, 4);
    doc.text('doctors@free.sn', 20, 50);

    // Date en haut à droite
    const certificateDate = new Date().toLocaleDateString('fr-FR');
    doc.text(`Dakar le ${certificateDate}`, 163, 43);

    // Titre CERTIFICAT MEDICAL centré et en gras
    let y = 75;
    doc.setTextColor(0, 0, 255); // bleu
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    switch (documentName) {
      case 'CERTIFICAT_MEDICAL':
        doc.text(`CERTIFICAT MEDICAL`, 105, y, { align: 'center' });
        break;
      case 'VISITE_MEDICALE_APTITUDE':
        doc.text(`VISITE MEDICALE D'APTITUDE`, 105, y, { align: 'center' });
        break;
      default:
        doc.text(`${certificate.certificateName}`, 105, y, { align: 'center' });
    }
    // Corps du certificat
    y = 90;
    doc.setTextColor(0, 0, 0); // Noir
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const firstname = consultation?.employee.employeefirstname || '';
    const name = consultation?.employee.employeename || '';
    const birthplace = consultation?.employee.birthplace || 'N/D';
    const birthday = consultation?.employee.birthday
      ? new Date(consultation.employee.birthday).toLocaleDateString('fr')
      : 'N/D';

    doc.setFontSize(12);
    // let y = 75;
    const startDate = certificate.startDate
      ? new Date(certificate.startDate).toLocaleDateString('fr')
      : 'N/D';
    const endDate = certificate.endDate
      ? new Date(certificate.endDate).toLocaleDateString('fr')
      : 'N/D';
    const duration = certificate.duration || 'N/D';
    const avis = certificate.medicalOpinion || '...';

    // Ligne 1 : "Je soussigné _____, Docteur en médecine"
    doc.text(
      `Je soussigné Dr ${capitalise(part1)} ${part2.toUpperCase()}`.trim(),
      14,
      y,
    );
    doc.text(', Docteur en médecine certifie que', 80, y);
    y += 8; // Réduction de l'espacement

    // Ligne 2 : "L'examen de Mme, Mlle, Mr :"
    const civility = consultation?.employee.sexe === 'FEMME' ? 'Mme' : 'Mr';
    doc.text(
      `L'examen de ${civility}:     ${firstname} ${name.toUpperCase()}`.trim(),
      14,
      y,
    );
    y += 8;

    // Ligne 4 : "Né(e) le _____ à _____"
    doc.text(`Né(e) le    ${birthday}   à  ${birthplace}`.trim(), 14, y);
    y += 8;

    // Section "Met en évidence une incapacité de :"
    doc.text('• Met en évidence une incapacité de :', 14, y);
    y += 8; // Réduction de l'espacement

    doc.text(`   - Travailler `, 20, y);
    y += 6; // Réduction de l'espacement
    doc.text(`   - Suivre les cours `, 20, y);
    y += 6; // Réduction de l'espacement
    doc.text(`   - Faire toutes activités sportives et physiques `, 20, y);
    y += 8; // Réduction de l'espacement

    const certificateType = certificate.certificateName;

    if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
      doc.text('', 14, y);
      y += 7; // Réduction de l'espacement
    } else if (certificateType === 'CERTIFICAT_MEDICAL') {
      doc.text(`Du     ${startDate}    au    ${endDate}     inclus.`, 14, y);
      y += 7; // Réduction de l'espacement
    }

    if (certificateType === 'CERTIFICAT_MEDICAL') {
      doc.text('', 14, y);
      y += 7; // Réduction de l'espacement
    } else if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
      doc.text(
        '• Met en évidence un état d\'inaptitude partiel et temporaire :',
        14,
        y,
      );
      y += 7;
      

      doc.text(
        '• Met en évidence un bon état de santé physique et mental :',
        14,
        y,
      );
      y += 7; // Réduction de l'espacement

      // Contre-indications
      doc.text(
        '• Ne met en évidence aucune contre-indication à la pratique de :',
        14,
        y,
      );
      y += 7; // Réduction de l'espacement
    }

    if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
      doc.text('', 14, y);
      y += 7; // Réduction de l'espacement
    } else if (certificateType === 'CERTIFICAT_MEDICAL') {
      doc.text(`${avis}.`, 14, y);
      y += 7; // Réduction de l'espacement
    }

    // Présence à domicile
    doc.text(
      `• Nécessite la présence indispensable à domicile de ${civility}: ${firstname} ${name.toUpperCase()} :`,
      14,
      y,
    );
    y += 7; // Réduction de l'espacement

    if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
      doc.text('', 14, y);
      y += 7; // Réduction de l'espacement
    } else if (certificateType === 'CERTIFICAT_MEDICAL') {
      doc.text(`Du     ${startDate}    au    ${endDate}     inclus.`, 14, y);
      y += 7; // Réduction de l'espacement
    }
    // Autres
    doc.text('• Autres :', 14, y);
    y += 7; // Réduction de l'espacement
    if (certificateType === 'CERTIFICAT_MEDICAL'){
      doc.text(` Aptitude medical`, 14, y);
      y += 7; // Réduction de l'espacement

      // Positions de départ pour les cases
      const boxSize = 5;
      const boxY = y - 4;
      const ouiX = 40;
      const nonX = 70;

      // Texte Oui / Non
      doc.text('Oui', ouiX + 8, y);
      doc.text('Non', nonX + 8, y);

      // Dessiner les cases
      doc.rect(ouiX, boxY, boxSize, boxSize);
      doc.rect(nonX, boxY, boxSize, boxSize);

      // Vérifier la valeur de isSuitable
      if (certificate.isSuitable === true) {
        // Cocher la case Oui
        doc.text('X', ouiX + 1.5, boxY + 4);
      } else if (certificate.isSuitable === false) {
        // Cocher la case Non
        doc.text('X', nonX + 1.5, boxY + 4);
      }

      y += 10; // Ajustement de l'espacement
    } else if (certificateType === 'VISITE_MEDICALE_APTITUDE') {
      doc.text(`${certificate.notice}`, 14, y);
      y += 7; // Réduction de l'espacement
    }

    // Clause finale
    y = Math.max(y + 4, 240);
    doc.text(
      'En foi de quoi le présent certificat lui est délivré pour servir et valoir ce que de droit.',
      14,
      y,
    );

    // CORRECTION 2 : Signature avant le bandeau
    y += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Dr ${capitalise(part1)} ${part2.toUpperCase()}`.trim(), 150, y); // Le nom du docteur apparaîtra maintenant
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.text('Signature', 150, y);

    // Cadre pour signature
    doc.rect(150, y + 5, 45, 15);

    // CORRECTION 3 : Bandeau bleu EN BAS de page
    const pageWidth = 210;
    const pageHeight = 297;
    const footerHeight = 12;

    // Bandeau bleu en bas - CORRECTION de la position
    doc.setFillColor(0, 0, 255); // Bleu
    doc.rect(0, pageHeight - footerHeight, pageWidth, footerHeight, 'F'); // pageHeight au lieu de pageWidth

    return Buffer.from(doc.output('arraybuffer'));
  }
}
