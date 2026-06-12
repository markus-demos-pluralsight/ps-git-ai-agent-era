export const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "Carved Rock API",
    version: "1.0.0",
    description: "REST API for items, customers, and orders",
  },
  servers: [{ url: "/", description: "Current server" }],
  tags: [
    { name: "Items" },
    { name: "Customers" },
    { name: "Orders" },
  ],
  components: {
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string" },
        },
        required: ["message"],
      },
      ValidationErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Validation failed" },
          details: {
            type: "array",
            items: {
              type: "object",
              properties: {
                path: { type: "string" },
                message: { type: "string" },
              },
              required: ["path", "message"],
            },
          },
        },
        required: ["message", "details"],
      },
      Item: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          imageUrl: { type: "string", nullable: true },
          staffReview: { type: "string", nullable: true },
        },
        required: ["id", "name"],
      },
      ItemDetail: {
        allOf: [
          { $ref: "#/components/schemas/Item" },
          {
            type: "object",
            properties: {
              description: { type: "string", nullable: true },
            },
          },
        ],
      },
      ItemDTO: {
        type: "object",
        properties: {
          id: { type: "integer", nullable: true },
          name: { type: "string" },
          description: { type: "string", nullable: true },
        },
        required: ["name", "description"],
      },
      Customer: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
        },
        required: ["id", "name", "email"],
      },
      CustomerDTO: {
        type: "object",
        properties: {
          id: { type: "string", nullable: true },
          name: { type: "string" },
          email: { type: "string", format: "email" },
        },
        required: ["name", "email"],
      },
      BasicOrder: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          status: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
        required: ["id", "status", "createdAt"],
      },
      OrderItem: {
        type: "object",
        properties: {
          orderId: { type: "string", format: "uuid" },
          item: { $ref: "#/components/schemas/Item" },
          quantity: { type: "integer" },
        },
        required: ["orderId", "item", "quantity"],
      },
      OrderDetail: {
        allOf: [
          { $ref: "#/components/schemas/BasicOrder" },
          {
            type: "object",
            properties: {
              customer: { $ref: "#/components/schemas/Customer" },
              items: {
                type: "array",
                items: { $ref: "#/components/schemas/OrderItem" },
              },
            },
            required: ["customer", "items"],
          },
        ],
      },
      OrderDTO: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", nullable: true },
          customerId: { type: "string", format: "uuid" },
          status: { type: "string", nullable: true },
        },
        required: ["customerId"],
      },
      OrderItemInput: {
        type: "object",
        properties: {
          itemId: { type: "integer" },
          quantity: { type: "integer" },
        },
        required: ["itemId", "quantity"],
      },
    },
  },
  paths: {
    "/": {
      get: {
        tags: ["API"],
        summary: "Health check",
        responses: {
          200: {
            description: "Server ready page",
            content: { "text/html": { schema: { type: "string" } } },
          },
        },
      },
    },
    "/api/items": {
      get: {
        tags: ["Items"],
        summary: "List items",
        responses: {
          200: {
            description: "Items",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Item" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Items"],
        summary: "Create an item",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ItemDTO" },
            },
          },
        },
        responses: {
          201: {
            description: "Created item",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Item" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
        },
      },
      put: {
        tags: ["Items"],
        summary: "Update an item",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ItemDTO" },
            },
          },
        },
        responses: {
          200: {
            description: "Updated item",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Item" },
              },
            },
          },
          404: {
            description: "Item Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/items/{id}": {
      get: {
        tags: ["Items"],
        summary: "Get item details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Item detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ItemDetail" },
              },
            },
          },
          404: {
            description: "Item Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Items"],
        summary: "Delete an item",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Deleted item",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Item" },
              },
            },
          },
          404: {
            description: "Item Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
   
    "/api/customers": {
      get: {
        tags: ["Customers"],
        summary: "List customers",
        responses: {
          200: {
            description: "Customers",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Customer" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Customers"],
        summary: "Create a customer",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CustomerDTO" },
            },
          },
        },
        responses: {
          201: {
            description: "Created customer",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Customer" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
        },
      },
      put: {
        tags: ["Customers"],
        summary: "Update a customer",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CustomerDTO" },
            },
          },
        },
        responses: {
          200: {
            description: "Updated customer",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Customer" },
              },
            },
          },
          404: {
            description: "Customer Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/customers/{id}": {
      get: {
        tags: ["Customers"],
        summary: "Get customer details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: {
            description: "Customer",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Customer" },
              },
            },
          },
          404: {
            description: "Customer Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Customers"],
        summary: "Delete a customer",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: {
            description: "Deleted customer",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Customer" },
              },
            },
          },
          404: {
            description: "Customer Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/customers/{id}/orders": {
      get: {
        tags: ["Customers", "Orders"],
        summary: "List orders for a customer",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: {
            description: "Orders",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/BasicOrder" },
                },
              },
            },
          },
        },
      },
    },
    "/api/customers/search/{query}": {
      get: {
        tags: ["Customers"],
        summary: "Search customers",
        parameters: [
          {
            name: "query",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Matching customers",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Customer" },
                },
              },
            },
          },
        },
      },
    },
    "/api/orders": {
      get: {
        tags: ["Orders"],
        summary: "List orders",
        parameters: [
          {
            name: "start",
            in: "query",
            required: true,
            schema: { type: "number" },
          },
          {
            name: "size",
            in: "query",
            required: true,
            schema: { type: "number" },
          },
        ],
        responses: {
          200: {
            description: "Orders",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/BasicOrder" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Orders"],
        summary: "Create an order",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OrderDTO" },
            },
          },
        },
        responses: {
          201: {
            description: "Created order",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
        },
      },
      put: {
        tags: ["Orders"],
        summary: "Update an order",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OrderDTO" },
            },
          },
        },
        responses: {
          200: {
            description: "Updated order",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          404: {
            description: "Order Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get order details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: {
            description: "Order detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          404: {
            description: "Order Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Orders"],
        summary: "Delete an order",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: {
          200: {
            description: "Deleted order",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          404: {
            description: "Order Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/orders/{id}/items": {
      post: {
        tags: ["Orders"],
        summary: "Add items to an order",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: { $ref: "#/components/schemas/OrderItemInput" },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Updated order detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ValidationErrorResponse",
                },
              },
            },
          },
          500: {
            description: "Addition failed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/orders/{id}/items/{itemId}": {
      delete: {
        tags: ["Orders"],
        summary: "Remove an item from an order",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" },
          },
          {
            name: "itemId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Updated order",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          404: {
            description: "Order or Item Not Found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
} as const;
