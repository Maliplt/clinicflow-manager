import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId } from 'class-validator';

/**
 * MongoDB ObjectId parametresi için DTO
 * URL parametrelerinde ID doğrulaması için kullanılır
 *
 * Örnek kullanım:
 * @Param() params: MongoIdDto
 */
export class MongoIdDto {
  @ApiProperty({
    description: 'MongoDB ObjectId',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId({ message: 'Geçersiz ID formatı' })
  id: string;
}
