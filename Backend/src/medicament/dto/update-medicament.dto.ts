import { PartialType } from '@nestjs/mapped-types';
import { CreateDrugDto } from './create-medicament.dto';

export class UpdateDrugDto extends PartialType(CreateDrugDto) {}
