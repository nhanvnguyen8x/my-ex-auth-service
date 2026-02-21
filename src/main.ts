import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3001;
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Auth Service API')
    .setDescription('Auth / IAM microservice API')
    .setVersion('1.0')
    .addTag('auth', 'Authentication endpoints')
    .addTag('health', 'Health check')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(port);
  console.log(`Auth service listening on port ${port}`);
  console.log(`Swagger UI: http://localhost:${port}/api`);
}
bootstrap();
