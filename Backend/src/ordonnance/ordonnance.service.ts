import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateFullOrdonnanceDto } from './dto/create-fullordonnance.dto';
import { UpdateFullOrdonnanceDto } from './dto/update-fullordonnance.dto';
import { Drug } from '@prisma/client';
import { DatabaseService } from 'src/database/database.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as fs from 'fs';
import * as path from 'path';
import { ConsultationService } from 'src/consultation/consultation.service';
import { UpdateOrdonnanceDto } from './dto/update-ordonnance.dto';

type AutoTable = (options: any) => jsPDF;

@Injectable()
export class OrdonnanceService {
  constructor(
    private databaseService: DatabaseService,
    private consultationservice: ConsultationService,
  ) {}
  private readonly logger = new Logger(OrdonnanceService.name);

  async createFullOrdonnance(dto: CreateFullOrdonnanceDto, user: any) {
    const { ordonnance, drugs } = dto;

    // Étape 1: Créer l'ordonnance
    const createdPrescription = await this.databaseService.prescription.create({
      data: {
        consultationId: ordonnance.consultationId,
        renseignement: ordonnance.renseignement,
        prescriptionDate: new Date(ordonnance.prescriptionDate),
      },
    });

    const prescriptionId = createdPrescription.prescriptionId;

    // Étape 2: Créer tous les médicaments en leur injectant prescriptionId
    const createdDrugs = await Promise.all(
      drugs.map((drug) =>
        this.databaseService.drug.create({
          data: {
            prescriptionId: prescriptionId,
            drugName: drug.drugName,
            dosage: drug.dosage,
            treatmentDuration: drug.treatmentDuration,
          },
        }),
      ),
    );
    this.logger.log(
      `User ${user.userId} created new prescription ${prescriptionId}`,
    );
    return {
      prescription: createdPrescription,
      drugs: createdDrugs,
    };
  }

  findAll() {
    return this.databaseService.prescription.findMany();
  }

