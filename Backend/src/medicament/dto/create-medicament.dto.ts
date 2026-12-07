import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CreateDrugDto {
  @IsInt()
  @IsNotEmpty()
  prescriptionId: number;

  @IsString()
  @IsNotEmpty()
  drugName: string;

  @IsString()
  @IsNotEmpty()
  dosage: string;

  @IsInt()
  @IsNotEmpty()
  treatmentDuration: number;
}
