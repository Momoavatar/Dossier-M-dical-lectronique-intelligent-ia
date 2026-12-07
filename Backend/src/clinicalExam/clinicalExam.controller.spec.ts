import { Test, TestingModule } from '@nestjs/testing';
import { ClinicalExamController } from './clinicalExam.controller';

describe('ClinicalExamController', () => {
  let controller: ClinicalExamController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClinicalExamController],
    }).compile();

    controller = module.get<ClinicalExamController>(ClinicalExamController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
