import { IsString, IsNumber, IsBoolean, IsOptional, IsLatitude, IsLongitude } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
    @ApiProperty()
    @IsString()
    label: string;

    @ApiProperty()
    @IsString()
    street: string;

    @ApiProperty()
    @IsString()
    city: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    state?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    zipCode?: string;

    @ApiPropertyOptional({ default: 'Egypt' })
    @IsOptional()
    @IsString()
    country?: string;

    @ApiProperty()
    @IsLatitude()
    lat: number;

    @ApiProperty()
    @IsLongitude()
    lng: number;

    @ApiPropertyOptional({ default: false })
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}
