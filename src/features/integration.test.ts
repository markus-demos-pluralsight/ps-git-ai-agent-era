/// <reference types="jest" />
import request from "supertest";
import express, {Express} from "express";
import {customersRouter} from "./customers/customers.router";
import {itemsRouter} from "./items/items.router";
import {ordersRouter} from "./orders/orders.router";
import {categoriesRouter} from "./categories/categories.router";
import * as customersService from "./customers/customers.service";
import * as itemsService from "./items/items.service";
import * as ordersService from "./orders/orders.service";
import * as categoriesService from "./categories/categories.service";

jest.mock("./customers/customers.service");
jest.mock("./items/items.service");
jest.mock("./orders/orders.service");
jest.mock("./categories/categories.service");

const mockCustomersService = customersService as jest.Mocked<
  typeof customersService
>;
const mockItemsService = itemsService as jest.Mocked<typeof itemsService>;
const mockOrdersService = ordersService as jest.Mocked<typeof ordersService>;
const mockCategoriesService = categoriesService as jest.Mocked<
  typeof categoriesService
>;

describe("Integration - Service Coverage", () => {
  let app: Express;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use("/customers", customersRouter);
    app.use("/items", itemsRouter);
    app.use("/orders", ordersRouter);
    app.use("/categories", categoriesRouter);
  });

  describe("Customer search edge cases", () => {
    it("should search with special characters", async () => {
      mockCustomersService.searchCustomers.mockResolvedValue([]);

      await request(app).get("/customers/search/test@example.com+tag");

      expect(mockCustomersService.searchCustomers).toHaveBeenCalledWith(
        "test@example.com+tag",
      );
    });

    it("should return multiple search results", async () => {
      const results = [
        {id: "1", name: "John", email: "john@test.com"},
        {id: "2", name: "Jonathan", email: "jonathan@test.com"},
        {id: "3", name: "John Doe", email: "johndoe@test.com"},
      ];
      mockCustomersService.searchCustomers.mockResolvedValue(results as any);

      const response = await request(app).get("/customers/search/John");

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(3);
    });
  });

  describe("Item search via code paths", () => {
    it("should handle creation with auto-generated id", async () => {
      const newItem = {
        name: "New Item",
        description: "Description",
        categoryId: 1,
      };
      const created = {id: 100, ...newItem};
      mockItemsService.upsertItem.mockResolvedValue(created as any);

      const response = await request(app).post("/items").send(newItem);

      expect(response.status).toBe(201);
      expect(response.body.id).toBe(100);
    });

    it("should handle multiple operations sequentially", async () => {
      const item1 = {name: "Item 1", description: null, categoryId: 1};
      const item2 = {name: "Item 2", description: "Desc", categoryId: 2};

      mockItemsService.upsertItem
        .mockResolvedValueOnce({id: 1, ...item1} as any)
        .mockResolvedValueOnce({id: 2, ...item2} as any);

      const res1 = await request(app).post("/items").send(item1);
      const res2 = await request(app).post("/items").send(item2);

      expect(res1.status).toBe(201);
      expect(res2.status).toBe(201);
      expect(mockItemsService.upsertItem).toHaveBeenCalledTimes(2);
    });
  });

  describe("Category routes through integration app", () => {
    it("should fetch all categories", async () => {
      mockCategoriesService.getCategories.mockResolvedValue([
        {
          id: 1,
          title: "Camping Gear",
          description: null,
          createdAt: new Date().toISOString(),
        },
      ] as any);

      const response = await request(app).get("/categories");

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });
  });

  describe("Order service through router", () => {
    it("should handle order creation without status", async () => {
      const order = {customerId: "550e8400-e29b-41d4-a716-446655440000"};
      const created = {
        id: "order-123",
        ...order,
        status: "Created",
        customer: {id: order.customerId, name: "Test", email: "test@test.com"},
      };
      mockOrdersService.upsertOrder.mockResolvedValue(created as any);

      const response = await request(app).post("/orders").send(order);

      expect(response.status).toBe(201);
      expect(response.body.status).toBe("Created");
    });

    it("should handle order status update", async () => {
      const updates = [
        {status: "pending"},
        {status: "processing"},
        {status: "shipped"},
        {status: "delivered"},
      ];

      const orderId = "550e8400-e29b-41d4-a716-446655440000";
      const customerId = "550e8400-e29b-41d4-a716-446655440001";

      for (const update of updates) {
        mockOrdersService.upsertOrder.mockResolvedValueOnce({
          id: orderId,
          customerId: customerId,
          ...update,
          customer: {id: customerId, name: "Test", email: "test@test.com"},
        } as any);

        const response = await request(app)
          .put("/orders")
          .send({
            id: orderId,
            customerId: customerId,
            ...update,
          });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(update.status);
      }
    });

    it("should handle pagination with different sizes", async () => {
      mockOrdersService.getOrders.mockResolvedValue([]);

      await request(app).get("/orders?start=0&size=10");
      await request(app).get("/orders?start=10&size=25");
      await request(app).get("/orders?start=50&size=100");

      expect(mockOrdersService.getOrders).toHaveBeenCalledWith(0, 10);
      expect(mockOrdersService.getOrders).toHaveBeenCalledWith(10, 25);
      expect(mockOrdersService.getOrders).toHaveBeenCalledWith(50, 100);
    });
  });

  describe("Error handling paths", () => {
    it("should handle customer retrieval failure gracefully", async () => {
      mockCustomersService.getCustomerDetail.mockResolvedValue(null);

      const response = await request(app).get(
        "/customers/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Customer Not Found");
    });

    it("should handle item deletion not found", async () => {
      mockItemsService.deleteItem.mockResolvedValue(null);

      const response = await request(app).delete("/items/999");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Item Not Found");
    });

    it("should handle order item addition", async () => {
      mockOrdersService.addOrderItem.mockResolvedValue("order-1" as any);
      mockOrdersService.getOrderDetail.mockResolvedValue({
        id: "order-1",
        items: [
          {
            orderId: "order-1",
            item: {id: 1, name: "Item 1"},
            quantity: 5,
          },
        ],
      } as any);

      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send([{itemId: 1, quantity: 5}]);

      expect(response.status).toBe(201);
      expect(response.body.items).toBeDefined();
    });
  });

  describe("Validation edge cases through routers", () => {
    it("should reject customer with invalid email format", async () => {
      const response = await request(app).post("/customers").send({
        name: "Test",
        email: "not-an-email",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Validation failed");
    });

    it("should reject order with malformed UUID", async () => {
      const response = await request(app).post("/orders").send({
        customerId: "not-a-uuid",
        status: "pending",
      });

      expect(response.status).toBe(400);
    });

    it("should accept numeric string coercion for item id", async () => {
      mockItemsService.getItemDetail.mockResolvedValue({
        id: 5,
        name: "Test",
      } as any);

      const response = await request(app).get("/items/5");

      expect(response.status).toBe(200);
      expect(mockItemsService.getItemDetail).toHaveBeenCalledWith(5);
    });
  });

  describe("Service error paths and catch blocks", () => {
    it("should handle customer search returning no results", async () => {
      mockCustomersService.searchCustomers.mockResolvedValue([]);

      const response = await request(app).get("/customers/search/nonexistent");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should handle items list successfully", async () => {
      mockItemsService.getItems.mockResolvedValue([
        {id: 1, name: "Item 1"},
        {id: 2, name: "Item 2"},
        {id: 3, name: "Item 3"},
      ] as any);

      const response = await request(app).get("/items");

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(3);
    });

    it("should handle order add item successfully", async () => {
      mockOrdersService.addOrderItem.mockResolvedValue("order-1" as any);
      mockOrdersService.getOrderDetail.mockResolvedValue({
        id: "order-1",
        items: [
          {
            orderId: "order-1",
            item: {id: 1, name: "Item 1"},
            quantity: 5,
          },
        ],
      } as any);

      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send([{itemId: 1, quantity: 5}]);

      expect(response.status).toBe(201);
      expect(response.body.items).toBeDefined();
    });
  });
});
