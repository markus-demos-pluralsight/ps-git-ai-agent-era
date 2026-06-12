import {validate} from "./validation.middleware";
import {Request, Response} from "express";
import {z} from "zod";

describe("validation middleware", () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;
  let mockStatus: jest.Mock;
  let mockJson: jest.Mock;

  beforeEach(() => {
    mockNext = jest.fn();
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({json: mockJson});
    mockRes = {
      status: mockStatus,
    };
    mockReq = {
      body: {},
      query: {},
      params: {},
    };
  });

  it("should call next middleware when validation passes", async () => {
    const schema = z.object({
      body: z.object({name: z.string()}),
    });

    mockReq.body = {name: "test"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it("should return 400 status with error details when validation fails", async () => {
    const schema = z.object({
      body: z.object({name: z.string()}),
    });

    mockReq.body = {name: 123}; // Invalid: number instead of string
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Validation failed",
        details: expect.any(Array),
      }),
    );
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should include path and message in validation error details", async () => {
    const schema = z.object({
      body: z.object({email: z.string().email()}),
    });

    mockReq.body = {email: "invalid-email"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Validation failed",
        details: expect.arrayContaining([
          expect.objectContaining({
            path: expect.any(String),
            message: expect.any(String),
          }),
        ]),
      }),
    );
  });

  it("should properly concatenate error paths", async () => {
    const schema = z.object({
      body: z.object({
        user: z.object({
          name: z.string(),
        }),
      }),
    });

    mockReq.body = {user: {name: 123}};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockJson).toHaveBeenCalled();
    const call = mockJson.mock.calls[0][0];
    expect(call.details.length).toBeGreaterThan(0);
  });

  it("should validate query parameters", async () => {
    const schema = z.object({
      query: z.object({id: z.string()}),
    });

    mockReq.query = {id: "test-id"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it("should validate route params", async () => {
    const schema = z.object({
      params: z.object({id: z.coerce.number()}),
    });

    mockReq.params = {id: "123"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it("should handle coercion in validation", async () => {
    const schema = z.object({
      query: z.object({page: z.coerce.number()}),
    });

    mockReq.query = {page: "1"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it("should fail when coercion is not possible", async () => {
    const schema = z.object({
      query: z.object({page: z.coerce.number()}),
    });

    mockReq.query = {page: "invalid"};
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should handle multiple validation errors", async () => {
    const schema = z.object({
      body: z.object({
        name: z.string(),
        email: z.string().email(),
        age: z.number().positive(),
      }),
    });

    mockReq.body = {
      name: 123,
      email: "not-email",
      age: -5,
    };
    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockStatus).toHaveBeenCalledWith(400);
    const call = mockJson.mock.calls[0][0];
    expect(call.details.length).toBeGreaterThanOrEqual(2);
  });

  it("should validate all three locations (body, query, params) together", async () => {
    const schema = z.object({
      body: z.object({id: z.coerce.number()}),
      query: z.object({filter: z.string()}),
      params: z.object({userId: z.coerce.number()}),
    });

    mockReq.body = {id: "1"};
    mockReq.query = {filter: "active"};
    mockReq.params = {userId: "42"};

    const middleware = validate(schema);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it("should handle non-ZodError exceptions in catch block", async () => {
    // Create a mock schema that throws a non-ZodError
    const mockSchema = {
      parseAsync: jest.fn().mockRejectedValueOnce(new Error("Database error")),
    };

    const middleware = validate(mockSchema as any);

    await middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(expect.any(Error));
    expect(mockNext).not.toHaveBeenCalled();
  });
});
