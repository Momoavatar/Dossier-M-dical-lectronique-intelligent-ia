import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Req,
  Param,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { QuestionnaireService } from './questionnaire.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { JwtGuard } from 'src/authentication/guards/jwt.guard';
import { PermissionsGuard } from 'src/authentication/guards/permissions.guard';
import { Permissions } from 'src/authentication/decorators/permission.decorator';
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';

@UseGuards(JwtGuard, PermissionsGuard, ThrottlerGuard)
@Controller('questionnaire')
export class QuestionnaireController {
  constructor(private readonly questionnaireService: QuestionnaireService) {}

  @Permissions('create_consultation')
  @Post('/question')
  @HttpCode(HttpStatus.CREATED)
  createQuestion(@Body() createQuestionDto: CreateQuestionDto, @Req() request) {
    return this.questionnaireService.createQuestion(
      createQuestionDto,
      request.user,
    );
  }

  @SkipThrottle()
  @Permissions('view_consultation_details')
  @Get('/question')
  findAll(@Query('type') type, @Req() request) {
    return this.questionnaireService.findAllQuestions(request.user, type);
  }

  @SkipThrottle()
  @Permissions('view_consultation_details')
  @Get('/question/:id')
  findOne(@Param('id') id, @Req() request) {
    return this.questionnaireService.findOneQuestion(+id, request.user);
  }

  @Permissions('update_consultation')
  @Patch('/question/:id')
  update(
    @Param('id') id: string,
    @Body() updateQuestionDto: UpdateQuestionDto,
    @Req() request,
  ) {
    return this.questionnaireService.updateQuestion(
      +id,
      updateQuestionDto,
      request.user,
    );
  }

  @Permissions('update_consultation')
  @Post('/question/toggle-status/:id')
  toggleQuestionStatus(@Param('id') id: string, @Req() request) {
    return this.questionnaireService.toggleQuestionStatus(+id, request.user);
  }
}
