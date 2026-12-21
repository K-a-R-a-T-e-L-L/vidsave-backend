import { PartialType } from "@nestjs/swagger";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsArray,
  ArrayMinSize,
  IsIn,
  ValidateIf,
  IsObject,
  ArrayUnique,
  ArrayMaxSize,
  ValidateNested,
  IsEnum,
  IsInt,
  MinLength,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Matches,
  MaxLength,
  Min,
} from "class-validator";
import { ServicePriceMode, ServiceStatus } from "../entities/service.entity";
import { diagramKeys } from "../diagram-keys";

const SERVICE_SLUG = /^[a-z0-9](?:[a-z0-9._()-]*[a-z0-9)])?$/;
const DECIMAL_AMOUNT = /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/;

export class ServiceTariffDto {
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MinLength(1)
  @MaxLength(160)
  label!: string;

  @ApiProperty({ type: String, pattern: DECIMAL_AMOUNT.source })
  @IsString()
  @Matches(DECIMAL_AMOUNT)
  priceRub!: string;
}

export class ServiceBlockDto {
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @ApiProperty({ maxLength: 3000 })
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MinLength(1)
  @MaxLength(3000)
  text!: string;
}

export class ServicePointDto extends ServiceBlockDto {
  @ApiProperty({ maxLength: 32 })
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MinLength(1)
  @MaxLength(32)
  label!: string;
}
export class ServiceDiagramDto {
  @ApiProperty({ enum: diagramKeys })
  @IsIn(diagramKeys)
  key!: (typeof diagramKeys)[number];

  @ApiProperty({ maxLength: 160 })
  @IsString()
  @Matches(/\S/)
  @MaxLength(160)
  title!: string;

  @ApiProperty({ maxLength: 240 })
  @IsString()
  @MaxLength(240)
  hint!: string;

  @ApiProperty({ type: [ServicePointDto], minItems: 4, maxItems: 4 })
  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServicePointDto)
  points!: ServicePointDto[];
}
const formulas = ["none", "height", "span", "route", "channels"] as const;
export class ServiceGuideDto {
  @ApiProperty({ enum: formulas })
  @IsIn(formulas)
  formula!: (typeof formulas)[number];
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  @Matches(/\S/)
  heading!: string;
  @ApiProperty({ maxLength: 1400 })
  @IsString()
  @MaxLength(1400)
  note!: string;
  @ApiProperty({ maxLength: 1400 })
  @IsString()
  @MaxLength(1400)
  caption!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  linkLabel!: string;
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @MaxLength(255)
  @Matches(/^(?:\/(?:blog|services)\/[a-z0-9][a-z0-9._()-]*)?$/)
  linkPath!: string;
}
export class ServicePresentationDto {
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @MaxLength(255)
  heading!: string;
  @ApiProperty({ maxLength: 2000 })
  @IsString()
  @MaxLength(2000)
  intro!: string;
  @ApiProperty({ maxLength: 350 })
  @IsString()
  @MaxLength(350)
  snippet!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  scopeTitle!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  detailsTitle!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  action!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  stepsTitle!: string;
  @ApiProperty({ maxLength: 160 })
  @IsString()
  @MaxLength(160)
  faqTitle!: string;
  @ApiProperty({ type: [ServiceBlockDto], maxItems: 8 })
  @IsArray()
  @ArrayMaxSize(8)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServiceBlockDto)
  stages!: ServiceBlockDto[];

  @ApiPropertyOptional({ type: ServiceDiagramDto, nullable: true })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceDiagramDto)
  diagram?: ServiceDiagramDto | null;

  @ApiPropertyOptional({ type: ServiceGuideDto, nullable: true })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceGuideDto)
  guide?: ServiceGuideDto | null;
}

export class ServicePageDto {
  @ApiPropertyOptional({ type: ServicePresentationDto })
  @ValidateIf((_object, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => ServicePresentationDto)
  presentation?: ServicePresentationDto;
  @ApiProperty({ type: [ServiceBlockDto], maxItems: 8 })
  @IsArray()
  @ArrayMaxSize(8)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServiceBlockDto)
  sections!: ServiceBlockDto[];
  @ApiProperty({ type: [ServiceBlockDto], maxItems: 8 })
  @IsArray()
  @ArrayMaxSize(8)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServiceBlockDto)
  faq!: ServiceBlockDto[];
  @ApiProperty({ type: [String], maxItems: 6, uniqueItems: true })
  @IsArray()
  @ArrayMaxSize(6)
  @ArrayUnique()
  @IsUUID("all", { each: true })
  relatedIds!: string[];
  @ApiProperty({ type: [String], maxItems: 6, uniqueItems: true })
  @IsArray()
  @ArrayMaxSize(6)
  @ArrayUnique()
  @IsUUID("all", { each: true })
  postIds!: string[];
  @ApiProperty({ maxLength: 1600 })
  @IsString()
  @MaxLength(1600)
  scope!: string;
  @ApiProperty({ maxLength: 1400 })
  @IsString()
  @MaxLength(1400)
  steps!: string;
  @ApiProperty({ maxLength: 50 })
  @IsString()
  @MaxLength(50)
  ctaLabel!: string;
  @ApiProperty({ maxLength: 500 })
  @IsString()
  @MaxLength(500)
  ctaText!: string;
}

