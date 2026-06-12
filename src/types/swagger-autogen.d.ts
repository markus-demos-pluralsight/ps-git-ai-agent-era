declare module "swagger-autogen" {
  type SwaggerDoc = Record<string, unknown>;
  type SwaggerAutogenInstance = (
    outputFile: string,
    endpointsFiles: string[],
    doc: SwaggerDoc,
  ) => Promise<void> | void;

  type SwaggerAutogenFactory = (options?: {
    openapi?: string;
  }) => SwaggerAutogenInstance;

  const swaggerAutogen: SwaggerAutogenFactory;

  export default swaggerAutogen;
}
