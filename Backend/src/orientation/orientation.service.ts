import {
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrientationDto } from './dto/create-orientation.dto';
import { UpdateOrientationDto } from './dto/update-orientation.dto';
import { DatabaseService } from 'src/database/database.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import { ConsultationService } from 'src/consultation/consultation.service';
import { capitalise } from 'src/utils/common';

type AutoTable = (options: any) => jsPDF;

@Injectable()
export class OrientationService {
  constructor(
    private databaseService: DatabaseService,
    private consultationservice: ConsultationService,
  ) {}
  private readonly logger = new Logger(OrientationService.name);

  async create(createOrientationDto: CreateOrientationDto, user: any) {
    try {
      const consultationId = createOrientationDto.consultationId;
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId },
      });
      if (!consultation) {
        throw new NotFoundException('No consultation found with this id');
      }

      const orientation = await this.databaseService.orientation.create({
        data: {
          consultationId: createOrientationDto.consultationId,
          type: createOrientationDto.type,
          referenceStructure: createOrientationDto.referenceStructure,
          recipient: createOrientationDto.recipient,
          reason: createOrientationDto.reason,
          observation: createOrientationDto.observation,
          orientationDate: new Date(createOrientationDto.orientationDate),
          isSigned: createOrientationDto.isSigned,
        },
      });
      this.logger.log(
        `User ${user.userId} created orientation ${orientation.orientationId} for patient ${orientation.consultationId}`,
      );
      return { orientation };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  findAll() {
    return this.databaseService.orientation.findMany();
  }

  async findOne(id: number, user: any) {
    try {
      const orientation = await this.databaseService.orientation.findUnique({
        where: { orientationId: id },
      });
      if (!orientation) {
        throw new NotFoundException('Any diagnostic with this id found');
      }
      this.logger.log(
        `User ${user.userId} got info about orientation ${orientation.orientationId}`,
      );
      return orientation;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findByConsultation(id: number, user: any) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId: id },
      });

      if (!consultation) {
        throw new NotFoundException('Any consultation found with this id');
      }

      const orientations = await this.databaseService.orientation.findMany({
        where: { consultationId: id },
        orderBy: { orientationDate: 'desc' }, // Optionnel : tri par date
      });
      this.logger.log(
        `User ${user.userId} fetched all orientation of patient ${consultation.patientNumberId}`,
      );
      return orientations;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new HttpException(
        'An error occurs',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async update(
    id: number,
    updateOrientationDto: UpdateOrientationDto,
    user: any,
  ) {
    try {
      const orientation = await this.databaseService.orientation.findUnique({
        where: { orientationId: id },
      });
      if (!orientation) {
        throw new HttpException(
          'No diagnostic found with this id',
          HttpStatus.NOT_FOUND,
        );
      }
      const updateData: any = { ...updateOrientationDto };

      // Convertir la date si présente
      if (updateOrientationDto.orientationDate) {
        updateData.orientationDate = new Date(
          updateOrientationDto.orientationDate,
        );
      }

      await this.databaseService.orientation.update({
        where: { orientationId: id },
        data: updateData,
      });

      this.logger.log(
        `User ${user.userId} updated orientation ${orientation.orientationId}`,
      );
      return {
        message: 'Orientation update successfully',
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new HttpException(
        'An error occurred',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async delete(id: number, user: any) {
    try {
      const orientation = await this.databaseService.orientation.findUnique({
        where: { orientationId: id },
      });
      if (!orientation) {
        throw new HttpException(
          'No diagnostic found with this id',
          HttpStatus.NOT_FOUND,
        );
      }
      await this.databaseService.orientation.delete({
        where: { orientationId: id },
      });
      this.logger.log(
        `User ${user.userId} deleted orientation ${orientation.orientationId}`,
      );
      return {
        message: `orientation ${id} remove successfully`,
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new HttpException(
        'An error occurs',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async generateOrientationPdf(id: number, user: any): Promise<Buffer> {
    const orientation = await this.databaseService.orientation.findUnique({
      where: { orientationId: id },
      include: {
        consultation: {
          include: {
            employee: true,
          },
        },
      },
    });

    if (!orientation) {
      throw new HttpException('Orientation not found', HttpStatus.NOT_FOUND);
    }

    const [part1, part2] = user.sub.split('@')[0].split('.');

    const doc = new jsPDF();

    // Logos
    const logostartPath = path.join(
      process.cwd(),
      'src',
      'asset',
      'Star of life.png',
    );
    const startLogo = fs.readFileSync(logostartPath);

    // Logo en haut à gauche avec symbole médical
    doc.addImage(startLogo, 'PNG', 9, 8, 30, 30);

    // Texte "SERVICE MEDICAL D'ENTREPRISE free" en rouge
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICE', 36, 18);
    doc.text('MEDICAL', 36, 25);
    doc.text("D'ENTREPRISE", 36, 32);
    
    doc.setTextColor(255, 200, 0); // Orange pour "free"
    doc.setFontSize(16);
    doc.setFont('helvetica', 'italic');
    doc.text('yas', 75, 32);

    const logoYasPath = path.join(
      process.cwd(),
      'src',
      'asset',
      'Yas Logo 2024.png',
    );
    const yasLogo = fs.readFileSync(logoYasPath);

    doc.addImage(yasLogo, 'PNG', 170, 15, 25, 15);

    let y = 50;

    // Titre
    doc.setTextColor(0, 0, 0); // Noir
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(`LETTRE DE REFERENCE MÉDICALE`, 105, 45, { align: 'center' });

    // Ligne de séparation après le titre
    doc.line(14, 50, 196, 50);

    y = 65;

    doc.setFont('helvetica', 'normal');

    // Date et destinataire alignés à droite avec même colonne de départ
    doc.setFontSize(12);
    const orientationDate = orientation.orientationDate
      ? new Date(orientation.orientationDate).toLocaleDateString('fr')
      : new Date().toLocaleDateString('fr');

    const rightStartX = 140; // Position fixe pour l'alignement à droite

    // Ligne 1 : date
    doc.text(`Dakar, le ${orientationDate}`, rightStartX, y);
    y += 8;

    // Ligne 2 : à l'attention du - première partie
    doc.text(`À l'attention du`, rightStartX, y);
    y += 8;

    // Ligne 3 : nom
    doc.text(`${orientation.recipient},`, rightStartX, y);
    y += 8;

    // Ligne 4 : structure de référence
    doc.text(`de l'hôpital ${orientation.referenceStructure}`, rightStartX, y);
    y += 25;

    // Informations patient
    const employee = orientation.consultation.employee;
    const firstname = employee?.employeefirstname || '';
    const name = employee?.employeename || '';
    const birthday = employee?.birthday
      ? new Date(employee.birthday).toLocaleDateString('fr')
      : 'N/D';

    // Objet
    doc.text(`Objet : Orientation de type ${orientation.type} `, 14, y);
    y += 17;

    // Salutation
    doc.text(`Cher(e) ${orientation.recipient},`, 14, y);
    y += 15;

    // Corps de la lettre - amélioré avec saut de lignes
    const letterContent = `J'ai l'honneur de vous adresser ${orientation.type === 'Monsieur' ? 'Monsieur' : 'Madame'} ${firstname} ${name.toUpperCase()}, né(e) le ${birthday}, que j'ai examiné(e) ce jour pour ${orientation.reason}.${orientation.observation}

Je vous serais reconnaissant(e) de bien vouloir examiner ce(tte) patient(e) et de me tenir informé(e) de votre diagnostic et/ou de la conduite thérapeutique que vous jugerez appropriée.

En vous remerciant par avance de votre collaboration confraternelle.

Veuillez agréer, Cher(e) ${orientation.recipient}, l'expression de mes sentiments les plus distingués.`;

    // Diviser le texte en paragraphes pour un meilleur alignement
    const paragraphs = letterContent.trim().split('\n\n');

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];
      const splitText = doc.splitTextToSize(paragraph, 180);
      doc.text(splitText, 14, y);
      y += splitText.length * 6 + 8; // Espacement entre paragraphes
    }

    // Zone signature
    y += 10;
    doc.text(`Dr ${capitalise(part1)} ${part2.toUpperCase()}`, 140, y);
    y += 10;
    doc.text('Signature', 140, y);

    // Pied de page
    doc.line(14, 280, 196, 280);
    doc.setFontSize(10);
    doc.text(
      `Document généré le ${new Date().toLocaleDateString('fr')} à ${new Date().toLocaleTimeString('fr')}`,
      105,
      285,
      { align: 'center' },
    );

    this.logger.log(
      `User ${user.userId} generate orientation for patient ${employee.patientNumberId}`,
    );
    return Buffer.from(doc.output('arraybuffer'));
  }
}
