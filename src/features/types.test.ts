import {
  idNumberRequestSchema,
  idUUIDRequestSchema,
  itemDTO,
  itemDTORequestSchema,
  queryRequestSchema,
  customerDTO,
  customerDTORequestSchema,
  categoryDTO,
  categoryDTORequestSchema,
  orderItemDTO,
  orderDTO,
  pagingRequestSchema,
  orderDTORequestSchema,
  orderItemsDTORequestSchema,
  idItemIdUUIDRequestSchema,
  itemListRequestSchema,
  itemIdNumberRequestSchema,
  reviewDTO,
  reviewDTORequestSchema,
  reviewIdItemIdRequestSchema,
} from "./types";

describe("Zod schemas validation", () => {
  describe("idNumberRequestSchema", () => {
    it("should validate numeric id in params", () => {
      const data = {params: {id: 123}};
      const result = idNumberRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should coerce string id to number", () => {
      const data = {params: {id: "456"}};
      const result = idNumberRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data?.params.id).toBe(456);
    });

    it("should fail with non-numeric string", () => {
      const data = {params: {id: "invalid"}};
      const result = idNumberRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require params object", () => {
      const data = {params: {}};
      const result = idNumberRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("idUUIDRequestSchema", () => {
    it("should validate UUID in params", () => {
      const uuid = "550e8400-e29b-41d4-a716-446655440000";
      const data = {params: {id: uuid}};
      const result = idUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    describe("itemIdNumberRequestSchema", () => {
      it("should validate numeric itemId in params", () => {
        const data = {params: {itemId: 123}};
        const result = itemIdNumberRequestSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should coerce string itemId to number", () => {
        const data = {params: {itemId: "456"}};
        const result = itemIdNumberRequestSchema.safeParse(data);
        expect(result.success).toBe(true);
        expect(result.data?.params.itemId).toBe(456);
      });

      it("should fail with invalid itemId", () => {
        const data = {params: {itemId: "invalid"}};
        const result = itemIdNumberRequestSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    it("should fail with invalid UUID format", () => {
      const data = {params: {id: "not-a-uuid"}};
      const result = idUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should fail with numeric id", () => {
      const data = {params: {id: "123"}};
      const result = idUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("itemDTO schema", () => {
    it("should validate item with all fields", () => {
      const data = {
        id: 1,
        name: "Test Item",
        description: "A test item",
        categoryId: 1,
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should coerce id to number", () => {
      const data = {
        id: "123",
        name: "Test Item",
        description: null,
        categoryId: 5,
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data?.id).toBe(123);
    });

    it("should allow optional id", () => {
      const data = {
        name: "Test Item",
        description: "Description",
        categoryId: 1,
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should allow null description", () => {
      const data = {
        name: "Test Item",
        description: null,
        categoryId: 1,
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should require name", () => {
      const data = {
        description: "Description",
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require categoryId", () => {
      const data = {
        name: "Test Item",
        description: "Description",
      };
      const result = itemDTO.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("itemListRequestSchema", () => {
    it("should allow no sort params", () => {
      const result = itemListRequestSchema.safeParse({query: {}});
      expect(result.success).toBe(true);
    });

    it("should validate sortBy and sortDirection", () => {
      const result = itemListRequestSchema.safeParse({
        query: {sortBy: "name", sortDirection: "desc"},
      });

      expect(result.success).toBe(true);
      expect(result.data?.query.sortBy).toBe("name");
      expect(result.data?.query.sortDirection).toBe("desc");
    });

    it("should fail with invalid sortBy", () => {
      const result = itemListRequestSchema.safeParse({
        query: {sortBy: "price"},
      });

      expect(result.success).toBe(false);
    });

    it("should fail with invalid sortDirection", () => {
      const result = itemListRequestSchema.safeParse({
        query: {sortDirection: "down"},
      });

      expect(result.success).toBe(false);
    });
  });

  describe("itemDTORequestSchema", () => {
    it("should validate full request with body", () => {
      const data = {
        body: {
          name: "Test Item",
          description: "Description",
          categoryId: 1,
        },
      };
      const result = itemDTORequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    describe("categoryDTO schema", () => {
      it("should validate category with all fields", () => {
        const data = {
          title: "Camping Gear",
          description: "Outdoor essentials",
        };
        const result = categoryDTO.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should allow null description", () => {
        const data = {
          title: "Hydration",
          description: null,
        };
        const result = categoryDTO.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should require title", () => {
        const data = {
          description: "Outdoor essentials",
        };
        const result = categoryDTO.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    describe("categoryDTORequestSchema", () => {
      it("should validate request with body", () => {
        const data = {
          body: {
            title: "Camping Gear",
            description: "Outdoor essentials",
          },
        };
        const result = categoryDTORequestSchema.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should fail without body", () => {
        const result = categoryDTORequestSchema.safeParse({});
        expect(result.success).toBe(false);
      });
    });

    it("should fail without body", () => {
      const data = {};
      const result = itemDTORequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("queryRequestSchema", () => {
    it("should validate query parameter", () => {
      const data = {params: {query: "search term"}};
      const result = queryRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should accept any string as query", () => {
      const data = {params: {query: "abc123!@#"}};
      const result = queryRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should require query parameter", () => {
      const data = {params: {}};
      const result = queryRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("customerDTO schema", () => {
    it("should validate customer with all fields", () => {
      const data = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        name: "John Doe",
        email: "john@example.com",
      };
      const result = customerDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should allow optional id", () => {
      const data = {
        name: "John Doe",
        email: "john@example.com",
      };
      const result = customerDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should validate email format", () => {
      const data = {
        name: "John Doe",
        email: "invalid-email",
      };
      const result = customerDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require name", () => {
      const data = {
        email: "john@example.com",
      };
      const result = customerDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require email", () => {
      const data = {
        name: "John Doe",
      };
      const result = customerDTO.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("customerDTORequestSchema", () => {
    it("should validate full request with body", () => {
      const data = {
        body: {
          name: "John Doe",
          email: "john@example.com",
        },
      };
      const result = customerDTORequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe("orderItemDTO schema", () => {
    it("should validate order item", () => {
      const data = {
        itemId: 1,
        quantity: 5,
      };
      const result = orderItemDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should require itemId", () => {
      const data = {
        quantity: 5,
      };
      const result = orderItemDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require quantity", () => {
      const data = {
        itemId: 1,
      };
      const result = orderItemDTO.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("orderDTO schema", () => {
    it("should validate order with all fields", () => {
      const data = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        customerId: "550e8400-e29b-41d4-a716-446655440001",
        status: "pending",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    describe("reviewDTO schema", () => {
      it("should validate review with all fields", () => {
        const data = {
          customerId: "550e8400-e29b-41d4-a716-446655440000",
          rating: 5,
          content: "Great item",
        };
        const result = reviewDTO.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should allow null content", () => {
        const data = {
          customerId: "550e8400-e29b-41d4-a716-446655440000",
          rating: 4,
          content: null,
        };
        const result = reviewDTO.safeParse(data);
        expect(result.success).toBe(true);
      });

      it("should enforce rating range", () => {
        const data = {
          customerId: "550e8400-e29b-41d4-a716-446655440000",
          rating: 6,
          content: "Too high rating",
        };
        const result = reviewDTO.safeParse(data);
        expect(result.success).toBe(false);
      });

      it("should validate customerId as UUID", () => {
        const data = {
          customerId: "invalid",
          rating: 4,
          content: "Text",
        };
        const result = reviewDTO.safeParse(data);
        expect(result.success).toBe(false);
      });
    });

    it("should allow optional id", () => {
      const data = {
        customerId: "550e8400-e29b-41d4-a716-446655440001",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should allow optional status", () => {
      const data = {
        customerId: "550e8400-e29b-41d4-a716-446655440001",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should require customerId", () => {
      const data = {
        status: "pending",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should validate customerId as UUID", () => {
      const data = {
        customerId: "not-a-uuid",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should validate id as UUID if provided", () => {
      const data = {
        id: "not-a-uuid",
        customerId: "550e8400-e29b-41d4-a716-446655440001",
      };
      const result = orderDTO.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("pagingRequestSchema", () => {
    it("should validate paging parameters", () => {
      const data = {
        query: {start: 0, size: 10},
      };
      const result = pagingRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should coerce string to number", () => {
      const data = {
        query: {start: "5", size: "20"},
      };
      const result = pagingRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data?.query.start).toBe(5);
      expect(result.data?.query.size).toBe(20);
    });

    it("should require start parameter", () => {
      const data = {
        query: {size: 10},
      };
      const result = pagingRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require size parameter", () => {
      const data = {
        query: {start: 0},
      };
      const result = pagingRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("orderDTORequestSchema", () => {
    it("should validate full request with body", () => {
      const data = {
        body: {
          customerId: "550e8400-e29b-41d4-a716-446655440001",
        },
      };
      const result = orderDTORequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    describe("reviewDTORequestSchema", () => {
      it("should validate request with itemId params and body", () => {
        const data = {
          params: {itemId: "1"},
          body: {
            customerId: "550e8400-e29b-41d4-a716-446655440000",
            rating: 5,
            content: "Great item",
          },
        };
        const result = reviewDTORequestSchema.safeParse(data);
        expect(result.success).toBe(true);
        expect(result.data?.params.itemId).toBe(1);
      });

      it("should fail if body is missing", () => {
        const data = {
          params: {itemId: 1},
        };
        const result = reviewDTORequestSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });
  });

  describe("orderItemsDTORequestSchema", () => {
    it("should validate request with id and items", () => {
      const data = {
        params: {id: "550e8400-e29b-41d4-a716-446655440000"},
        body: [
          {itemId: 1, quantity: 2},
          {itemId: 2, quantity: 3},
        ],
      };
      const result = orderItemsDTORequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should require valid UUID for id", () => {
      const data = {
        params: {id: "invalid-id"},
        body: [{itemId: 1, quantity: 1}],
      };
      const result = orderItemsDTORequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require body to be array", () => {
      const data = {
        params: {id: "550e8400-e29b-41d4-a716-446655440000"},
        body: {itemId: 1, quantity: 1},
      };
      const result = orderItemsDTORequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("idItemIdUUIDRequestSchema", () => {
    it("should validate order id and item id", () => {
      const data = {
        params: {
          id: "550e8400-e29b-41d4-a716-446655440000",
          itemId: 5,
        },
      };
      const result = idItemIdUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should coerce itemId to number", () => {
      const data = {
        params: {
          id: "550e8400-e29b-41d4-a716-446655440000",
          itemId: "42",
        },
      };
      const result = idItemIdUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data?.params.itemId).toBe(42);
    });

    it("should require valid UUID for id", () => {
      const data = {
        params: {
          id: "not-a-uuid",
          itemId: 1,
        },
      };
      const result = idItemIdUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should require both id and itemId", () => {
      const data = {
        params: {
          id: "550e8400-e29b-41d4-a716-446655440000",
        },
      };
      const result = idItemIdUUIDRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    describe("reviewIdItemIdRequestSchema", () => {
      it("should validate itemId and review id", () => {
        const data = {
          params: {
            itemId: "7",
            id: "550e8400-e29b-41d4-a716-446655440000",
          },
        };
        const result = reviewIdItemIdRequestSchema.safeParse(data);
        expect(result.success).toBe(true);
        expect(result.data?.params.itemId).toBe(7);
      });

      it("should fail with invalid review UUID", () => {
        const data = {
          params: {
            itemId: 7,
            id: "invalid",
          },
        };
        const result = reviewIdItemIdRequestSchema.safeParse(data);
        expect(result.success).toBe(false);
      });

      it("should fail with invalid itemId", () => {
        const data = {
          params: {
            itemId: "invalid",
            id: "550e8400-e29b-41d4-a716-446655440000",
          },
        };
        const result = reviewIdItemIdRequestSchema.safeParse(data);
        expect(result.success).toBe(false);
      });
    });
  });
});
