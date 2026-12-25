import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');

  const origins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:3250,http://localhost:3250')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins,
    credentials: true
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  if (process.env.NODE_ENV !== 'production') {
    const swaggerCfg = new DocumentBuilder()
      .setTitle('GenioPlay Control Plane API')
      .setDescription('API administrativa unificada do ecossistema GenioPlay')
      .setVersion('1.0')
      .addCookieAuth('gp_access')
      .build();
    const doc = SwaggerModule.createDocument(app, swaggerCfg);
    SwaggerModule.setup('api/docs', app, doc);
  }

  const port = Number(process.env.API_PORT || 3251);
  const host = process.env.API_HOST || '127.0.0.1';
  await app.listen(port, host);
  console.log(`[GenioPlay API] ativa em http://${host}:${port}/api/v1`);
}

bootstrap();
