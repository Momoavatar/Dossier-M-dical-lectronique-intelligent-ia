import { Test, TestingModule } from '@nestjs/testing';
import { AntecedentsController } from './antecedents.controller';

describe('AntecedentsController', () => {
  let controller: AntecedentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AntecedentsController],
    }).compile();

    controller = module.get<AntecedentsController>(AntecedentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
