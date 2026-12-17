import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { DataSource } from "typeorm";
import { resolve } from "node:path";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";
import { seed } from "./database/seeds/demo";
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const config = app.get(ConfigService);
  if (config.get("DEMO_SEED")) await seed(app.get(DataSource));
  SwaggerModule.setup(
    "docs",
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle("EXPIM Analytics").setVersion("1").build(),
    ),
  );
  app.useStaticAssets(resolve(__dirname, "../../frontend/dist"), {
    redirect: false,
  });
  app
    .getHttpAdapter()
    .getInstance()
    .get(
      ["/dashboard", "/products", "/marketplaces", "/expenses"],
      (_req: unknown, res: { sendFile: (path: string) => void }) =>
        res.sendFile(resolve(__dirname, "../../frontend/dist/index.html")),
    );
  await app.listen(3080, config.getOrThrow<string>("HOST"));
}
void bootstrap();
