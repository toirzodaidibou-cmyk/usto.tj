import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class RegisterMasterDto {
  @ApiProperty({ example: 'Рустам', description: 'First name (required)' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Алиев', description: 'Last name (required)' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '+992 90 123 4567', description: 'Phone number (required, used for login)' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Электрик', description: 'Profession / category (required)' })
  @IsString()
  @IsNotEmpty()
  profession: string;

  @ApiProperty({ example: '5', description: 'Years of experience (required)' })
  @IsString()
  @IsNotEmpty()
  experience: string;

  @ApiProperty({ example: 'Душанбе', description: 'City (required)' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'Passport/ID photo URL (REQUIRED for verification)', example: 'http://localhost:5000/uploads/passports/passport-123.jpg' })
  @IsString()
  @IsNotEmpty({ message: 'Passport photo is required for master registration' })
  passportPhoto: string;

  @ApiPropertyOptional({ description: 'Avatar / profile image URL (optional)' })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiPropertyOptional({ description: 'Selfie with passport URL (optional, speeds up verification)' })
  @IsString()
  @IsOptional()
  selfiePhoto?: string;

  @ApiPropertyOptional({ description: 'Street address (optional)' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Instagram handle (optional)' })
  @IsString()
  @IsOptional()
  instagram?: string;

  @ApiPropertyOptional({ description: 'Telegram handle (optional)' })
  @IsString()
  @IsOptional()
  telegram?: string;

  @ApiPropertyOptional({ description: 'WhatsApp number (optional)' })
  @IsString()
  @IsOptional()
  whatsapp?: string;
}
