import { Test, TestingModule } from '@nestjs/testing';
import { BiologicalAssessmentController } from './biological-assessment.controller';
import { BiologicalAssessmentService } from './biological-assessment.service';

describe('BiologicalAssessmentController', () => {
  let controller: BiologicalAssessmentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BiologicalAssessmentController],
      providers: [BiologicalAssessmentService],
    }).compile();

    controller = module.get<BiologicalAssessmentController>(
      BiologicalAssessmentController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
