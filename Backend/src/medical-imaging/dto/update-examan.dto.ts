import { PartialType } from '@nestjs/swagger';
import { CreateExamanDto } from './create-examan.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateExamanDto extends PartialType(CreateExamanDto) {}
