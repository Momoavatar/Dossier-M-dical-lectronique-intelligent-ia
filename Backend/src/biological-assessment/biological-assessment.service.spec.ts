import { Test, TestingModule } from '@nestjs/testing';
import { BiologicalAssessmentService } from './biological-assessment.service';

describe('BiologicalAssessmentService', () => {
  let service: BiologicalAssessmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BiologicalAssessmentService],
    }).compile();

    service = module.get<BiologicalAssessmentService>(
      BiologicalAssessmentService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
