import { Test, TestingModule } from '@nestjs/testing';
import { UploadModuleService } from './upload-module.service';

describe('UploadModuleService', () => {
  let service: UploadModuleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UploadModuleService],
    }).compile();

    service = module.get<UploadModuleService>(UploadModuleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
