import path from "node:path";
import {mkdir, readFile, rm, writeFile} from "node:fs/promises";
import swaggerAutogen from "swagger-autogen";

export const swaggerOutputFile = path.resolve(
  process.cwd(),
  "public",
  "swagger.json",
);

const swaggerDoc = {
  info: {
    title: "Carved Rock API",
    description: "REST API for items, customers, and orders.",
    version: "1.0.0",
  },
  host: "localhost:3000",
  schemes: ["http"],
  definitions: {
    ErrorResponse: {
      message: "string",
    },
    ValidationErrorResponse: {
      message: "Validation failed",
      details: [
        {
          path: "string",
          message: "string",
        },
      ],
    },
    Item: {
      id: 1,
      name: "string",
      description: "string",
      imageUrl: "string",
      staffReview: "string",
    },
    ItemDetail: {
      id: 1,
      name: "string",
      description: "string",
      imageUrl: "string",
      staffReview: "string",
    },
    ItemDTO: {
      id: 1,
      name: "string",
      description: "string",
    },
    Customer: {
      id: "string",
      name: "string",
      email: "string",
    },
    CustomerDTO: {
      id: "string",
      name: "string",
      email: "string",
    },
    BasicOrder: {
      id: "string",
      status: "string",
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    OrderItem: {
      orderId: "string",
      item: {
        id: 1,
        name: "string",
      },
      quantity: 1,
    },
    OrderDetail: {
      id: "string",
      status: "string",
      createdAt: "2026-01-01T00:00:00.000Z",
      customer: {
        id: "string",
        name: "string",
        email: "string",
      },
      items: [
        {
          orderId: "string",
          item: {
            id: 1,
            name: "string",
          },
          quantity: 1,
        },
      ],
    },
    OrderDTO: {
      id: "string",
      customerId: "string",
      status: "string",
    },
    OrderItemInput: {
      itemId: 1,
      quantity: 1,
    },
  },
};

const endpointFragments = [
  {
    name: "routes",
    prefix: "",
    file: path.join(process.cwd(), "src", "features", "routes.ts"),
  },
  {
    name: "customers",
    prefix: "/api/customers",
    file: path.join(
      process.cwd(),
      "src",
      "features",
      "customers",
      "customers.router.ts",
    ),
  },
  {
    name: "items",
    prefix: "/api/items",
    file: path.join(
      process.cwd(),
      "src",
      "features",
      "items",
      "items.router.ts",
    ),
  },
  {
    name: "orders",
    prefix: "/api/orders",
    file: path.join(
      process.cwd(),
      "src",
      "features",
      "orders",
      "orders.router.ts",
    ),
  },
] as const;

type SwaggerMethodMap = Record<string, unknown>;
type SwaggerDocWithPaths = {
  openapi: string;
  info: unknown;
  servers: unknown;
  components: unknown;
  paths: Record<string, SwaggerMethodMap>;
};

const requiredSwaggerPaths = [
  "/",
  "/api/customers",
  "/api/customers/{id}",
  "/api/customers/{id}/orders",
  "/api/customers/search/{query}",
  "/api/items",
  "/api/items/{id}",
  "/api/orders",
  "/api/orders/{id}",
  "/api/orders/{id}/items",
  "/api/orders/{id}/items/{itemId}",
] as const;

function normalizePath(prefix: string, rawPath: string): string {
  if (prefix.length === 0) {
    return rawPath === "" ? "/" : rawPath;
  }

  const suffix = rawPath === "/" ? "" : rawPath;
  const merged = `${prefix}${suffix}`;
  const normalized = merged.replace(/\/\/+/, "/");
  return normalized.length === 0 ? "/" : normalized;
}

function assertRequiredPaths(doc: SwaggerDocWithPaths): void {
  const missing = requiredSwaggerPaths.filter(
    (requiredPath) => !(requiredPath in doc.paths),
  );

  if (missing.length > 0) {
    throw new Error(
      `Swagger generation missing required paths: ${missing.join(", ")}`,
    );
  }
}

async function generateSwaggerFragment(
  generator: ReturnType<typeof swaggerAutogen>,
  fragmentName: string,
  outputFile: string,
  endpointFile: string,
): Promise<void> {
  const originalConsoleLog = console.log;

  console.log = (...args: unknown[]) => {
    const [firstArg] = args;
    if (
      typeof firstArg === "string" &&
      firstArg.startsWith("Swagger-autogen:")
    ) {
      return;
    }

    originalConsoleLog(...args);
  };

  try {
    await generator(outputFile, [endpointFile], swaggerDoc);
    originalConsoleLog(`Swagger-autogen [${fragmentName}]: Success`);
  } finally {
    console.log = originalConsoleLog;
  }
}

export async function generateSwaggerDocument(): Promise<void> {
  const swaggerAutogenFactory = swaggerAutogen({openapi: "3.0.3"});
  const tmpDir = path.resolve(process.cwd(), "public", ".swagger-tmp");
  await mkdir(tmpDir, {recursive: true});

  const finalDoc: SwaggerDocWithPaths = {
    openapi: "3.0.3",
    info: swaggerDoc.info,
    servers: [{url: "/"}],
    components: {schemas: {}},
    paths: {},
  };

  for (const fragment of endpointFragments) {
    const fragmentOutput = path.join(tmpDir, `${fragment.name}.json`);

    await generateSwaggerFragment(
      swaggerAutogenFactory,
      fragment.name,
      fragmentOutput,
      fragment.file,
    );

    const fragmentContent = await readFile(fragmentOutput, "utf-8");
    const fragmentDoc = JSON.parse(fragmentContent) as SwaggerDocWithPaths;

    finalDoc.components = fragmentDoc.components ?? finalDoc.components;

    for (const [rawPath, methods] of Object.entries(fragmentDoc.paths ?? {})) {
      const normalizedPath = normalizePath(fragment.prefix, rawPath);
      const targetMethods = finalDoc.paths[normalizedPath] ?? {};

      for (const [method, methodSpec] of Object.entries(methods ?? {})) {
        if (method in targetMethods) {
          throw new Error(
            `Duplicate swagger operation for ${method.toUpperCase()} ${normalizedPath}`,
          );
        }
        targetMethods[method] = methodSpec;
      }

      finalDoc.paths[normalizedPath] = targetMethods;
    }

    await rm(fragmentOutput, {force: true});
  }

  assertRequiredPaths(finalDoc);
  await writeFile(swaggerOutputFile, `${JSON.stringify(finalDoc, null, 2)}\n`);
  await rm(tmpDir, {recursive: true, force: true});
}
