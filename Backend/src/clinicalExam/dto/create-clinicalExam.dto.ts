import { IsNotEmpty, IsInt, IsString } from 'class-validator';
import { CreateAnswerDto } from 'src/questionnaire/dto/create-answer.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClinicalExamDto {
  @ApiProperty({ example: 'Normal physical exam' })
  @IsString()
  @IsNotEmpty()
  physicalExams: string;

  @ApiProperty({ example: 'No abnormalities found' })
  @IsString()
  @IsNotEmpty()
  conclusions: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  consultationId: number;

  @ApiProperty({
    type: [CreateAnswerDto],
    example: [{ questionId: 1, response: 'Yes' }],
  })
  @IsNotEmpty({ each: true })
  answers: CreateAnswerDto[];
}
