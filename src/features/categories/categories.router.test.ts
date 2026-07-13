import "../../__tests__/setup";
import request from "supertest";
import express, {Express} from "express";
import {categoriesRouter} from "./categories.router";
import * as categoriesService from "./categories.service";

jest.mock("./categories.service");

const mockCategoriesService = categoriesService as jest.Mocked<
  typeof categoriesService
>;

describe("categories router", () => {
  let app: Express;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    app.use("/categories", categoriesRouter);
  });

  describe("GET /categories", () => {
    it("should return all categories", async () => {
      const categories = [
        {
          id: 1,
          title: "Camping Gear",
          description: "Outdoor gear",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ];
      mockCategoriesService.getCategories.mockResolvedValue(categories as any);

      const response = await request(app).get("/categories");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(categories);
    });
  });

  describe("GET /categories/:id/items", () => {
    it("should return items for category", async () => {
      const items = [
        {
          id: 1,
          name: "Trail Backpack",
          description: "Pack",
          categoryId: 1,
        },
      ];
      mockCategoriesService.getItemsForCategory.mockResolvedValue(items as any);

      const response = await request(app).get("/categories/1/items");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(items);
      expect(mockCategoriesService.getItemsForCategory).toHaveBeenCalledWith(1);
    });

    it("should fail validation for invalid category id", async () => {
      const response = await request(app).get("/categories/invalid/items");

      expect(response.status).toBe(400);
    });
  });

  describe("POST /categories", () => {
    it("should create a category", async () => {
      const input = {
        title: "Apparel",
        description: "Wearables",
      };
      const created = {
        id: 2,
        ...input,
        createdAt: "2026-01-01T00:00:00.000Z",
      };
      mockCategoriesService.createCategory.mockResolvedValue(created as any);

      const response = await request(app).post("/categories").send(input);

      expect(response.status).toBe(201);
      expect(response.body.id).toBe(2);
      expect(mockCategoriesService.createCategory).toHaveBeenCalledWith(input);
    });

    it("should fail validation without title", async () => {
      const response = await request(app)
        .post("/categories")
        .send({description: "No title"});

      expect(response.status).toBe(400);
    });

    it("should allow null description", async () => {
      const input = {
        title: "Hydration",
        description: null,
      };
      mockCategoriesService.createCategory.mockResolvedValue({
        id: 3,
        ...input,
        createdAt: "2026-01-01T00:00:00.000Z",
      } as any);

      const response = await request(app).post("/categories").send(input);

      expect(response.status).toBe(201);
    });
  });

  describe("DELETE /categories/:id", () => {
    it("should delete category", async () => {
      mockCategoriesService.deleteCategory.mockResolvedValue({
        id: 1,
        title: "Camping Gear",
        description: null,
        createdAt: "2026-01-01T00:00:00.000Z",
      } as any);

      const response = await request(app).delete("/categories/1");

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
    });

    it("should return 404 when category not found", async () => {
      mockCategoriesService.deleteCategory.mockResolvedValue(null);

      const response = await request(app).delete("/categories/999");

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Category Not Found");
    });

    it("should fail validation for invalid id", async () => {
      const response = await request(app).delete("/categories/invalid");

      expect(response.status).toBe(400);
    });
  });
});
