import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsDateString,
  Min,
} from 'class-validator';

export class CreatePhotoDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  originalPath: string;

  @IsString()
  thumbnailPath: string;

  @IsOptional()
  @IsString()
  mediumPath?: string;

  @IsOptional()
  @IsString()
  largePath?: string;

  @IsOptional()
  @IsBoolean()
  isLivePhoto?: boolean;

  @IsOptional()
  @IsString()
  liveVideoPath?: string;

  // EXIF数据 - 相机信息
  @IsOptional()
  @IsString()
  cameraMake?: string;

  @IsOptional()
  @IsString()
  cameraModel?: string;

  @IsOptional()
  @IsString()
  lensModel?: string;

  // EXIF数据 - 拍摄参数
  @IsOptional()
  @IsNumber()
  aperture?: number;

  @IsOptional()
  @IsString()
  shutterSpeed?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  iso?: number;

  @IsOptional()
  @IsNumber()
  focalLength?: number;

  // EXIF数据 - 元数据
  @IsOptional()
  @IsDateString()
  dateTaken?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  // 图片元数据
  @IsNumber()
  @Min(1)
  width: number;

  @IsNumber()
  @Min(1)
  height: number;

  @IsNumber()
  @Min(0)
  fileSize: number;

  @IsString()
  mimeType: string;
}
