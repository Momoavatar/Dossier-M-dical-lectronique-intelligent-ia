import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { CreateConstantDto } from './dto/create-constant.dto';
import { UpdateConstantDto } from './dto/update-constant.dto';
import { DatabaseService } from 'src/database/database.service';
import { CreateConstantTypeDto } from './dto/create-constantType.dto';

@Injectable()
export class ConstantService {
  constructor(private readonly databaseService: DatabaseService) {}
  private readonly logger = new Logger(ConstantService.name);

  async create(createConstantDto: CreateConstantDto, user?: any) {
    try {
      const consultationId = createConstantDto.consultationId;
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId },
      });

      if (!consultation)
        throw new NotFoundException('No consultation found with this id');

      // verify if the constantType exists

      const constantType = await this.databaseService.constantType.findUnique({
        where: {
          constantTypeId: createConstantDto.constantTypeId,
        },
      });

      if (!constantType || !constantType.isActive) {
        throw new NotFoundException('Constant type not found or inactive');
      }

      const { type, minValue, maxValue } = constantType;
      const value = createConstantDto.value;

      switch (type) {
        case 'number':
          const num = Number(value);
          if (isNaN(num))
            throw new BadRequestException('Value must be numeric');
          if (minValue !== null && num < minValue)
            throw new BadRequestException(`Value below minimum (${minValue})`);
          if (maxValue !== null && num > maxValue)
            throw new BadRequestException(`Value above maximum (${maxValue})`);
          break;

        case 'boolean':
          if (value !== 'true' && value !== 'false') {
            throw new BadRequestException("Value must be 'true' or 'false'");
          }
          break;

        case 'text':
          if (!value || value.trim() === '') {
            throw new BadRequestException('Text value cannot be empty');
          }
          break;
      }

      const constant = await this.databaseService.constant.create({
        data: { ...createConstantDto, date: new Date().toISOString() },
      });
      this.logger.log(
        `User ${user.userId} create constant record ${constant.constantId} for patient ${consultation.patientNumberId}`,
      );
      return { constant };
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findAllByExamination(consultationId: number, user?: any) {
    try {
      if (!consultationId) throw new BadRequestException('Try again!');

      const constants = await this.databaseService.constant.findMany({
        where: { consultationId },
        include: {
          constantType: true,
        },
      });
      this.logger.log(
        `User ${user.userId} fetch all constant of consultation ${consultationId}`,
      );
      return constants;
    } catch (error) {
      this.logger.error(`Error cause by: ${error}`);
      if (error instanceof BadRequestException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findOne(id: number, user?: any) {
    try {
      const constant = await this.databaseService.constant.findUnique({
        where: { constantId: id },
        include: {
          constantType: true,
        },
      });
      if (!constant) {
        throw new NotFoundException('No constant record found with this id');
      }
      this.logger.log(
        `User ${user.userId} get info about constant record ${constant.constantId}`,
      );
      return constant;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async update(id: number, updateConstantDto: UpdateConstantDto, user?: any) {
    try {
      // Vérifier que la constante existe
      const existingConstant = await this.databaseService.constant.findUnique({
        where: { constantId: id },
      });

      if (!existingConstant) {
        throw new NotFoundException('No constant found with this id');
      }

      // Vérifier que la consultation existe si elle est fournie
      if (updateConstantDto.consultationId) {
        const consultation = await this.databaseService.consultation.findUnique(
          {
            where: { consultationId: updateConstantDto.consultationId },
          },
        );
        if (!consultation) {
          throw new NotFoundException('No consultation found with this id');
        }
      }

      await this.databaseService.constant.update({
        where: { constantId: id },
        data: updateConstantDto,
      });

      this.logger.log(`User ${user.userId} update constant record ${id}`);
      return {
        message: 'Constant updated successfully',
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

  async remove(id: number, user?: any) {
    try {
      await this.databaseService.constant.delete({ where: { constantId: id } });
      this.logger.log(`User ${user.userId} remove constant record ${id}`);
      return {
        message: 'The constant was deleted successfully',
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

  async createConstantType(
    createConstantTypeDto: CreateConstantTypeDto,
    user?: any,
  ) {
    try {
      // Check if a constant type with the same name already exists
      const existingConstantType =
        await this.databaseService.constantType.findFirst({
          where: {
            name: createConstantTypeDto.name,
          },
        });

      if (existingConstantType) {
        throw new BadRequestException(
          `Constant type with name '${createConstantTypeDto.name}' already exists`,
        );
      }

      const constantType = await this.databaseService.constantType.create({
        data: createConstantTypeDto,
      });

      this.logger.log(
        `User ${user?.userId || 'unknown'} created constant type ${
          constantType.constantTypeId
        }`,
      );
      return {
        message: 'Constant type created successfully',
        constantType,
        status_code: 201,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        this.logger.error(`Error caused by: ${error.message}`);
        throw error;
      }
      this.logger.error(`Error caused by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findAllConstantTypes(user: any, type?: string) {
    try {
      let constantTypes;
      if (type === 'all') {
        constantTypes = await this.databaseService.constantType.findMany();
      } else {
        constantTypes = await this.databaseService.constantType.findMany({
          where: {
            isActive: true,
          },
        });
      }

      return constantTypes;
    } catch (error) {
      this.logger.error(`Error caused by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async findOneConstantType(id: string) {
    try {
      const constantType = await this.databaseService.constantType.findUnique({
        where: { constantTypeId: id },
      });

      if (!constantType) {
        throw new NotFoundException(`Constant type with ID ${id} not found`);
      }

      return constantType;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error caused by: ${error.message}`);
        throw error;
      }
      this.logger.error(`Error caused by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async updateConstantType(id: string, updateConstantTypeDto: any, user?: any) {
    try {
      // Check if the constant type exists
      const existingConstantType =
        await this.databaseService.constantType.findUnique({
          where: { constantTypeId: id },
        });

      if (!existingConstantType) {
        throw new NotFoundException(`Constant type with ID ${id} not found`);
      }

      // Check for duplicate name if name is being updated
      if (updateConstantTypeDto.name) {
        const constantTypeWithName =
          await this.databaseService.constantType.findFirst({
            where: {
              name: updateConstantTypeDto.name,
              constantTypeId: { not: id },
            },
          });

        if (constantTypeWithName) {
          throw new BadRequestException(
            `Constant type with name '${updateConstantTypeDto.name}' already exists`,
          );
        }
      }

      const updatedConstantType =
        await this.databaseService.constantType.update({
          where: { constantTypeId: id },
          data: updateConstantTypeDto,
        });

      this.logger.log(
        `User ${user?.userId || 'unknown'} updated constant type ${id}`,
      );
      return updatedConstantType;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        this.logger.error(`Error caused by: ${error.message}`);
        throw error;
      }
      this.logger.error(`Error caused by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }

  async toggleConstantTypeStatus(id: string, user?: any) {
    try {
      // Check if the constant type exists before attempting to toggle status
      const existingConstantType =
        await this.databaseService.constantType.findUnique({
          where: { constantTypeId: id },
        });

      if (!existingConstantType) {
        throw new NotFoundException(`Constant type with ID ${id} not found`);
      }

      const newStatus = !existingConstantType.isActive;

      await this.databaseService.constantType.update({
        where: { constantTypeId: id },
        data: {
          isActive: newStatus,
        },
      });

      this.logger.log(
        `User ${user?.userId || 'unknown'} ${newStatus ? 'activated' : 'deactivated'} constant type ${id}`,
      );
      return {
        message: `Constant type ${newStatus ? 'activated' : 'deactivated'} successfully`,
        status_code: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error caused by: ${error.message}`);
        throw error;
      }
      this.logger.error(`Error caused by: ${error}`);
      throw new InternalServerErrorException('An internal error occurs');
    }
  }
}
