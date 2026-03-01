import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsEnum,
  IsArray,
  IsInt,
  Min,
  Max,
} from "class-validator";

export class RegisterDto {
  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsEnum(["pt_BR", "pt_PT", "es", "fr", "de", "other"])
  nativeLanguage!: string;

  @IsOptional()
  @IsEnum(["A1", "A2", "B1", "B2", "C1", "C2"])
  currentLevel?: string;

  @IsOptional()
  @IsArray()
  learningGoals?: string[];

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(60)
  dailyGoalMinutes?: number;
}
