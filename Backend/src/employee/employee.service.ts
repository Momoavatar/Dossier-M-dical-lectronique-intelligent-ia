import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { MedicalFileService } from 'src/dossier-medical/medicalFile.service';
import { capitalise } from 'src/utils/common';

@Injectable()
export class EmployeeService {
  constructor(
    private databaseService: DatabaseService,
    private dossierMedicalService: MedicalFileService,
  ) {}
  private readonly logger = new Logger(EmployeeService.name);

  async create(createEmployeeDto: CreateEmployeeDto, user?: any) {
    try {
      //verifier si un employee avec email identique existe dans la base de donnees
      const existingEmployeeByEmail =
        await this.databaseService.employee.findUnique({
          where: { email: createEmployeeDto.email },
        });

      if (existingEmployeeByEmail) {
        throw new ConflictException(
          `Un employé avec l'email ${createEmployeeDto.email} existe déjà`,
        );
      }

      // Vérifier si un employé avec le même numéro de téléphone existe déjà
      const existingEmployeeByTel =
        await this.databaseService.employee.findUnique({
          where: { telNumber: createEmployeeDto.telNumber },
        });

      if (existingEmployeeByTel) {
        throw new ConflictException(
          `Un employé avec le numéro de téléphone ${createEmployeeDto.telNumber} existe déjà`,
        );
      }
      // creation de l'employee
      const employee = await this.databaseService.employee.create({
        data: {
          ...createEmployeeDto,
          employeename: capitalise(createEmployeeDto.employeename),
          pregnancyStatus: createEmployeeDto.pregnancyStatus ?? false,
          type: createEmployeeDto.type ?? 'TITULAIRE',
        },
      });

      const employeeObject = {
        patientNumberId: employee.patientNumberId,
        lastVisitDateAt: new Date().toISOString(),
      };
      const dossier = await this.dossierMedicalService.create(employeeObject);
      this.logger.log(
        `User ${user.userId} create new employee ${employee.patientNumberId} with the new file ${dossier.medicalFile}`,
      );
      return {
        message: 'employee created successfully',
        employee,
        dossier,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const field = error.meta?.target as string[];
          this.logger.error(`Error cause by: ${error}`);
          throw new ConflictException(
            `Un employé avec cet ${field?.includes('email') ? 'email' : 'numéro de téléphone'} existe déjà`,
          );
        }
      }
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async findAll() {
    try {
      return await this.databaseService.employee.findMany({
        select: {
          patientNumberId: true,
          employeefirstname: true,
          employeename: true,
          birthday: true,
          birthplace: true,
          email: true,
          home: true,
          telNumber: true,
          sexe: true,
          bloodtype: true,
          poste: true,
          department: true,
          pregnancyStatus: true,
          status: true,
          type: true,
          createdAt: true,
          updatedAt: true,
          MedicalFile: {
            select: {
              medicalFileId: true,
              lastVisitDateAt: true,
            },
            orderBy: {
              lastVisitDateAt: 'desc',
            },
          },
        },
        orderBy: {
          patientNumberId: 'asc',
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number, user?: any) {
    try {
      const employee = await this.databaseService.employee.findUnique({
        where: { patientNumberId: id },
        include: {
          MedicalFile: {
            select: {
              lastVisitDateAt: true,
            },
          },
        },
      });

      if (!employee) {
        throw new NotFoundException(`Employé avec l'ID ${id} non trouvé`);
      }
      this.logger.log(
        `User ${user.userId} get info about employee ${employee.patientNumberId}`,
      );
      return employee;
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async update(id: number, updateEmployeeDto: UpdateEmployeeDto, user?: any) {
    try {
      // Vérifier si l'employé existe
      await this.findOne(id, user);

      const updatedEmployee = await this.databaseService.employee.update({
        where: { patientNumberId: id },
        data: updateEmployeeDto,
        select: {
          patientNumberId: true,
          employeefirstname: true,
          employeename: true,
          birthday: true,
          birthplace: true,
          email: true,
          home: true,
          telNumber: true,
          sexe: true,
          bloodtype: true,
          poste: true,
          department: true,
          pregnancyStatus: true,
          type: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      this.logger.log(`User ${user.userId} update the employee ${id}`);
      return updatedEmployee;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          const field = error.meta?.target as string[];
          this.logger.error(`Error cause by: ${error}`);
          throw new ConflictException(
            `Un employé avec cet ${field?.includes('email') ? 'email' : 'numéro de téléphone'} existe déjà`,
          );
        }
      }
      this.logger.error(`Error cause by: ${error}`);
      throw error;
    }
  }

  async toggleStatus(id: number, user?: any) {
    const employee = await this.databaseService.employee.findUnique({
      where: { patientNumberId: id },
    });
    if (!employee) {
      throw new NotFoundException(`Employé avec l'ID ${id} non trouvé`);
    }

    if (employee) {
      employee.status = !employee.status;
      await this.databaseService.employee.update({
        where: { patientNumberId: id },
        data: employee,
      });
      this.logger.log(`User ${user.userId} change status of employee ${id}`);

      return {
        message: `le status de l'employé ${id} est modifié avec succès`,
      };
    }
  }
  catch(error) {
    this.logger.error(`Error cause by: ${error}`);
    throw error;
  }
}
