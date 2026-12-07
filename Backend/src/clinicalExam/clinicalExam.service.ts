import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateClinicalExamDto } from './dto/create-clinicalExam.dto';
import { UpdateClinicalExamDto } from './dto/update-clinicalExam.dto';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class ClinicalExamService {
  constructor(private databaseService: DatabaseService) {}
  private readonly logger = new Logger(ClinicalExamService.name);

  async create(createClinicalExamDto: CreateClinicalExamDto, user?: any) {
    try {
      const consultationId = createClinicalExamDto.consultationId;
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId },
      });
      if (!consultation) {
        throw new NotFoundException('No consultation found with this id');
      }
      const clinicalExam =
        await this.databaseService.clinicalExamination.create({
          data: {
            physicalExams: createClinicalExamDto.physicalExams,
            conclusions: createClinicalExamDto.conclusions,
            consultationId: createClinicalExamDto.consultationId,
            answers: {
              create: createClinicalExamDto.answers.map((ans) => ({
                questionId: ans.questionId,
                clinicalExaminationId: ans.clinicalExaminationId,
                response: ans.response,
              })),
            },
          },
          include: {
            answers: true,
          },
        });
      this.logger.log(
        `User ${user.userId} create a clinical exam ${clinicalExam.clinicalExaminationId} for patient ${consultation.patientNumberId}`,
      );
      return { clinicalExam };
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);
        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  findAll() {
    return this.databaseService.clinicalExamination.findMany();
  }

  async findOne(id: number, user?: any) {
    try {
      const clinicalExam =
        await this.databaseService.clinicalExamination.findUnique({
          where: { clinicalExaminationId: id },
          include: {
            answers: {
              include: {
                question: true,
              },
            },
          },
        });
      if (!clinicalExam) {
        throw new NotFoundException('Any paraclinical exam with this id found');
      }
      this.logger.log(
        `User ${user.userId} get info about clinical exam ${clinicalExam.clinicalExaminationId}`,
      );
      return clinicalExam;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.error(`Error cause by: ${error}`);

        throw error;
      }
      this.logger.error(`Error cause by: ${error}`);
      throw new InternalServerErrorException('An error occurs');
    }
  }

  async findByConsultation(id: number, user?: any) {
    try {
      const consultation = await this.databaseService.consultation.findUnique({
        where: { consultationId: id },
      });
      if (!consultation) {
        throw new NotFoundException('No consultation found with this id');
      }
      const clinicalExams =
        await this.databaseService.clinicalExamination.findMany({
          where: { consultationId: id },
          include: {
            answers: {
              include: {
                question: true,
              },
            },
          },
        });
      this.logger.log(
        `User ${user.userId} fetch the clinical exams of patient ${consultation.patientNumberId}`,
      );

      return clinicalExams;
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
    updateClinicalExamDto: UpdateClinicalExamDto,
    user?: any,
  ) {
    try {
      const clinicalExam =
        await this.databaseService.clinicalExamination.findUnique({
          where: { clinicalExaminationId: id },
          include: { answers: true },
        });
      if (!clinicalExam) {
        throw new NotFoundException('No paraclinical exam found with this id');
      }
      // Récupérer les IDs des réponses envoyées par le frontend
      const incomingAnswerIds =
        updateClinicalExamDto.answers
          ?.filter((ans) => ans.answerId)
          .map((ans) => ans.answerId) || [];

      // Identifier les réponses à supprimer (celles qui existent en DB)
      const answersToDelete = clinicalExam.answers
        .filter((ans) => !incomingAnswerIds.includes(ans.answerId))
        .map((ans) => ans.answerId);

      // Supprimer les réponses qui ne sont plus présentes
      if (answersToDelete.length > 0) {
        await this.databaseService.answer.deleteMany({
          where: {
            answerId: { in: answersToDelete },
          },
        });
      }

      await this.databaseService.clinicalExamination.update({
        where: { clinicalExaminationId: id },
        data: {
          physicalExams: updateClinicalExamDto.physicalExams,
          conclusions: updateClinicalExamDto.conclusions,
          answers: {
            upsert: updateClinicalExamDto.answers?.map((ans) => ({
              where: { answerId: ans.answerId || 0 }, // existing answerId or 0 to force create
              update: { response: ans.response },
              create: {
                questionId: ans.questionId,
                response: ans.response,
              },
            })),
          },
        },
        include: { answers: true },
      });

      this.logger.log(`User ${user.userId} update the clinical exam ${id}`);
      return {
        message: 'clinical exam update successfully',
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
      const clinicalExam =
        await this.databaseService.clinicalExamination.findUnique({
          where: { clinicalExaminationId: id },
        });
      if (!clinicalExam) {
        throw new NotFoundException('No clinical exam found with this id');
      }
      await this.databaseService.clinicalExamination.delete({
        where: { clinicalExaminationId: id },
      });
      this.logger.log(
        `User ${user.userId} deleted the clinical exam ${clinicalExam.clinicalExaminationId}`,
      );
      return {
        message: 'clinical exam deleted successfully',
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
}
