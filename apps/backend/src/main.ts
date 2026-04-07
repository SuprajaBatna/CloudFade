import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.enableCors();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe());

    // Temporarily disable global guards for testing
    // app.useGlobalGuards();

    const config = new DocumentBuilder()
        .setTitle('Cloud Governance Platform API')
        .setDescription('API documentation for the Self-Expiring Data Governance Platform')
        .setVersion('1.0')
        // .addBearerAuth() // Temporarily disabled
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document, { useGlobalPrefix: false });

    await app.listen(process.env.PORT || 3000);
}
bootstrap();
