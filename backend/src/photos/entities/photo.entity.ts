import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('photos')
export class Photo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 基本信息
  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // 文件路径
  @Column()
  originalPath: string;

  @Column()
  thumbnailPath: string;

  @Column({ nullable: true })
  mediumPath: string;

  @Column({ nullable: true })
  largePath: string;

  // 实况图片
  @Column({ default: false })
  isLivePhoto: boolean;

  @Column({ nullable: true })
  liveVideoPath: string;

  // EXIF数据 - 相机信息
  @Column({ nullable: true })
  cameraMake: string;

  @Column({ nullable: true })
  cameraModel: string;

  @Column({ nullable: true })
  lensModel: string;

  // EXIF数据 - 拍摄参数
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  aperture: number;

  @Column({ nullable: true })
  shutterSpeed: string;

  @Column({ type: 'int', nullable: true })
  iso: number;

  @Column({ type: 'decimal', precision: 5, scale: 1, nullable: true })
  focalLength: number;

  // EXIF数据 - 元数据
  @Column({ type: 'timestamp', nullable: true })
  dateTaken: Date;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  // 图片元数据
  @Column({ type: 'int' })
  width: number;

  @Column({ type: 'int' })
  height: number;

  @Column({ type: 'bigint' })
  fileSize: number;

  @Column()
  mimeType: string;

  // 时间戳
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
