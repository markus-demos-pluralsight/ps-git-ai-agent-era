/// <reference types="jest" />

// Mock Prisma Client globally
jest.mock("../config/prisma", () => {
  const mockPrismaClient = {
    item: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      upsert: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
      delete: jest.fn(),
    },
    customer: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      upsert: jest.fn(),
      delete: jest.fn(),
    },
    order: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      upsert: jest.fn(),
      delete: jest.fn(),
    },
    orderItem: {
      create: jest.fn(),
      delete: jest.fn(),
    },
  };

  return {
    prisma: mockPrismaClient,
  };
});

export {};
