import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreatePhotosTable1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'photos',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'title',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'originalPath',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'thumbnailPath',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'mediumPath',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'largePath',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'isLivePhoto',
            type: 'boolean',
            default: false,
          },
          {
            name: 'liveVideoPath',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'cameraMake',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'cameraModel',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'lensModel',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'aperture',
            type: 'decimal',
            precision: 3,
            scale: 1,
            isNullable: true,
          },
          {
            name: 'shutterSpeed',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'iso',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'focalLength',
            type: 'decimal',
            precision: 5,
            scale: 1,
            isNullable: true,
          },
          {
            name: 'dateTaken',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'latitude',
            type: 'decimal',
            precision: 10,
            scale: 7,
            isNullable: true,
          },
          {
            name: 'longitude',
            type: 'decimal',
            precision: 10,
            scale: 7,
            isNullable: true,
          },
          {
            name: 'width',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'height',
            type: 'int',
            isNullable: false,
          },
          {
            name: 'fileSize',
            type: 'bigint',
            isNullable: false,
          },
          {
            name: 'mimeType',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create indexes for common queries
    await queryRunner.query(
      `CREATE INDEX "IDX_photos_createdAt" ON "photos" ("createdAt")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_photos_dateTaken" ON "photos" ("dateTaken")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_photos_isLivePhoto" ON "photos" ("isLivePhoto")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('photos');
  }
}
