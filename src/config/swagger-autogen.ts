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
};

const schemaExamples = {
  item: {
    id: 1,
    name: "Trail Backpack",
    description: "Durable hiking backpack with hydration sleeve.",
    imageUrl: "http://localhost:3000/images/1.jpg",
    staffReview: "Great for day hikes and weekend trips.",
  },
  itemDTO: {
    id: 1,
    name: "Trail Backpack",
    description: "Durable hiking backpack with hydration sleeve.",
  },
  customer: {
    id: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
  },
  customerDTO: {
    id: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
  },
  basicOrder: {
    id: "f6cb94bc-9d6f-4ffb-bf53-c1a2fdccac86",
    status: "CREATED",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  orderItem: {
    orderId: "f6cb94bc-9d6f-4ffb-bf53-c1a2fdccac86",
    item: {
      id: 1,
      name: "Trail Backpack",
    },
    quantity: 2,
  },
  orderDetail: {
    id: "f6cb94bc-9d6f-4ffb-bf53-c1a2fdccac86",
    status: "CREATED",
    createdAt: "2026-01-01T00:00:00.000Z",
    customer: {
      id: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
      name: "Alex Rivera",
      email: "alex.rivera@example.com",
    },
    items: [
      {
        orderId: "f6cb94bc-9d6f-4ffb-bf53-c1a2fdccac86",
        item: {
          id: 1,
          name: "Trail Backpack",
        },
        quantity: 2,
      },
    ],
  },
  orderDTO: {
    id: "f6cb94bc-9d6f-4ffb-bf53-c1a2fdccac86",
    customerId: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
    status: "CREATED",
  },
  orderItemInput: {
    itemId: 1,
    quantity: 2,
  },
} as const;

// Proper OpenAPI 3.0 schemas injected directly into the merged doc,
// bypassing swagger-autogen's schema inference which produces ugly recursive output.
const componentSchemas = {
  ErrorResponse: {
    type: "object",
    properties: {
      message: {type: "string"},
    },
    example: {
      message: "Item Not Found",
    },
  },
  ValidationErrorResponse: {
    type: "object",
    properties: {
      message: {type: "string", example: "Validation failed"},
      details: {
        type: "array",
        items: {
          type: "object",
          properties: {
            path: {type: "string"},
            message: {type: "string"},
          },
        },
      },
    },
    example: {
      message: "Validation failed",
      details: [
        {
          path: "body.rating",
          message: "Number must be less than or equal to 5",
        },
      ],
    },
  },
  Item: {
    type: "object",
    properties: {
      id: {type: "integer"},
      name: {type: "string"},
      description: {type: "string"},
      imageUrl: {type: "string"},
      staffReview: {type: "string"},
    },
    example: schemaExamples.item,
  },
  ItemDetail: {
    type: "object",
    properties: {
      id: {type: "integer"},
      name: {type: "string"},
      description: {type: "string"},
      imageUrl: {type: "string"},
      staffReview: {type: "string"},
    },
    example: schemaExamples.item,
  },
  ItemDTO: {
    type: "object",
    properties: {
      id: {type: "integer"},
      name: {type: "string"},
      description: {type: "string"},
    },
    example: schemaExamples.itemDTO,
  },
  Customer: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      name: {type: "string"},
      email: {type: "string", format: "email"},
    },
    example: schemaExamples.customer,
  },
  CustomerDTO: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      name: {type: "string"},
      email: {type: "string", format: "email"},
    },
    example: schemaExamples.customerDTO,
  },
  BasicOrder: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      status: {type: "string"},
      createdAt: {type: "string", format: "date-time"},
    },
    example: schemaExamples.basicOrder,
  },
  OrderItem: {
    type: "object",
    properties: {
      orderId: {type: "string", format: "uuid"},
      item: {
        type: "object",
        properties: {
          id: {type: "integer"},
          name: {type: "string"},
        },
      },
      quantity: {type: "integer"},
    },
    example: schemaExamples.orderItem,
  },
  OrderDetail: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      status: {type: "string"},
      createdAt: {type: "string", format: "date-time"},
      customer: {
        type: "object",
        properties: {
          id: {type: "string", format: "uuid"},
          name: {type: "string"},
          email: {type: "string"},
        },
      },
      items: {
        type: "array",
        items: {$ref: "#/components/schemas/OrderItem"},
      },
    },
    example: schemaExamples.orderDetail,
  },
  OrderDTO: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      customerId: {type: "string", format: "uuid"},
      status: {type: "string"},
    },
    example: schemaExamples.orderDTO,
  },
  OrderItemInput: {
    type: "object",
    properties: {
      itemId: {type: "integer"},
      quantity: {type: "integer"},
    },
    example: schemaExamples.orderItemInput,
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
    components: {schemas: componentSchemas},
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
