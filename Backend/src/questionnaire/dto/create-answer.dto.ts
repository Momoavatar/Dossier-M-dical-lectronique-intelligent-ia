import { ApiProperty } from '@nestjs/swagger';

export class CreateAnswerDto {
  @ApiProperty({ example: 1, required: false })
  answerId?: number;

  @ApiProperty({ example: 1 })
  questionId: number;

  @ApiProperty({ example: 1 })
  clinicalExaminationId: number;

  @ApiProperty({ example: 'Yes' })
  response: string; // Si réponse libre (text, number…)
}
