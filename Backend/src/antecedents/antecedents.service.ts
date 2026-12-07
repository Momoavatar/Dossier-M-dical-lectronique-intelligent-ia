// medical-history.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMedicalHistoryDto } from './dto/create-medicalfilehistory-dto';
import { UpdateMedicalHistoryDto } from './dto/update-medicalfilehistory-dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class MedicalHistoryService {
  constructor(private databaseService: DatabaseService) {}

  async create(createMedicalHistoryDto: CreateMedicalHistoryDto) {
    try {
      // Vérifier si le dossier médical existe
      const existingMedicalFile =
        await this.databaseService.medicalFile.findUnique({
          where: { medicalFileId: createMedicalHistoryDto.medicalFileId },
        });

      if (!existingMedicalFile) {
        throw new NotFoundException(
          `No medical file found with id ${createMedicalHistoryDto.medicalFileId}`,
        );
      }

      const medicalHistory = await this.databaseService.medicalHistory.create({
        data: {
          medicalFileId: createMedicalHistoryDto.medicalFileId,
          type: createMedicalHistoryDto.type,
          name: createMedicalHistoryDto.name,
          description: createMedicalHistoryDto.description,
          dateAntecedents: createMedicalHistoryDto.dateAntecedents
            ? new Date(createMedicalHistoryDto.dateAntecedents)
            : null,
          treatments: createMedicalHistoryDto.treatments,
        },
        select: {
          medicalHistoryId: true,
          medicalFileId: true,
          type: true,
          name: true,
          description: true,
          dateAntecedents: true,
          treatments: true,
          createdAt: true,
          updatedAt: true,
          medicalFile: {
            select: {
              employee: {
                select: {
                  employeefirstname: true,
                  employeename: true,
                  patientNumberId: true,
                },
              },
            },
          },
        },
      });

      return {
        message: 'Medical history created successfully',
        medicalHistory,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new NotFoundException(
            `No medical file found with id ${createMedicalHistoryDto.medicalFileId}`,
          );
        }
      }
      throw error;
    }
  }

  async findAll() {
    try {
      return await this.databaseService.medicalHistory.findMany({
        select: {
          medicalHistoryId: true,
          medicalFileId: true,
          type: true,
          name: true,
          description: true,
          dateAntecedents: true,
          treatments: true,
          createdAt: true,
          updatedAt: true,
          medicalFile: {
            select: {
              employee: {
                select: {
                  employeefirstname: true,
                  employeename: true,
                  patientNumberId: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number) {
    try {
      const medicalHistory =
        await this.databaseService.medicalHistory.findUnique({
          where: { medicalHistoryId: id },
          include: {
            medicalFile: {
              select: {
                employee: {
                  select: {
                    employeefirstname: true,
                    employeename: true,
                    patientNumberId: true,
                    sexe: true,
                    poste: true,
                    department: true,
                  },
                },
              },
            },
          },
        });

      if (!medicalHistory) {
        throw new NotFoundException(`Medical history with id ${id} not found`);
      }

      return medicalHistory;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'An error occurs while fetching medical history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findByMedicalFile(medicalFileId: number) {
    try {
      // Vérifier si le dossier médical existe
      const existingMedicalFile =
        await this.databaseService.medicalFile.findUnique({
          where: { medicalFileId },
        });

      if (!existingMedicalFile) {
        throw new NotFoundException(
          `No medical file found with id ${medicalFileId}`,
        );
      }

      return await this.databaseService.medicalHistory.findMany({
        where: { medicalFileId },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'An error occurs while fetching medical histories for medical file',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async update(id: number, updateMedicalHistoryDto: UpdateMedicalHistoryDto) {
    try {
      const foundMedicalHistory =
        await this.databaseService.medicalHistory.findUnique({
          where: { medicalHistoryId: id },
        });

      if (!foundMedicalHistory) {
        throw new NotFoundException(`Medical history with id ${id} not found`);
      }

      const updateData: any = { ...updateMedicalHistoryDto };

      // Convertir la date si présente
      if (updateMedicalHistoryDto.dateAntecedents) {
        updateData.dateAntecedents = new Date(
          updateMedicalHistoryDto.dateAntecedents,
        );
      }

      await this.databaseService.medicalHistory.update({
        where: { medicalHistoryId: id },
        data: updateData,
      });

      return {
        message: `Medical history #${id} updated successfully`,
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'An error occurs while updating medical history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async delete(id: number) {
    try {
      const foundMedicalHistory =
        await this.databaseService.medicalHistory.findUnique({
          where: { medicalHistoryId: id },
        });

      if (!foundMedicalHistory) {
        throw new NotFoundException(`Medical history with id ${id} not found`);
      }

      await this.databaseService.medicalHistory.delete({
        where: { medicalHistoryId: id },
      });

      return {
        message: `Medical history #${id} deleted successfully`,
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'An error occurs during deletion',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
