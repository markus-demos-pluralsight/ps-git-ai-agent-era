import "../../__tests__/setup";
import request from "supertest";
import express, {Express} from "express";
import {customersRouter} from "./customers.router";
import * as customersService from "./customers.service";
import * as ordersService from "../orders/orders.service";

jest.mock("./customers.service");
jest.mock("../orders/orders.service");

const mockCustomersService = customersService as jest.Mocked<
  typeof customersService
>;
const mockOrdersService = ordersService as jest.Mocked<typeof ordersService>;

describe("customers router", () => {
  let app: Express;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use("/customers", customersRouter);
  });

  describe("GET /customers", () => {
    it("should return all customers", async () => {
      const mockCustomers = [
        {id: "1", name: "Customer 1", email: "c1@test.com"},
        {id: "2", name: "Customer 2", email: "c2@test.com"},
      ];
      mockCustomersService.getCustomers.mockResolvedValue(mockCustomers as any);

      const response = await request(app).get("/customers");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockCustomers);
    });

    it("should return empty array when no customers exist", async () => {
      mockCustomersService.getCustomers.mockResolvedValue([]);

      const response = await request(app).get("/customers");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe("GET /customers/:id", () => {
    it("should return customer by id", async () => {
      const mockCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Test Customer",
        email: "test@test.com",
      };
      mockCustomersService.getCustomerDetail.mockResolvedValue(
        mockCustomer as any,
      );

      const response = await request(app).get(
        "/customers/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockCustomer);
    });

    it("should return 404 when customer not found", async () => {
      mockCustomersService.getCustomerDetail.mockResolvedValue(null);

      const response = await request(app).get(
        "/customers/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Customer Not Found");
    });

    it("should fail validation with non-uuid id", async () => {
      const response = await request(app).get("/customers/invalid-id");

      expect(response.status).toBe(400);
    });
  });

  describe("GET /customers/:id/orders", () => {
    it("should return orders for customer", async () => {
      const mockOrders = [
        {
          id: "order-1",
          status: "completed",
          createdAt: new Date().toISOString(),
        },
        {id: "order-2", status: "pending", createdAt: new Date().toISOString()},
      ];
      mockOrdersService.getOrdersForCustomer.mockResolvedValue(
        mockOrders as any,
      );

      const response = await request(app).get(
        "/customers/550e8400-e29b-41d4-a716-446655440000/orders",
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0].id).toBe("order-1");
    });

    it("should return empty array when customer has no orders", async () => {
      mockOrdersService.getOrdersForCustomer.mockResolvedValue([]);

      const response = await request(app).get(
        "/customers/550e8400-e29b-41d4-a716-446655440000/orders",
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should fail validation with non-uuid id", async () => {
      const response = await request(app).get("/customers/invalid-id/orders");

      expect(response.status).toBe(400);
    });
  });

  describe("GET /customers/search/:query", () => {
    it("should search customers by query", async () => {
      const mockCustomers = [
        {id: "1", name: "John Doe", email: "john@test.com"},
      ];
      mockCustomersService.searchCustomers.mockResolvedValue(
        mockCustomers as any,
      );

      const response = await request(app).get("/customers/search/John");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockCustomers);
      expect(mockCustomersService.searchCustomers).toHaveBeenCalledWith("John");
    });

    it("should return empty array when no search results", async () => {
      mockCustomersService.searchCustomers.mockResolvedValue([]);

      const response = await request(app).get("/customers/search/nonexistent");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should search by email", async () => {
      const mockCustomers = [{id: "1", name: "Test", email: "test@test.com"}];
      mockCustomersService.searchCustomers.mockResolvedValue(
        mockCustomers as any,
      );

      const response = await request(app).get(
        "/customers/search/test@test.com",
      );

      expect(response.status).toBe(200);
      expect(mockCustomersService.searchCustomers).toHaveBeenCalledWith(
        "test@test.com",
      );
    });
  });

  describe("POST /customers", () => {
    it("should create new customer with 201 status", async () => {
      const newCustomer = {
        name: "New Customer",
        email: "new@test.com",
      };
      const createdCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        ...newCustomer,
      };
      mockCustomersService.upsertCustomer.mockResolvedValue(
        createdCustomer as any,
      );

      const response = await request(app).post("/customers").send(newCustomer);

      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();
    });

    it("should return 500 when creation fails", async () => {
      mockCustomersService.upsertCustomer.mockResolvedValue(null);

      const response = await request(app)
        .post("/customers")
        .send({name: "Test", email: "test@test.com"});

      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Creation failed");
    });

    it("should fail when name is missing", async () => {
      const response = await request(app)
        .post("/customers")
        .send({email: "test@test.com"});

      expect(response.status).toBe(400);
    });

    it("should fail with invalid email", async () => {
      const response = await request(app)
        .post("/customers")
        .send({name: "Test", email: "invalid-email"});

      expect(response.status).toBe(400);
    });

    it("should allow valid email formats", async () => {
      const newCustomer = {
        name: "Test",
        email: "test@example.com",
      };
      const created = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        ...newCustomer,
      };
      mockCustomersService.upsertCustomer.mockResolvedValue(created as any);

      const response = await request(app).post("/customers").send(newCustomer);

      expect(response.status).toBe(201);
    });
  });

  describe("DELETE /customers/:id", () => {
    it("should delete customer and return 200", async () => {
      const deletedCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Deleted Customer",
        email: "deleted@test.com",
      };
      mockCustomersService.deleteCustomer.mockResolvedValue(
        deletedCustomer as any,
      );

      const response = await request(app).delete(
        "/customers/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(deletedCustomer.id);
    });

    it("should return 404 when customer not found", async () => {
      mockCustomersService.deleteCustomer.mockResolvedValue(null);

      const response = await request(app).delete(
        "/customers/550e8400-e29b-41d4-a716-446655440000",
      );

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Customer Not Found");
    });

    it("should fail validation with non-uuid id", async () => {
      const response = await request(app).delete("/customers/invalid-id");

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /customers", () => {
    it("should update customer and return 200", async () => {
      const updateCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Updated Customer",
        email: "updated@test.com",
      };
      mockCustomersService.upsertCustomer.mockResolvedValue(
        updateCustomer as any,
      );

      const response = await request(app)
        .put("/customers")
        .send(updateCustomer);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe("Updated Customer");
    });

    it("should return 404 when customer not found on update", async () => {
      mockCustomersService.upsertCustomer.mockResolvedValue(null);

      const response = await request(app).put("/customers").send({
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Test",
        email: "test@test.com",
      });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Customer Not Found");
    });

    it("should require name field", async () => {
      const response = await request(app)
        .put("/customers")
        .send({email: "test@test.com"});

      expect(response.status).toBe(400);
    });

    it("should require valid email", async () => {
      const response = await request(app)
        .put("/customers")
        .send({name: "Test", email: "invalid"});

      expect(response.status).toBe(400);
    });

    it("should pass data to service", async () => {
      const updateCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Updated",
        email: "updated@test.com",
      };
      mockCustomersService.upsertCustomer.mockResolvedValue(
        updateCustomer as any,
      );

      await request(app).put("/customers").send(updateCustomer);

      expect(mockCustomersService.upsertCustomer).toHaveBeenCalledWith(
        updateCustomer,
      );
    });

    it("should allow valid email formats in PUT", async () => {
      const updateCustomer = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "Test",
        email: "test+tag@example.co.uk",
      };
      mockCustomersService.upsertCustomer.mockResolvedValue(
        updateCustomer as any,
      );

      const response = await request(app)
        .put("/customers")
        .send(updateCustomer);

      expect(response.status).toBe(200);
    });
  });
});
