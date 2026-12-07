import { IsOptional, IsInt, Min, Max } from "class-validator";
import { Transform } from 'class-transformer';

export class CreateReportDto {
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsInt()
    @Min(1)
    @Max(12)
    month?: number;

    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsInt()
    @Min(2020)
    year?: number;
}
