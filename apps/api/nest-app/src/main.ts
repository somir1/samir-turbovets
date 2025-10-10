import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })
  );

  // --- Swagger (OpenAPI) ---
  const config = new DocumentBuilder()
    .setTitle('TurboVets – Task API')
    .setDescription('Secure task management API (RBAC, org scoping).')
    .setVersion('0.1')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer' // name used in @ApiBearerAuth()
    )
    .build();

  const doc = SwaggerModule.createDocument(app, config);
  // Serve UI at /api/docs (JSON at /api-json)
  SwaggerModule.setup(`${globalPrefix}/docs`, app, doc);

  const port = Number(process.env.PORT ?? 4500);
  await app.listen(port);
  Logger.log(`🚀 API: http://localhost:${port}/${globalPrefix}`);
  Logger.log(`📘 Swagger: http://localhost:${port}/${globalPrefix}/docs`);
}
bootstrap();
