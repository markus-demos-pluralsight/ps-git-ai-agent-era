import "../../__tests__/setup";
import request from "supertest";
import express, {Express} from "express";
import {itemsRouter} from "./items.router";
import * as itemsService from "./items.service";

jest.mock("./items.service");

const mockItemsService = itemsService as jest.Mocked<typeof itemsService>;

describe("items router", () => {
  let app: Express;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use("/items", itemsRouter);
  });

  describe("GET /items", () => {
    it("should return all items with image urls", async () => {
      const mockItems = [
        {id: 1, name: "Item 1", categoryId: 1},
        {id: 2, name: "Item 2", categoryId: 2},
      ];
      mockItemsService.getItems.mockResolvedValue(mockItems as any);

      const response = await request(app).get("/items");

      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body[0].imageUrl).toBeDefined();
      expect(response.body[0].imageUrl).toMatch(/\/images\/1\.jpg$/);
    });

    it("should build image url with correct format", async () => {
      const mockItems = [{id: 123, name: "Item"}];
      mockItemsService.getItems.mockResolvedValue(mockItems as any);

      const response = await request(app).get("/items");

      expect(response.body[0].imageUrl).toContain("/images/123.jpg");
    });

    it("should return empty array when no items exist", async () => {
      mockItemsService.getItems.mockResolvedValue([]);

      const response = await request(app).get("/items");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });
  });

  describe("GET /items/:id", () => {
    it("should return item detail by id", async () => {
      const mockItem = {
        id: 1,
        name: "Test Item",
        description: "Test Description",
        categoryId: 1,
        category: {
          id: 1,
          title: "Camping Gear",
          description: null,
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      };
      mockItemsService.getItemDetail.mockResolvedValue(mockItem as any);

      const response = await request(app).get("/items/1");

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe("Test Item");
      expect(response.body.categoryId).toBe(1);
    });

    it("should return 404 when item not found", async () => {
      mockItemsService.getItemDetail.mockResolvedValue(null);

      const response = await request(app).get("/items/999");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Item Not Found");
    });

    it("should build image url for existing item", async () => {
      const mockItem = {id: 5, name: "Item 5", description: null};
      mockItemsService.getItemDetail.mockResolvedValue(mockItem as any);

      const response = await request(app).get("/items/5");

      expect(response.body.imageUrl).toContain("/images/5.jpg");
    });

    it("should fail validation with non-numeric id", async () => {
      const response = await request(app).get("/items/invalid");

      expect(response.status).toBe(400);
    });

    it("should handle numeric string id", async () => {
      mockItemsService.getItemDetail.mockResolvedValue({
        id: 42,
        name: "Item 42",
        categoryId: 1,
      } as any);

      const response = await request(app).get("/items/42");

      expect(response.status).toBe(200);
    });
  });

  describe("POST /items", () => {
    it("should create new item with 201 status", async () => {
      const newItem = {
        name: "New Item",
        description: "Description",
        categoryId: 1,
      };
      const createdItem = {id: 1, ...newItem};
      mockItemsService.upsertItem.mockResolvedValue(createdItem as any);

      const response = await request(app).post("/items").send(newItem);

      expect(response.status).toBe(201);
      expect(response.body.id).toBe(1);
    });

    it("should return 500 when creation fails", async () => {
      mockItemsService.upsertItem.mockResolvedValue(null);

      const response = await request(app)
        .post("/items")
        .send({name: "Item", description: null, categoryId: 1});

      expect(response.status).toBe(500);
      expect(response.body.message).toBe("Creation failed");
    });

    it("should fail when name is missing", async () => {
      const response = await request(app).post("/items").send({
        description: "Description",
        categoryId: 1,
      });

      expect(response.status).toBe(400);
    });

    it("should allow null description", async () => {
      const item = {name: "Item", description: null, categoryId: 2};
      const created = {id: 1, ...item};
      mockItemsService.upsertItem.mockResolvedValue(created as any);

      const response = await request(app).post("/items").send(item);

      expect(response.status).toBe(201);
    });

    it("should fail when categoryId is missing", async () => {
      const response = await request(app)
        .post("/items")
        .send({name: "Item", description: null});

      expect(response.status).toBe(400);
    });
  });

  describe("DELETE /items/:id", () => {
    it("should delete item and return 200", async () => {
      const deletedItem = {id: 1, name: "Deleted Item"};
      mockItemsService.deleteItem.mockResolvedValue(deletedItem as any);

      const response = await request(app).delete("/items/1");

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
    });

    it("should return 404 when item not found", async () => {
      mockItemsService.deleteItem.mockResolvedValue(null);

      const response = await request(app).delete("/items/999");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Item Not Found");
    });

    it("should fail validation with non-numeric id", async () => {
      const response = await request(app).delete("/items/invalid");

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /items", () => {
    it("should update item and return 200", async () => {
      const updateItem = {
        id: 1,
        name: "Updated",
        description: "New desc",
        categoryId: 1,
      };
      mockItemsService.upsertItem.mockResolvedValue(updateItem as any);

      const response = await request(app).put("/items").send(updateItem);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
    });

    it("should return 404 when item not found on update", async () => {
      mockItemsService.upsertItem.mockResolvedValue(null);

      const response = await request(app)
        .put("/items")
        .send({id: 999, name: "Item", description: null, categoryId: 1});

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Item Not Found");
    });

    it("should require name field", async () => {
      const response = await request(app)
        .put("/items")
        .send({id: 1, description: "Description"});

      expect(response.status).toBe(400);
    });

    it("should allow empty body in PUT (error)", async () => {
      const response = await request(app).put("/items").send({});

      expect(response.status).toBe(400);
    });

    it("should update item description to null", async () => {
      const updateItem = {
        id: 1,
        name: "Item",
        description: null,
        categoryId: 1,
      };
      mockItemsService.upsertItem.mockResolvedValue(updateItem as any);

      const response = await request(app).put("/items").send(updateItem);

      expect(response.status).toBe(200);
      expect(response.body.description).toBeNull();
    });

    it("should pass updated data to service", async () => {
      const updateItem = {
        id: 5,
        name: "Updated Item",
        description: "New",
        categoryId: 2,
      };
      mockItemsService.upsertItem.mockResolvedValue(updateItem as any);

      await request(app).put("/items").send(updateItem);

      expect(mockItemsService.upsertItem).toHaveBeenCalledWith(updateItem);
    });

    it("should require categoryId field", async () => {
      const response = await request(app)
        .put("/items")
        .send({id: 1, name: "Item", description: null});

      expect(response.status).toBe(400);
    });
  });
});
