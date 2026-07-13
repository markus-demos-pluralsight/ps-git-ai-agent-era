import request from "supertest";
import express, {Express} from "express";
import {routes} from "./routes";

describe("routes", () => {
  let app: Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use(routes);
  });

  describe("GET /", () => {
    it("should return server ready message", async () => {
      const response = await request(app).get("/");

      expect(response.status).toBe(200);
      expect(response.text).toContain("Server is ready!");
    });

    it("should return HTML content", async () => {
      const response = await request(app).get("/");

      expect(response.headers["content-type"]).toContain("text/html");
    });

    it("should contain h1 tag with message", async () => {
      const response = await request(app).get("/");

      expect(response.text).toContain("<h1>");
      expect(response.text).toContain("</h1>");
    });
  });

  describe("API routes", () => {
    it("should have items router mounted", async () => {
      // The items router should be available at /api/items
      // We're just checking that the route is mounted without errors
      const response = await request(app).get("/api/items");
      // We expect it to either succeed or fail gracefully (not 404 for route not found)
      expect(response.status).not.toBe(404);
    });

    it("should have customers router mounted", async () => {
      const response = await request(app).get("/api/customers");
      expect(response.status).not.toBe(404);
    });

    it("should have categories router mounted", async () => {
      const response = await request(app).get("/api/categories");
      expect(response.status).not.toBe(404);
    });

    it("should have orders router mounted", async () => {
      const response = await request(app).get("/api/orders");
      // Will fail validation but route should exist
      expect(response.status).not.toBe(404);
    });
  });

  describe("route structure", () => {
    it("should prefix API routes with /api", async () => {
      // Root should have both / and /api routes
      const rootResponse = await request(app).get("/");
      expect(rootResponse.status).toBe(200);

      // API routes should be under /api prefix
      const apiResponse = await request(app).get("/api/items");
      // We're checking that the /api prefix works
      expect([200, 400, 500]).toContain(apiResponse.status);
    });
  });
});
