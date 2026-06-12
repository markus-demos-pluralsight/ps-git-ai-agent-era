import "../../__tests__/setup";
import request from "supertest";
import express, {Express} from "express";
import {ordersRouter} from "./orders.router";
import * as ordersService from "./orders.service";

jest.mock("./orders.service");

const mockOrdersService = ordersService as jest.Mocked<typeof ordersService>;

describe("orders router", () => {
  let app: Express;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use("/orders", ordersRouter);
  });

  describe("GET /orders", () => {
    it("should return orders with pagination", async () => {
      const mockOrders = [
        {
          id: "order-1",
          status: "completed",
          customer: {id: "cust-1", name: "Customer 1", email: "c1@test.com"},
        },
      ];
      mockOrdersService.getOrders.mockResolvedValue(mockOrders as any);

      const response = await request(app).get("/orders?start=0&size=10");

      expect(response.status).toBe(200);
      expect(mockOrdersService.getOrders).toHaveBeenCalledWith(0, 10);
    });

    it("should fail without start parameter", async () => {
      const response = await request(app).get("/orders?size=10");

      expect(response.status).toBe(400);
    });

    it("should fail without size parameter", async () => {
      const response = await request(app).get("/orders?start=0");

      expect(response.status).toBe(400);
    });

    it("should coerce string parameters to numbers", async () => {
      mockOrdersService.getOrders.mockResolvedValue([]);

      const response = await request(app).get("/orders?start=5&size=20");

      expect(response.status).toBe(200);
      expect(mockOrdersService.getOrders).toHaveBeenCalledWith(5, 20);
    });

    it("should return empty array when no orders exist", async () => {
      mockOrdersService.getOrders.mockResolvedValue([]);

      const response = await request(app).get("/orders?start=0&size=10");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe("GET /orders/:id", () => {
    it("should return order detail by id", async () => {
      const mockOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "completed",
        customer: {id: "cust-1", name: "Test", email: "test@test.com"},
        items: [],
      };
      mockOrdersService.getOrderDetail.mockResolvedValue(mockOrder as any);

      const response = await request(app).get(
        "/orders/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockOrder);
    });

    it("should return 404 when order not found", async () => {
      mockOrdersService.getOrderDetail.mockResolvedValue(null);

      const response = await request(app).get(
        "/orders/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Order Not Found");
    });

    it("should fail validation with non-uuid id", async () => {
      const response = await request(app).get("/orders/invalid-id");

      expect(response.status).toBe(400);
    });
  });

  describe("POST /orders", () => {
    it("should create new order with 201 status", async () => {
      const newOrder = {
        customerId: "550e8400-e29b-41d4-a716-446655440000",
        status: "pending",
      };
      const createdOrder = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        ...newOrder,
        customer: {
          id: newOrder.customerId,
          name: "Test",
          email: "test@test.com",
        },
      };
      mockOrdersService.upsertOrder.mockResolvedValue(createdOrder as any);

      const response = await request(app).post("/orders").send(newOrder);

      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();
    });

    it("should return 500 when creation fails", async () => {
      mockOrdersService.upsertOrder.mockResolvedValue(null);

      const response = await request(app).post("/orders").send({
        customerId: "550e8400-e29b-41d4-a716-446655440000",
      });

      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Creation failed");
    });

    it("should require customerId", async () => {
      const response = await request(app).post("/orders").send({
        status: "pending",
      });

      expect(response.status).toBe(400);
    });

    it("should require valid UUID for customerId", async () => {
      const response = await request(app)
        .post("/orders")
        .send({customerId: "invalid-id"});

      expect(response.status).toBe(400);
    });

    it("should allow optional status", async () => {
      const newOrder = {
        customerId: "550e8400-e29b-41d4-a716-446655440000",
      };
      const created = {
        id: "550e8400-e29b-41d4-a716-446655440001",
        customerId: newOrder.customerId,
        status: "Created",
        customer: {
          id: newOrder.customerId,
          name: "Test",
          email: "test@test.com",
        },
      };
      mockOrdersService.upsertOrder.mockResolvedValue(created as any);

      const response = await request(app).post("/orders").send(newOrder);

      expect(response.status).toBe(201);
    });
  });

  describe("DELETE /orders/:id", () => {
    it("should delete order and return 200", async () => {
      const deletedOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "cancelled",
        customer: {id: "cust-1", name: "Test", email: "test@test.com"},
      };
      mockOrdersService.deleteOrder.mockResolvedValue(deletedOrder as any);

      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(deletedOrder.id);
    });

    it("should return 404 when order not found", async () => {
      mockOrdersService.deleteOrder.mockResolvedValue(null);

      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Order Not Found");
    });

    it("should fail validation with non-uuid id", async () => {
      const response = await request(app).delete("/orders/invalid-id");

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /orders", () => {
    it("should update order and return 200", async () => {
      const updateOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        customerId: "550e8400-e29b-41d4-a716-446655440000",
        status: "shipped",
      };
      const updated = {
        id: updateOrder.id,
        customerId: updateOrder.customerId,
        status: "shipped",
        customer: {
          id: updateOrder.customerId,
          name: "Test",
          email: "test@test.com",
        },
      };
      mockOrdersService.upsertOrder.mockResolvedValue(updated as any);

      const response = await request(app).put("/orders").send(updateOrder);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("shipped");
    });

    it("should return 404 when order not found on update", async () => {
      mockOrdersService.upsertOrder.mockResolvedValue(null);

      const response = await request(app).put("/orders").send({
        id: "550e8400-e29b-41d4-a716-446655440000",
        customerId: "550e8400-e29b-41d4-a716-446655440000",
      });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Order Not Found");
    });

    it("should require customerId", async () => {
      const response = await request(app).put("/orders").send({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "shipped",
      });

      expect(response.status).toBe(400);
    });

    it("should call service with correct data", async () => {
      const updateOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        customerId: "550e8400-e29b-41d4-a716-446655440000",
        status: "delivered",
      };
      mockOrdersService.upsertOrder.mockResolvedValue({} as any);

      await request(app).put("/orders").send(updateOrder);

      expect(mockOrdersService.upsertOrder).toHaveBeenCalledWith(updateOrder);
    });
  });

  describe("DELETE /orders/:id/items/:itemId", () => {
    it("should delete item from order", async () => {
      const updatedOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "pending",
        items: [],
      };
      mockOrdersService.deleteOrderItem.mockResolvedValue(updatedOrder as any);

      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000/items/1",
      );

      expect(response.status).toBe(200);
      expect(mockOrdersService.deleteOrderItem).toHaveBeenCalledWith(
        "550e8400-e29b-41d4-a716-446655440000",
        1,
      );
    });

    it("should return 404 when order or item not found", async () => {
      mockOrdersService.deleteOrderItem.mockResolvedValue(null);

      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000/items/999",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Order or Item Not Found");
    });

    it("should fail validation with non-uuid order id", async () => {
      const response = await request(app).delete("/orders/invalid-id/items/1");

      expect(response.status).toBe(400);
    });

    it("should fail validation with non-numeric item id", async () => {
      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000/items/invalid",
      );

      expect(response.status).toBe(400);
    });

    it("should handle numeric string item id", async () => {
      mockOrdersService.deleteOrderItem.mockResolvedValue({} as any);

      const response = await request(app).delete(
        "/orders/550e8400-e29b-41d4-a716-446655440000/items/42",
      );

      expect(response.status).toBe(200);
      expect(mockOrdersService.deleteOrderItem).toHaveBeenCalledWith(
        "550e8400-e29b-41d4-a716-446655440000",
        42,
      );
    });
  });

  describe("POST /orders/:id/items", () => {
    it("should add items to order with 201 status", async () => {
      const items = [
        {itemId: 1, quantity: 2},
        {itemId: 2, quantity: 3},
      ];
      const updatedOrder = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "pending",
        items: [
          {
            orderId: "550e8400-e29b-41d4-a716-446655440000",
            item: {id: 1, name: "Item 1"},
            quantity: 2,
          },
          {
            orderId: "550e8400-e29b-41d4-a716-446655440000",
            item: {id: 2, name: "Item 2"},
            quantity: 3,
          },
        ],
      };
      mockOrdersService.addOrderItem.mockResolvedValue(
        "550e8400-e29b-41d4-a716-446655440000" as any,
      );
      mockOrdersService.getOrderDetail.mockResolvedValue(updatedOrder as any);

      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send(items);

      expect(response.status).toBe(201);
      expect(response.body.items).toHaveLength(2);
    });

    it("should return 500 when addition fails", async () => {
      mockOrdersService.addOrderItem.mockResolvedValue(null as any);
      mockOrdersService.getOrderDetail.mockResolvedValue(null);

      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send([{itemId: 1, quantity: 1}]);

      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Addition failed");
    });

    it("should fail validation with non-uuid order id", async () => {
      const response = await request(app)
        .post("/orders/invalid-id/items")
        .send([{itemId: 1, quantity: 1}]);

      expect(response.status).toBe(400);
    });

    it("should handle multiple items in single request", async () => {
      const items = [
        {itemId: 1, quantity: 1},
        {itemId: 2, quantity: 2},
        {itemId: 3, quantity: 3},
      ];
      mockOrdersService.addOrderItem.mockResolvedValue("order-1" as any);
      mockOrdersService.getOrderDetail.mockResolvedValue({} as any);

      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send(items);

      expect(response.status).toBe(201);
      expect(mockOrdersService.addOrderItem).toHaveBeenCalledTimes(3);
    });

    it("should require itemId in item objects", async () => {
      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send([{quantity: 1}]);

      expect(response.status).toBe(400);
    });

    it("should require quantity in item objects", async () => {
      const response = await request(app)
        .post("/orders/550e8400-e29b-41d4-a716-446655440000/items")
        .send([{itemId: 1}]);

      expect(response.status).toBe(400);
    });
  });
});