  async findOne(id: number, user: any) {
    try {
      const ordonnance = await this.databaseService.prescription.findUnique({
        where: { prescriptionId: id },
        include: {
          Drug: true,
        },
      });
      if (!ordonnance) {
        throw new NotFoundException('Any presciption with this id found');
      }
      this.logger.log(`User ${user.userId} got info about prescription ${id}`);
      return ordonnance;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findByConsultation(id: number, user: any) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId: id },
      });

      if (!consultation) {
        throw new NotFoundException('Any prescription found with this id');
      }

      const ordonnance = await this.databaseService.prescription.findMany({
        where: { consultationId: id },
        orderBy: { prescriptionDate: 'desc' }, // Optionnel : tri par date
        include: {
          Drug: true,
        },
      });
      this.logger.log(
        `User ${user.userId} fetched all prescription of patient ${consultation.patientNumberId}`,
      );
      return ordonnance;
    } catch (error) {
      console.error(error);
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async updateFullOrdonnance(
    prescriptionId: number,
    dto: UpdateFullOrdonnanceDto,
    user: any,
  ) {
    const { ordonnance, drugs } = dto;

    // Vérifier que l'ordonnance existe
    const existingPrescription =
      await this.databaseService.prescription.findUnique({
        where: { prescriptionId },
      });

    if (!existingPrescription) {
      throw new NotFoundException(
        `Ordonnance avec ID ${prescriptionId} introuvable.`,
      );
    }

    const updatedDrugs: Drug[] = [];
    const id = existingPrescription.prescriptionId;

    for (const drug of drugs) {
      // Chercher le médicament par nom + prescriptionId
      const existingDrug = await this.databaseService.drug.findFirst({
        where: {
          prescriptionId: prescriptionId,
          drugName: drug.drugName,
        },
      });

      if (!existingDrug) {
        throw new NotFoundException(
          `Médicament "${drug.drugName}" non trouvé pour l’ordonnance ${prescriptionId}`,
        );
      }

      // Mise à jour du médicament avec prescriptionId explicitement réinséré
      const updatedDrug = await this.databaseService.drug.update({
        where: { drugId: existingDrug.drugId },
        data: {
          prescriptionId: id,
          drugName: drug.drugName,
          dosage: drug.dosage,
          treatmentDuration: drug.treatmentDuration,
        },
      });

      updatedDrugs.push(updatedDrug);
    }

    await this.databaseService.prescription.update({
      where: { prescriptionId },
      data: {
        prescriptionDate: existingPrescription.updatedAt,
      },
    });
    this.logger.log(`User ${user.userId} updated prescription ${id}`);
    return {
      prescription: {
        ...existingPrescription,
        prescriptionDate: existingPrescription.updatedAt,
      },
      drugs: updatedDrugs,
    };
  }

  async delete(prescriptionId: number, user: any) {
    try {
      // Vérifier si l'ordonnance existe
      const ordonnance = await this.databaseService.prescription.findUnique({
        where: { prescriptionId },
      });

      if (!ordonnance) {
        throw new NotFoundException(
          `Aucune ordonnance trouvée avec l'ID ${prescriptionId}`,
        );
      }

      // Supprimer tous les médicaments liés à cette ordonnance
      await this.databaseService.drug.deleteMany({
        where: { prescriptionId },
      });

      // Supprimer l'ordonnance
      await this.databaseService.prescription.delete({
        where: { prescriptionId },
      });
      this.logger.log(
        `User ${user.userId} updated prescription ${prescriptionId}`,
      );
      return {
        message: `Ordonnance ${prescriptionId} et ses médicaments ont été supprimés avec succès.`,
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException(
        'Une erreur est survenue lors de la suppression.',
      );
    }
  }

  async updatePresciption(prescriptionId: number ,updateOrdonnaceDto: UpdateOrdonnanceDto) {
    try{
      const presciption = await this.databaseService.prescription.findUnique({
        where:{
          prescriptionId
        }
      });
      if(!presciption){
        throw new NotFoundException('Any presciption found with this id');
      }
      const updatedPresciption = await this.databaseService.prescription.update({
        where:{
          prescriptionId
        },
        data: {...updateOrdonnaceDto}
      });

      return updatedPresciption;
    }catch (error){
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException(
        'Une erreur est survenue lors de la suppression.',
      );
    }
  }

  async generateOrdonnancePdf(id: number, user: any): Promise<Buffer> {
    const prescription = await this.databaseService.prescription.findUnique({
      where: { prescriptionId: id },
      include: {
        consultation: {
          include: {
            employee: true,
          },
        },
        Drug: true,
      },
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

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

    const phoneIconPath = path.join(process.cwd(), 'src', 'asset', 'call.png');
    const emailIconPath = path.join(process.cwd(), 'src', 'asset', 'mail.png');

    const phoneIcon = fs.readFileSync(phoneIconPath);
    const emailIcon = fs.readFileSync(emailIconPath);

    // Informations de contact
    doc.setTextColor(0, 0, 0); // Noir
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    // Ajout de l'icône de téléphone (converti en format image utilisable)
    doc.addImage(phoneIcon, 'SVG', 14, 41, 4, 4);
    doc.text('(221) 76 675 00 01', 20, 44);

    // Ajout de l'icône d'email
    doc.addImage(emailIcon, 'SVG', 14, 47, 4, 4);
    doc.text('doctors@free.sn', 20, 50);

    // Date en haut à droite
    const prescriptionDate = prescription.prescriptionDate
      ? new Date(prescription.prescriptionDate).toLocaleDateString('fr-FR')
      : new Date().toLocaleDateString('fr-FR');

    doc.text(`Dakar le ${prescriptionDate}`, 163, 43);

    // Nom du patient
    const employee = prescription.consultation.employee;
    const patientName =
      `${employee?.employeefirstname || ''} ${employee?.employeename || ''}`.trim();
    const presciptionIntelligence = prescription.renseignement ? prescription.renseignement : 'N/D';

    doc.setFontSize(12);
    doc.text('Nom du patient :', 14, 65);
    doc.text(patientName, 52, 65);
    doc.text("Renseignement sur l'ordonnance :", 14, 73);
    const wrapedComment = doc.splitTextToSize(presciptionIntelligence, 120);
    doc.text(wrapedComment, 85, 73);

    // Titre ORDONNANCE centré et en gras
    let y = 92;
    doc.setTextColor(0, 0, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('ORDONNANCE', 105, y, { align: 'center' });

    // Zone principale pour les médicaments
    y = 110;
    doc.setTextColor(0, 0, 0); // Noir
    doc.setFontSize(15);
    doc.setFont('helvetica', 'normal');

    // Liste des médicaments
    if (prescription.Drug && prescription.Drug.length > 0) {
      prescription.Drug.forEach((drug) => {
        const drugName = drug.drugName || '';
        const posology = drug.dosage || ''; // selon le nom du champ
    
        const text = `- ${drugName} (${posology})`;
    
        // Split text to fit page width (max width = 170mm)
        const splitText = doc.splitTextToSize(text, 170); // 170 to leave margins
        doc.text(splitText, 20, y);
        y += splitText.length * 12; // move y depending on number of lines
      });
    }
    // Si pas de médicaments, on laisse l'ordonnance vide (pas de message)

    // Dimensions du PDF A4 : 210mm x 297mm
    const pageWidth = 210;
    const pageHeight = 297;

    // Hauteur du bandeau rouge (ajustable)
    const footerHeight = 12;

    // Couleur de fond rouge en bas
    doc.setFillColor(0, 0, 255); // Rouge
    doc.rect(0, pageHeight - footerHeight, pageWidth, footerHeight, 'F'); // 'F' pour fill

    // Texte blanc centré
    doc.setTextColor(255, 255, 255); // Blanc
    doc.setFontSize(12);
    doc.setFont('helvetica', 'italic');
    doc.text(
      'Veuillez rapporter cette ordonnance à la prochaine consultation',
      pageWidth / 2,
      pageHeight - 4, // Position verticale dans le bandeau
      { align: 'center' },
    );

    this.logger.log(`User ${user.userId} generated pdf of prescription ${id}`);
    return Buffer.from(doc.output('arraybuffer'));
  }
}
