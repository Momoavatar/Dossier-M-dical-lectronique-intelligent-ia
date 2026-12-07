import { PartialType } from '@nestjs/mapped-types';
import { CreateConstantTypeDto } from './create-constantType.dto';

export class UpdateConstantTypeDto extends PartialType(CreateConstantTypeDto) {}
