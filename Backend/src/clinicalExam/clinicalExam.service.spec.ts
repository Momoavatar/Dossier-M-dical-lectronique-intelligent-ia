import { Test, TestingModule } from '@nestjs/testing';
import { ClinicalExamService } from './clinicalExam.service';

describe('ClinicalExamService', () => {
  let service: ClinicalExamService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClinicalExamService],
    }).compile();

    service = module.get<ClinicalExamService>(ClinicalExamService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
