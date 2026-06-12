import express from "express";
import {
  upsertItem,
  deleteItem,
  getItemDetail,
  getItems,
} from "./items.service";
import { idNumberRequestSchema, itemDTORequestSchema } from "../types";
import { validate } from "../../middleware/validation.middleware";

export const itemsRouter = express.Router();

/* #swagger.tags = ['Items'] */
/* #swagger.summary = 'List items' */
/* #swagger.responses[200] = { description: 'Items', schema: [{ $ref: '#/definitions/Item' }] } */
itemsRouter.get("/", async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'List items' */
  /* #swagger.responses[200] = { description: 'Items', schema: [{ $ref: '#/definitions/Item' }] } */
  const items = await getItems();
  items.forEach((item) => {
    item.imageUrl = buildImageUrl(req, item.id);
  });

  res.json(items);
});

itemsRouter.get("/:id", validate(idNumberRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Get item details' */
  /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
  /* #swagger.responses[200] = { description: 'Item detail', schema: { $ref: '#/definitions/ItemDetail' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
  /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
  const data = idNumberRequestSchema.parse(req);
  const item = await getItemDetail(data.params.id);
  if (item != null) {
    item.imageUrl = buildImageUrl(req, item.id);
    res.json(item);
  } else {
    res.status(404).json({ message: "Item Not Found" });
  }
});

itemsRouter.post("/", validate(itemDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Create an item' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/ItemDTO' } } */
  /* #swagger.responses[201] = { description: 'Created item', schema: { $ref: '#/definitions/Item' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
  /* #swagger.responses[500] = { description: 'Creation failed', schema: { $ref: '#/definitions/ErrorResponse' } } */
  const data = itemDTORequestSchema.parse(req);
  const item = await upsertItem(data.body);
  if (item != null) {
    res.status(201).json(item);
  } else {
    res.status(500).json({ message: "Creation failed" });
  }
});

itemsRouter.delete(
  "/:id",
  validate(idNumberRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Items'] */
    /* #swagger.summary = 'Delete an item' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
    /* #swagger.responses[200] = { description: 'Deleted item', schema: { $ref: '#/definitions/Item' } } */
    /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
    const data = idNumberRequestSchema.parse(req);
    const item = await deleteItem(data.params.id);
    if (item != null) {
      res.json(item);
    } else {
      res.status(404).json({ message: "Item Not Found" });
    }
  }
);

itemsRouter.put("/", validate(itemDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Items'] */
  /* #swagger.summary = 'Update an item' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/ItemDTO' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
  /* #swagger.responses[200] = { description: 'Updated item', schema: { $ref: '#/definitions/Item' } } */
  /* #swagger.responses[404] = { description: 'Item Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
  const data = itemDTORequestSchema.parse(req);
  const item = await upsertItem(data.body);
  if (item != null) {
    res.json(item);
  } else {
    res.status(404).json({ message: "Item Not Found" });
  }
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildImageUrl(req: any, id: number): string {
  return `${req.protocol}://${req.get("host")}/images/${id}.jpg`;
}
