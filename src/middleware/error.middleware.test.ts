import {errorHandler} from "./error.middleware";
import {Request, Response, NextFunction} from "express";

describe("errorHandler middleware", () => {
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

  it("should return 500 status and internal server error message", () => {
    const error = new Error("Test error");

    errorHandler(
      error,
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith({
      message: "Internal Server Error",
    });
  });

  it("should handle any type of error", () => {
    const error = new TypeError("Some type error");

    errorHandler(
      error,
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith({
      message: "Internal Server Error",
    });
  });

  it("should not call next middleware", () => {
    const error = new Error("Test error");

    errorHandler(
      error,
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );

    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should always use consistent message", () => {
    const error1 = new Error("Error 1");
    const error2 = new Error("Error 2");

    errorHandler(
      error1,
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );
    const firstCall = mockJson.mock.calls[0][0];

    errorHandler(
      error2,
      mockReq as Request,
      mockRes as Response,
      mockNext as NextFunction,
    );
    const secondCall = mockJson.mock.calls[1][0];

    expect(firstCall.message).toBe(secondCall.message);
    expect(firstCall.message).toBe("Internal Server Error");
  });
});
