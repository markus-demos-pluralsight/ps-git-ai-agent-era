import {notFoundHandler} from "./not-found.middleware";
import {Request, Response, NextFunction} from "express";

describe("notFoundHandler middleware", () => {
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
    mockReq = {};
  });

  it("should return 404 status", () => {
    notFoundHandler(
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockStatus).toHaveBeenCalledWith(404);
  });

  it("should return resource not found message", () => {
    notFoundHandler(
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockJson).toHaveBeenCalledWith({
      message: "Resource Not Found",
    });
  });

  it("should not call next middleware", () => {
    notFoundHandler(
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should always respond with consistent message", () => {
    notFoundHandler(
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    const call = mockJson.mock.calls[0][0];
    expect(call.message).toBe("Resource Not Found");
  });
});
