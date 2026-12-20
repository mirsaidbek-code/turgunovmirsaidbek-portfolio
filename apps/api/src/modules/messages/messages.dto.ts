import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { MessageStatus } from '@prisma/client';

export class CreateMessageDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(120)
  contact!: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  subject?: string;

  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  body!: string;

  // Anti-spam honeypot field — must remain empty
  @IsOptional()
  @IsString()
  @MaxLength(100)
  website?: string;
}

export class UpdateMessageStatusDto {
  @IsEnum(MessageStatus)
  status!: MessageStatus;
}
