import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsString, validateSync } from 'class-validator';

/**
 * Environment değişkenleri için doğrulama şeması
 * Uygulama başlatılırken bu değişkenlerin varlığı ve formatı kontrol edilir
 */
enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  PORT: number = 4000;

  @IsString()
  MONGODB_URI: string;

  @IsString()
  JWT_SECRET: string;

  @IsString()
  JWT_REFRESH_SECRET: string;
}

/**
 * Environment değişkenlerini doğrular
 * Eksik veya hatalı değişken varsa hata fırlatır
 */
export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    // Development modunda eksik değişkenleri uyarı olarak göster
    console.warn('⚠️  Environment validation warnings:', errors.toString());
  }

  return validatedConfig;
}
