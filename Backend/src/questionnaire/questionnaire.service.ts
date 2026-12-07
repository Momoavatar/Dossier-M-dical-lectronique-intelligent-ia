import { Injectable } from '@nestjs/common';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { DatabaseService } from 'src/database/database.service';
import { Logger, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class QuestionnaireService {
  constructor(private databaseService: DatabaseService) {}
  private readonly logger = new Logger(QuestionnaireService.name);

  async createQuestion(createQuestionDto: CreateQuestionDto, user: any) {
    try {
      const question = await this.databaseService.question.create({
        data: createQuestionDto,
      });
      this.logger.log(
        `User ${user.userId} create question ${question.questionId}`,
      );
      return question;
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

  async findOneQuestion(id: number, user: any) {
    try {
      const question = await this.databaseService.question.findUnique({
        where: {
          questionId: id,
        },
      });
      if (!question) {
        throw new HttpException(
          'No question found with this id',
          HttpStatus.NOT_FOUND,
        );
      }
      this.logger.log(`User ${user.userId} get info about question ${id}`);
      return question;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error);
        throw error;
      }
      throw new HttpException(
        'An error occurs',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findAllQuestions(user: any, type?: string) {
    try {
      let questions;
      // this condition below help us retrive all the questions for configuration needs
      if (type === 'all') {
        questions = await this.databaseService.question.findMany();
      } else {
        questions = await this.databaseService.question.findMany({
          where: {
            isActive: true,
          },
        });
      }

      this.logger.log(`User ${user.userId} fetch all questions`);
      return questions;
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

  async updateQuestion(
    id: number,
    updateQuestionDto: UpdateQuestionDto,
    user: any,
  ) {
    try {
      const question = await this.databaseService.question.findUnique({
        where: { questionId: id },
      });
      if (!question) {
        throw new HttpException(
          'No question found with this id',
          HttpStatus.NOT_FOUND,
        );
      }
      const updatedQuestion = await this.databaseService.question.update({
        where: { questionId: id },
        data: updateQuestionDto,
      });
      this.logger.log(
        `User ${user.userId} update question ${question.questionId}`,
      );
      return updatedQuestion;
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

  async toggleQuestionStatus(id: number, user: any) {
    try {
      const question = await this.databaseService.question.findUnique({
        where: { questionId: id },
      });
      if (!question) {
        throw new HttpException(
          'No question with this id',
          HttpStatus.NOT_FOUND,
        );
      }
      const currentStatus = question.isActive;
      const updatedQuestion = await this.databaseService.question.update({
        where: { questionId: id },
        data: {
          ...question,
          isActive: !currentStatus,
        },
      });
      return updatedQuestion;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        'An error occurs',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
