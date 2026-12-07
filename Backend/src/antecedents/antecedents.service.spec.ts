import { Test, TestingModule } from '@nestjs/testing';
import { AntecedentsService } from './antecedents.service';

describe('AntecedentsService', () => {
  let service: AntecedentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AntecedentsService],
    }).compile();

    service = module.get<AntecedentsService>(AntecedentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
