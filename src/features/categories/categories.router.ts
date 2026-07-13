import express from "express";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getItemsForCategory,
} from "./categories.service";
import {categoryDTORequestSchema, idNumberRequestSchema} from "../types";
import {validate} from "../../middleware/validation.middleware";

/* #swagger.routePrefix = "/api/categories" */
export const categoriesRouter = express.Router();

categoriesRouter.get("/", async (req, res) => {
  /* #swagger.tags = ['Categories'] */
  /* #swagger.summary = 'List categories' */
  /* #swagger.responses[200] = { description: 'Categories', schema: [{ $ref: '#/components/schemas/Category' }] } */
  const categories = await getCategories();
  res.json(categories);
});

categoriesRouter.get(
  "/:id/items",
  validate(idNumberRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Categories', 'Items'] */
    /* #swagger.summary = 'List items in a category' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[200] = { description: 'Items in category', schema: [{ $ref: '#/components/schemas/Item' }] } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    const data = idNumberRequestSchema.parse(req);
    const items = await getItemsForCategory(data.params.id);
    res.json(items);
  },
);

categoriesRouter.post(
  "/",
  validate(categoryDTORequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Categories'] */
    /* #swagger.summary = 'Create a category' */
    /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/CategoryDTO' } } */
    /* #swagger.responses[201] = { description: 'Created category', schema: { $ref: '#/components/schemas/Category' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    const data = categoryDTORequestSchema.parse(req);
    const category = await createCategory(data.body);
    res.status(201).json(category);
  },
);

categoriesRouter.delete(
  "/:id",
  validate(idNumberRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Categories'] */
    /* #swagger.summary = 'Delete a category' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[200] = { description: 'Deleted category', schema: { $ref: '#/components/schemas/Category' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[404] = { description: 'Category Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = idNumberRequestSchema.parse(req);
    const category = await deleteCategory(data.params.id);
    if (category != null) {
      res.json(category);
    } else {
      res.status(404).json({message: "Category Not Found"});
    }
  },
);
