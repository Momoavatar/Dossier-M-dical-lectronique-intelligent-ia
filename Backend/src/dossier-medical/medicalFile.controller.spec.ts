import { Test, TestingModule } from '@nestjs/testing';
import { MedicalFileController } from './medicalFile.controller';

describe('DossierMedicalController', () => {
  let controller: MedicalFileController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicalFileController],
    }).compile();

    controller = module.get<MedicalFileController>(MedicalFileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
