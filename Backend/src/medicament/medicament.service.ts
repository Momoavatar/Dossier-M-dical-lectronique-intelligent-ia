import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
  Logger,
} from '@nestjs/common';
import { CreateDrugDto } from './dto/create-medicament.dto';
import { UpdateDrugDto } from './dto/update-medicament.dto';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class MedicamentService {
  constructor(private databaseService: DatabaseService) {}
  private readonly logger = new Logger(MedicamentService.name);

  async create(createDrugDto: CreateDrugDto, user: any) {
    try {
      const prescriptionId = createDrugDto.prescriptionId;
      const prescription = await this.databaseService.prescription.findUnique({
        where: { prescriptionId },
      });
      if (!prescription) {
        throw new NotFoundException('No prescription found with this id');
      }

      const drug = await this.databaseService.drug.create({
        data: createDrugDto,
        select: {
          drugName: true,
          dosage: true,
          treatmentDuration: true,
          prescription: {
            select: {
              prescriptionId: true,
            },
          },
        },
      });

      this.logger.log(`User ${user.userId} add drug ${drug.drugName} to presciption ${prescriptionId}`);
      return { drug };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  findAll() {
    return this.databaseService.drug.findMany();
  }

  async findOne(id: number) {
    try {
      const drug = await this.databaseService.drug.findUnique({
        where: { drugId: id },
      });
      if (!drug) {
        throw new NotFoundException('Any drug with this id found');
      }
      return { drug };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findByPrescription(id: number) {
    try {
      const presciption = await this.databaseService.prescription.findUnique({
        where: { prescriptionId: id },
      });

      if (!presciption) {
        throw new NotFoundException('Any prescription found with this id');
      }

      const drug = await this.databaseService.drug.findMany({
        where: { prescriptionId: id },
      });

      return drug;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async update(id: number, updateDrugDto: UpdateDrugDto, user: any) {
    try {
      const drug = await this.databaseService.drug.findUnique({
        where: { drugId: id },
      });
      if (!drug) {
        throw new NotFoundException('No drug found with this id');
      }
      const updateData: any = { ...updateDrugDto };

      await this.databaseService.drug.update({
        where: { drugId: id },
        data: updateData,
      });

      this.logger.log(`User ${user.userId} updated drug ${id}`);

      return {
        message: 'Drug update successfully',
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurred');
    }
  }

  async delete(id: number, user: any) {
    try {
      const drug = await this.databaseService.drug.findUnique({
        where: { drugId: id },
      });
      if (!drug) {
        throw new NotFoundException('No drug found with this id');
      }
      await this.databaseService.drug.delete({
        where: { drugId: id },
      });
      this.logger.log(`User ${user.userId} delete drug ${id}`);

      return {
        message: `drug ${id} remove successfully`,
        statusCode: 200,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async searchMedication(search: string){
    try{
      if(search){
        return this.databaseService.medication.findMany({
          where: {
            OR: [
              { code: { contains: search, mode: 'insensitive' } },
              { name: { contains: search, mode: 'insensitive' } },
            ],
          },
          take: 20,
        });
      }        

      return this.databaseService.medication.findMany({
        take: 50
      })
    }catch(error){
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findOneMedication (id: number){
    try{
      const medication = await this.databaseService.medication.findUnique({
        where:{
          id
        }
      })

      if(!medication){
        throw new NotFoundException('No medication found with this id')
      }
      return medication;
    }catch(error){
      if( error instanceof HttpException){
        throw error;
      }
      throw new InternalServerErrorException('An error occurs');
    }
  }
}
