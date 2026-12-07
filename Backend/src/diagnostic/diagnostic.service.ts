import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateDiagnosticDto } from './dto/create-diagnostic.dto';
import { UpdateDiagnosticDto } from './dto/update-diagnostic.dto';
import { DatabaseService } from 'src/database/database.service';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DiagnosticService {
  private key;
  constructor(
    private databaseService: DatabaseService,
    private readonly encryptionService: EncryptionService,
    private configService: ConfigService
  ) {
    const hashKey = this.configService.get<string>('HASH_KEY');
    if (!hashKey) {
      throw new InternalServerErrorException(
        'HASH_KEY is not defined in environment variables',
      );
    }
    this.key = hashKey;
  }
  private readonly logger = new Logger(DiagnosticService.name);

  async create(createDiagnosticDto: CreateDiagnosticDto, user?: any) {
    try {
      const consultationId = createDiagnosticDto.consultationId;
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId },
      });
      if (!consultation) {
        throw new NotFoundException('No consultation found with this id');
      }
      const disease = await this.databaseService.disease.findUnique({
        where:{
          diseaseId: createDiagnosticDto.diseaseId
        }
      })
      if (!disease) {
        throw new NotFoundException('No disease found with this id');
      }

      const encryptedDiagnostic =
        this.encryptDiagnosticField(createDiagnosticDto);
      const diagnostic = await this.databaseService.diagnostic.create({
        data: {
          ...encryptedDiagnostic,
        },
        include: {
          disease: true
        }
      });
      this.logger.log(
        `User ${user.userId} create diagnostic ${diagnostic.diagnosticId} for patient ${consultation.patientNumberId}`,
      );
      return { diagnostic };
    } catch (error) {
      if (error instanceof NotFoundException) {
        console.error(error)
        throw error;
      }
      console.error(error)
      throw new InternalServerErrorException('An error occurs');
    }
  }

  findAll() {
    return this.databaseService.diagnostic.findMany({
      include: {
        disease: true
      }
    });
  }

  async findOne(id: number, user?: any) {
    try {
      const diagnostic = await this.databaseService.diagnostic.findUnique({
        where: { diagnosticId: id },
        include: {
          disease: true
        }
      });
      if (!diagnostic) {
        throw new NotFoundException('Any diagnostic with this id found');
      }
      this.logger.log(
        `User ${user.userId} get info about diagnostic ${diagnostic.diagnosticId}`,
      );
      const decryptedDiagnostic = this.decryptDiagnosticField(diagnostic);
      return decryptedDiagnostic;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findDiagnosticByConsultation(id: number, user?: any) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId: id },
      });
      if (!consultation) {
        throw new NotFoundException('Any consultation found with this id');
      }

      const diagnostics = await this.databaseService.diagnostic.findMany({
        where: { consultationId: id },
        include: {
          disease: true
        }
      });
      this.logger.log(
        `User ${user.userId} fetch all diagnostics of patient ${consultation.consultationId}`,
      );
      const decryptedDiagnostics = diagnostics.map((diagnostic) => {
        return this.decryptDiagnosticField(diagnostic);
      });
      return decryptedDiagnostics;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async update(
    id: number,
    updateDiagnosticDto: UpdateDiagnosticDto,
    user?: any,
  ) {
    try {
      const diagnostic = await this.databaseService.diagnostic.findUnique({
        where: { diagnosticId: id },
        include: {
          disease: true
        }
      });
      if (!diagnostic) {
        throw new NotFoundException('No diagnostic found with this id');
      }

      const encryptedDiagnostic =
        this.encryptDiagnosticField(updateDiagnosticDto);
      await this.databaseService.diagnostic.update({
        where: { diagnosticId: id },
        data: {
          ...encryptedDiagnostic,
        },        
      });
      this.logger.log(
        `User ${user.userId} update diagnostic ${diagnostic.diagnosticId}`,
      );
      return {
        message: 'Diagnostic update successfully',
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurred');
    }
  }

  async remove(id: number, user?: any) {
    try {
      const diagnostic = await this.databaseService.diagnostic.findUnique({
        where: { diagnosticId: id },
      });
      if (!diagnostic) {
        throw new NotFoundException('No diagnostic found with this id');
      }
      await this.databaseService.diagnostic.delete({
        where: { diagnosticId: id },
      });
      this.logger.log(`User ${user.userId} remove diagnostic ${id}`);
      return {
        message: `diagnostic ${id} remove successfully`,
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  encryptDiagnosticField(diagnostic: any) {
    if (diagnostic.status)
      diagnostic.status = this.encryptionService.encrypt(diagnostic.status);
    if (diagnostic.observation)
      diagnostic.observation = this.encryptionService.encrypt(
        diagnostic.observation,
      );
    return diagnostic;
  }

  decryptDiagnosticField(diagnostic: any) {
    if (diagnostic.status)
      diagnostic.status = this.encryptionService.decrypt(diagnostic.status);
    if (diagnostic.observation)
      diagnostic.observation = this.encryptionService.decrypt(
        diagnostic.observation,
      );
    return diagnostic;
  }
}
