import express from "express";
import {upsertItem, deleteItem, getItemDetail, getItems} from "./items.service";
import {
  idNumberRequestSchema,
  itemListRequestSchema,
  itemDTORequestSchema,
  itemIdNumberRequestSchema,
  reviewDTORequestSchema,
  reviewIdItemIdRequestSchema,
} from "../types";
import {validate} from "../../middleware/validation.middleware";
import {
  createItemReview,
  deleteItemReview,
  getItemReview,
  getItemReviews,
} from "./reviews.service";

/* #swagger.routePrefix = "/api/items" */
export const itemsRouter = express.Router();

itemsRouter.get("/", validate(itemListRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'List items' */
  /* #swagger.parameters['sortBy'] = { in: 'query', required: false, type: 'string', enum: ['id', 'name'] } */
  /* #swagger.parameters['sortDirection'] = { in: 'query', required: false, type: 'string', enum: ['asc', 'desc'] } */
  /* #swagger.responses[200] = { description: 'Items', schema: [{ $ref: '#/components/schemas/Item' }] } */
  const data = itemListRequestSchema.parse(req);
  const sortBy = data.query.sortBy ?? "id";
  const sortDirection = data.query.sortDirection ?? "asc";
  const items = await getItems(sortBy, sortDirection);
  items.forEach((item) => {
    item.imageUrl = buildImageUrl(req, item.id);
  });

  res.json(items);
});

itemsRouter.get("/:id", validate(idNumberRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Get item details' */
  /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
  /* #swagger.responses[200] = { description: 'Item detail', schema: { $ref: '#/components/schemas/ItemDetail' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = idNumberRequestSchema.parse(req);
  const item = await getItemDetail(data.params.id);
  if (item != null) {
    item.imageUrl = buildImageUrl(req, item.id);
    res.json(item);
  } else {
    res.status(404).json({message: "Item Not Found"});
  }
});

itemsRouter.get(
  "/:itemId/reviews/:id",
  validate(reviewIdItemIdRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items', 'Reviews'] */
    /* #swagger.summary = 'Get a review for an item' */
    /* #swagger.parameters['itemId'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.responses[200] = { description: 'Review', schema: { $ref: '#/components/schemas/Review' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[404] = { description: 'Review Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = reviewIdItemIdRequestSchema.parse(req);
    const review = await getItemReview(data.params.itemId, data.params.id);

    if (review != null) {
      res.json(review);
    } else {
      res.status(404).json({message: "Review Not Found"});
    }
  },
);

itemsRouter.get(
  "/:itemId/reviews",
  validate(itemIdNumberRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items', 'Reviews'] */
    /* #swagger.summary = 'List reviews for an item' */
    /* #swagger.parameters['itemId'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[200] = { description: 'Reviews', schema: [{ $ref: '#/components/schemas/Review' }] } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    const data = itemIdNumberRequestSchema.parse(req);
    const reviews = await getItemReviews(data.params.itemId);
    res.json(reviews);
  },
);

itemsRouter.post(
  "/:itemId/reviews",
  validate(reviewDTORequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items', 'Reviews'] */
    /* #swagger.summary = 'Create a review for an item' */
    /* #swagger.parameters['itemId'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/ReviewDTO' } } */
    /* #swagger.responses[201] = { description: 'Created review', schema: { $ref: '#/components/schemas/Review' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[404] = { description: 'Item or Customer Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = reviewDTORequestSchema.parse(req);
    const review = await createItemReview(data.params.itemId, data.body);

    if (review != null) {
      res.status(201).json(review);
    } else {
      res.status(404).json({message: "Item or Customer Not Found"});
    }
  },
);

itemsRouter.delete(
  "/:itemId/reviews/:id",
  validate(reviewIdItemIdRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items', 'Reviews'] */
    /* #swagger.summary = 'Delete a review for an item' */
    /* #swagger.parameters['itemId'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.responses[200] = { description: 'Deleted review', schema: { $ref: '#/components/schemas/Review' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[404] = { description: 'Review Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = reviewIdItemIdRequestSchema.parse(req);
    const review = await deleteItemReview(data.params.itemId, data.params.id);

    if (review != null) {
      res.json(review);
    } else {
      res.status(404).json({message: "Review Not Found"});
    }
  },
);

itemsRouter.post("/", validate(itemDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Create an item' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/ItemDTO' } } */
  /* #swagger.responses[201] = { description: 'Created item', schema: { $ref: '#/components/schemas/Item' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[500] = { description: 'Creation failed', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = itemDTORequestSchema.parse(req);
  const item = await upsertItem(data.body);
  if (item != null) {
    res.status(201).json(item);
  } else {
    res.status(500).json({message: "Creation failed"});
  }
});

itemsRouter.delete(
  "/:id",
  validate(idNumberRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items'] */
    /* #swagger.summary = 'Delete an item' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[200] = { description: 'Deleted item', schema: { $ref: '#/components/schemas/Item' } } */
    /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = idNumberRequestSchema.parse(req);
    const item = await deleteItem(data.params.id);
    if (item != null) {
      res.json(item);
    } else {
      res.status(404).json({message: "Item Not Found"});
    }
  },
);

itemsRouter.put("/", validate(itemDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Update an item' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/ItemDTO' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[200] = { description: 'Updated item', schema: { $ref: '#/components/schemas/Item' } } */
  /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = itemDTORequestSchema.parse(req);
  const item = await upsertItem(data.body);
  if (item != null) {
    res.json(item);
  } else {
    res.status(404).json({message: "Item Not Found"});
  }
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildImageUrl(req: any, id: number): string {
  return `${req.protocol}://${req.get("host")}/images/${id}.jpg`;
}