export class CreateServiceDto {
  @ApiPropertyOptional({ type: ServicePageDto, nullable: true })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ServicePageDto)
  pageContent?: ServicePageDto | null;
  @ApiPropertyOptional({ type: [ServiceTariffDto], maxItems: 40 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => ServiceTariffDto)
  tariffs?: ServiceTariffDto[];
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MaxLength(255)
  name!: string;

  @ApiProperty({ maxLength: 200, pattern: SERVICE_SLUG.source })
  @IsString()
  @Matches(SERVICE_SLUG)
  @MaxLength(200)
  slug!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  description!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  details?: string | null;

  @ApiProperty({ format: "uuid" })
  @IsUUID()
  categoryId!: string;

  @ApiPropertyOptional({ type: String, example: "1250.00", nullable: true })
  @IsOptional()
  @IsString()
  @Matches(DECIMAL_AMOUNT)
  priceRub?: string | null;

  @ApiProperty({ enum: ServicePriceMode })
  @IsEnum(ServicePriceMode)
  priceMode!: ServicePriceMode;

  @ApiPropertyOptional({ maxLength: 40, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  unitLabel?: string | null;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    minimum: 1,
    maximum: 100000,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  homeOrder?: number | null;

  @ApiPropertyOptional({ maxLength: 500, nullable: true })
  @IsOptional()
  @IsString()
  @Matches(/^\/images\/services\/[A-Za-z0-9._-]+$/)
  @MaxLength(500)
  legacyImagePath?: string | null;

  @ApiPropertyOptional({ format: "uuid", nullable: true })
  @IsOptional()
  @IsUUID()
  mediaId?: string | null;

  @ApiPropertyOptional({ enum: ServiceStatus })
  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;

  @ApiPropertyOptional({ maxLength: 255, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  seoTitle?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  seoDescription?: string | null;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}

export class ServiceQueryDto {
  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 50;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}

export class AdminServiceQueryDto extends ServiceQueryDto {
  @ApiPropertyOptional({ enum: ServiceStatus })
  @IsOptional()
  @IsEnum(ServiceStatus)
  status?: ServiceStatus;
}

export class ServicePublicDto {
  @ApiProperty({ type: ServicePageDto, nullable: true })
  pageContent!: ServicePageDto | null;
  @ApiProperty({ type: [ServiceTariffDto] })
  tariffs!: ServiceTariffDto[];
  @ApiProperty({ format: "uuid" })
  id!: string;
  @ApiProperty({ nullable: true })
  legacyId!: number | null;
  @ApiProperty()
  name!: string;
  @ApiProperty()
  slug!: string;
  @ApiProperty()
  description!: string;
  @ApiProperty({ nullable: true })
  details!: string | null;
  @ApiProperty({
    type: "object",
    properties: {
      id: { type: "string", format: "uuid" },
      name: { type: "string" },
      slug: { type: "string" },
      direction: { type: "string", nullable: true },
    },
  })
  category!: {
    id: string;
    name: string;
    slug: string;
    direction: string | null;
  };
  @ApiProperty({ type: String, nullable: true, example: "1250.00" })
  priceRub!: string | null;
  @ApiProperty({ enum: ServicePriceMode })
  priceMode!: ServicePriceMode;
  @ApiProperty({ nullable: true })
  unitLabel!: string | null;
  @ApiProperty()
  sortOrder!: number;
  @ApiProperty({ type: Number, nullable: true })
  homeOrder!: number | null;
  @ApiProperty({ type: String, format: "date-time" })
  updatedAt!: Date;
  @ApiProperty({ nullable: true })
  imagePath!: string | null;
  @ApiProperty({ nullable: true })
  seoTitle!: string | null;
  @ApiProperty({ nullable: true })
  seoDescription!: string | null;
}

export class ServiceAdminDto extends ServicePublicDto {
  declare legacyId: number | null;
  @ApiProperty({ enum: ServiceStatus })
  status!: ServiceStatus;
  @ApiProperty()
  createdAt!: Date;
}

export class PublicServicesListDto {
  @ApiProperty({ type: ServicePublicDto, isArray: true })
  items!: ServicePublicDto[];
  @ApiProperty()
  total!: number;
  @ApiProperty({ minimum: 1 })
  page!: number;
  @ApiProperty({ minimum: 1, maximum: 100 })
  limit!: number;
}

export class AdminServicesListDto extends PublicServicesListDto {
  @ApiProperty({ type: ServiceAdminDto, isArray: true })
  declare items: ServiceAdminDto[];
}

export class ServiceIdDto {
  @ApiProperty({ format: "uuid" })
  @IsUUID()
  id!: string;
}

export class ServiceSlugDto {
  @ApiProperty()
  @IsString()
  @Matches(SERVICE_SLUG)
  slug!: string;
}
