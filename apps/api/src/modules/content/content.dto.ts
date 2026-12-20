import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ContactType, TechIconType, ThemeMode } from '@prisma/client';
import { LocalizedTextDto } from '../../common/dto/common.dto';

export class UpdateProfileDto {
  @IsOptional() @IsString() brandName?: string;
  @IsOptional() @IsString() logoUrl?: string | null;
  @IsOptional() @IsString() fullName?: string;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
  @IsOptional() @IsString() portraitUrl?: string | null;
  @IsOptional() @IsString() cvUrl?: string | null;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) role?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) statusOpen?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) statusBusy?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) heroIntro?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) heroHeading?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) heroDescription?: LocalizedTextDto;
  @IsOptional() @IsString() vibeBadgeTitle?: string;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) vibeBadgeDesc?: LocalizedTextDto;
}

export class CreateTechnologyDto {
  @IsString() name!: string;
  @IsEnum(TechIconType) iconType!: TechIconType;
  @IsString() iconValue!: string;
  @IsOptional() @IsString() category?: string | null;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateTechnologyDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsEnum(TechIconType) iconType?: TechIconType;
  @IsOptional() @IsString() iconValue?: string;
  @IsOptional() @IsString() category?: string | null;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateExperienceDto {
  @IsString() company!: string;
  @IsOptional() @IsString() companyLogoUrl?: string | null;
  @ValidateNested() @Type(() => LocalizedTextDto) role!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsString() startDate!: string;
  @IsOptional() @IsString() endDate?: string | null;
  @IsOptional() @IsBoolean() isCurrent?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateExperienceDto {
  @IsOptional() @IsString() company?: string;
  @IsOptional() @IsString() companyLogoUrl?: string | null;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) role?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string | null;
  @IsOptional() @IsBoolean() isCurrent?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateProjectDto {
  @IsString() slug!: string;
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsOptional() @IsString() imageUrl?: string | null;
  @IsOptional() @IsString() gradient?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsString() liveUrl?: string | null;
  @IsOptional() @IsString() githubUrl?: string | null;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateProjectDto {
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) title?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @IsOptional() @IsString() imageUrl?: string | null;
  @IsOptional() @IsString() gradient?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsString() liveUrl?: string | null;
  @IsOptional() @IsString() githubUrl?: string | null;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateServiceDto {
  @IsString() icon!: string;
  @IsOptional() @IsString() badge?: string | null;
  @ValidateNested() @Type(() => LocalizedTextDto) title!: LocalizedTextDto;
  @ValidateNested() @Type(() => LocalizedTextDto) description!: LocalizedTextDto;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateServiceDto {
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsString() badge?: string | null;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) title?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateContactDto {
  @IsEnum(ContactType) type!: ContactType;
  @IsString() label!: string;
  @IsString() url!: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsBoolean() showInContact?: boolean;
  @IsOptional() @IsBoolean() showInFooter?: boolean;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateContactDto {
  @IsOptional() @IsEnum(ContactType) type?: ContactType;
  @IsOptional() @IsString() label?: string;
  @IsOptional() @IsString() url?: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsBoolean() showInContact?: boolean;
  @IsOptional() @IsBoolean() showInFooter?: boolean;
  @IsOptional() @IsBoolean() isVisible?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpsertTranslationItemDto {
  @IsString() key!: string;
  @IsOptional() @IsString() group?: string;
  @ValidateNested() @Type(() => LocalizedTextDto) value!: LocalizedTextDto;
}

export class BulkUpdateTranslationsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpsertTranslationItemDto)
  items!: UpsertTranslationItemDto[];
}

export class UpdateSectionItemDto {
  @IsString() key!: string;
  @IsBoolean() isVisible!: boolean;
  @IsInt() @Min(0) sortOrder!: number;
}

export class BulkUpdateSectionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSectionItemDto)
  items!: UpdateSectionItemDto[];
}

export class UpdateThemeDto {
  @IsEnum(ThemeMode) mode!: ThemeMode;
  @IsObject() variables!: Record<string, string>;
}

export class UpdateSettingsDto {
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) seoTitle?: LocalizedTextDto;
  @IsOptional() @ValidateNested() @Type(() => LocalizedTextDto) seoDescription?: LocalizedTextDto;
  @IsOptional() @IsString() ogImageUrl?: string | null;
  @IsOptional() @IsString() faviconUrl?: string | null;
  @IsOptional() @IsString() footerYear?: string;
  @IsOptional() @IsString() footerEdition?: string;
  @IsOptional() @IsInt() @Min(10) @Max(120) techSliderSpeed?: number;

  // Encrypted integration secrets (optional — only updated when non-empty string provided)
  @IsOptional() @IsString() telegramBotToken?: string;
  @IsOptional() @IsString() telegramChatId?: string;
  @IsOptional() @IsString() smtpHost?: string;
  @IsOptional() @IsString() smtpPort?: string;
  @IsOptional() @IsString() smtpUser?: string;
  @IsOptional() @IsString() smtpPass?: string;
  @IsOptional() @IsString() notificationEmail?: string;
}
