/// <reference types="node" />

import {
  generateSwaggerDocument,
  swaggerOutputFile,
} from "../config/swagger-autogen";

async function generateSwagger(): Promise<void> {
  await generateSwaggerDocument();

  console.log(`Swagger spec generated at ${swaggerOutputFile}`);
}

void generateSwagger().catch((error: unknown) => {
  console.error("Failed to generate Swagger spec", error);
  process.exit(1);
});
