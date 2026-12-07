import { PartialType } from '@nestjs/mapped-types';
import { CreateOrdonnanceDto } from './create-ordonnance.dto';

export class UpdateOrdonnanceDto extends PartialType(CreateOrdonnanceDto) {}
