import { Test, TestingModule } from '@nestjs/testing';
import { UploadModuleController } from './upload-module.controller';

describe('UploadModuleController', () => {
  let controller: UploadModuleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadModuleController],
    }).compile();

    controller = module.get<UploadModuleController>(UploadModuleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
