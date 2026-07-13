import path from "node:path";
import {mkdir, readFile, readdir, rm, writeFile} from "node:fs/promises";
import swaggerAutogen from "swagger-autogen";

export const swaggerOutputFile = path.resolve(
  process.cwd(),
  "public",
  "swagger.json",
);

const swaggerDoc = {
  info: {
    title: "Carved Rock API",
    description: "REST API for items, categories, customers, and orders.",
    version: "1.0.0",
  },
};

const schemaExamples = {
  category: {
    id: 1,
    title: "Camping Gear",
    description: "Outdoor essentials for tents, camp cooking, and shelter.",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  categoryDTO: {
    title: "Camping Gear",
    description: "Outdoor essentials for tents, camp cooking, and shelter.",
  },
  item: {
    id: 1,
    name: "Trail Backpack",
    description: "Durable hiking backpack with hydration sleeve.",
    categoryId: 1,
    category: {
      id: 1,
      title: "Camping Gear",
      description: "Outdoor essentials for tents, camp cooking, and shelter.",
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    imageUrl: "http://localhost:3000/images/1.jpg",
    staffReview: "Great for day hikes and weekend trips.",
  },
  itemDTO: {
    id: 1,
    name: "Trail Backpack",
    description: "Durable hiking backpack with hydration sleeve.",
    categoryId: 1,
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
  review: {
    id: "6fffd8e3-89fe-42d8-9499-885c6547439f",
    itemId: 1,
    customerId: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
    rating: 5,
    content: "Excellent quality and exactly what I needed.",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
  reviewDTO: {
    customerId: "6f496f1f-7ec2-4ecd-96eb-89e95ef5f36f",
    rating: 5,
    content: "Excellent quality and exactly what I needed.",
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
  Category: {
    type: "object",
    properties: {
      id: {type: "integer"},
      title: {type: "string"},
      description: {type: "string", nullable: true},
      createdAt: {type: "string", format: "date-time"},
    },
    example: schemaExamples.category,
  },
  CategoryDTO: {
    type: "object",
    properties: {
      title: {type: "string"},
      description: {type: "string", nullable: true},
    },
    example: schemaExamples.categoryDTO,
  },
  Item: {
    type: "object",
    properties: {
      id: {type: "integer"},
      name: {type: "string"},
      description: {type: "string", nullable: true},
      categoryId: {type: "integer"},
      category: {$ref: "#/components/schemas/Category"},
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
      description: {type: "string", nullable: true},
      categoryId: {type: "integer"},
      category: {$ref: "#/components/schemas/Category"},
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
      description: {type: "string", nullable: true},
      categoryId: {type: "integer"},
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
  Review: {
    type: "object",
    properties: {
      id: {type: "string", format: "uuid"},
      itemId: {type: "integer"},
      customerId: {type: "string", format: "uuid"},
      rating: {type: "integer"},
      content: {type: "string", nullable: true},
      createdAt: {type: "string", format: "date-time"},
    },
    example: schemaExamples.review,
  },
  ReviewDTO: {
    type: "object",
    properties: {
      customerId: {type: "string", format: "uuid"},
      rating: {type: "integer", minimum: 1, maximum: 5},
      content: {type: "string", nullable: true},
    },
    example: schemaExamples.reviewDTO,
  },
};

type EndpointFragment = {
  name: string;
  prefix: string;
  file: string;
};

const routesFileFragment: EndpointFragment = {
  name: "routes",
  prefix: "",
  file: path.join(process.cwd(), "src", "features", "routes.ts"),
};

const routerFilePattern = /\.router\.ts$/;
const routePrefixPattern =
  /\/\*\s*#swagger\.routePrefix\s*=\s*"([^"]+)"\s*\*\//;

type SwaggerMethodMap = Record<string, unknown>;
type SwaggerDocWithPaths = {
  openapi: string;
  info: unknown;
  servers: unknown;
  components: unknown;
  paths: Record<string, SwaggerMethodMap>;
};

function normalizePath(prefix: string, rawPath: string): string {
  if (prefix.length === 0) {
    return rawPath === "" ? "/" : rawPath;
  }

  const suffix = rawPath === "/" ? "" : rawPath;
  const merged = `${prefix}${suffix}`;
  const normalized = merged.replace(/\/\/+/, "/");
  return normalized.length === 0 ? "/" : normalized;
}

function assertHasGeneratedPaths(doc: SwaggerDocWithPaths): void {
  if (Object.keys(doc.paths).length === 0) {
    throw new Error("Swagger generation produced no API paths.");
  }
}

async function findRouterFiles(rootDir: string): Promise<string[]> {
  const files: string[] = [];

  async function walk(dir: string): Promise<void> {
    const children = await readdir(dir, {withFileTypes: true});

    for (const child of children) {
      const fullPath = path.join(dir, child.name);

      if (child.isDirectory()) {
        await walk(fullPath);
        continue;
      }

      if (child.isFile() && routerFilePattern.test(child.name)) {
        files.push(fullPath);
      }
    }
  }

  await walk(rootDir);
  files.sort((a, b) => a.localeCompare(b));
  return files;
}

function sanitizeFragmentName(
  routerFile: string,
  featuresRoot: string,
): string {
  return path
    .relative(featuresRoot, routerFile)
    .replace(/\\/g, "-")
    .replace(routerFilePattern, "");
}

function parseRoutePrefix(content: string, routerFile: string): string {
  const match = content.match(routePrefixPattern);

  if (match == null) {
    throw new Error(
      `Missing route prefix comment in ${routerFile}. Add /* #swagger.routePrefix = "/api/example" */.`,
    );
  }

  const [, prefix] = match;

  if (!prefix.startsWith("/")) {
    throw new Error(
      `Invalid route prefix "${prefix}" in ${routerFile}. Prefix must start with '/'.`,
    );
  }

  return prefix;
}

async function getEndpointFragments(): Promise<EndpointFragment[]> {
  const featuresRoot = path.join(process.cwd(), "src", "features");
  const routerFiles = await findRouterFiles(featuresRoot);

  if (routerFiles.length === 0) {
    throw new Error(`No router files found in ${featuresRoot}.`);
  }

  const routerFragments: EndpointFragment[] = [];

  for (const routerFile of routerFiles) {
    const content = await readFile(routerFile, "utf-8");
    const prefix = parseRoutePrefix(content, routerFile);

    routerFragments.push({
      name: sanitizeFragmentName(routerFile, featuresRoot),
      prefix,
      file: routerFile,
    });
  }

  return [routesFileFragment, ...routerFragments];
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
  const endpointFragments = await getEndpointFragments();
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

  assertHasGeneratedPaths(finalDoc);
  await writeFile(swaggerOutputFile, `${JSON.stringify(finalDoc, null, 2)}\n`);
  await rm(tmpDir, {recursive: true, force: true});
}
