import { Test, TestingModule } from '@nestjs/testing';
import { MedicalCertificateController } from './medical-certificate.controller';

describe('MedicalCertificateController', () => {
  let controller: MedicalCertificateController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicalCertificateController],
    }).compile();

    controller = module.get<MedicalCertificateController>(
      MedicalCertificateController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
