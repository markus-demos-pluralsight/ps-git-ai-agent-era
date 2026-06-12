import express from "express";
import {
  upsertOrder,
  deleteOrder,
  getOrderDetail,
  getOrders,
  deleteOrderItem,
  addOrderItem,
} from "./orders.service";
import {
  idItemIdUUIDRequestSchema,
  idUUIDRequestSchema,
  orderDTORequestSchema,
  orderItemsDTORequestSchema,
  pagingRequestSchema,
} from "../types";
import {validate} from "../../middleware/validation.middleware";

/* #swagger.routePrefix = "/api/orders" */
export const ordersRouter = express.Router();

ordersRouter.get("/", validate(pagingRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Orders'] */
  /* #swagger.summary = 'List orders' */
  /* #swagger.parameters['start'] = { in: 'query', required: true, type: 'number' } */
  /* #swagger.parameters['size'] = { in: 'query', required: true, type: 'number' } */
  /* #swagger.responses[200] = { description: 'Orders', schema: [{ $ref: '#/components/schemas/BasicOrder' }] } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  const data = pagingRequestSchema.parse(req);
  const orders = await getOrders(data.query.start, data.query.size);

  res.json(orders);
});

ordersRouter.get("/:id", validate(idUUIDRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Orders'] */
  /* #swagger.summary = 'Get order details' */
  /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
  /* #swagger.responses[200] = { description: 'Order detail', schema: { $ref: '#/components/schemas/OrderDetail' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[404] = { description: 'Order Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = idUUIDRequestSchema.parse(req);
  const order = await getOrderDetail(data.params.id);
  if (order != null) {
    res.json(order);
  } else {
    res.status(404).json({message: "Order Not Found"});
  }
});

ordersRouter.post("/", validate(orderDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Orders'] */
  /* #swagger.summary = 'Create an order' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/OrderDTO' } } */
  /* #swagger.responses[201] = { description: 'Created order', schema: { $ref: '#/components/schemas/OrderDetail' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[500] = { description: 'Creation failed', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = orderDTORequestSchema.parse(req);
  const order = await upsertOrder(data.body);
  if (order != null) {
    res.status(201).json(order);
  } else {
    res.status(500).json({message: "Creation failed"});
  }
});

ordersRouter.delete("/:id", validate(idUUIDRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Orders'] */
  /* #swagger.summary = 'Delete an order' */
  /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[200] = { description: 'Deleted order', schema: { $ref: '#/components/schemas/OrderDetail' } } */
  /* #swagger.responses[404] = { description: 'Order Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = idUUIDRequestSchema.parse(req);
  const order = await deleteOrder(data.params.id);
  if (order != null) {
    res.json(order);
  } else {
    res.status(404).json({message: "Order Not Found"});
  }
});

ordersRouter.put("/", validate(orderDTORequestSchema), async (req, res) => {
  /* #swagger.tags = ['Orders'] */
  /* #swagger.summary = 'Update an order' */
  /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/components/schemas/OrderDTO' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
  /* #swagger.responses[200] = { description: 'Updated order', schema: { $ref: '#/components/schemas/OrderDetail' } } */
  /* #swagger.responses[404] = { description: 'Order Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
  const data = orderDTORequestSchema.parse(req);
  const order = await upsertOrder(data.body);
  if (order != null) {
    res.json(order);
  } else {
    res.status(404).json({message: "Order Not Found"});
  }
});

ordersRouter.delete(
  "/:id/items/:itemId",
  validate(idItemIdUUIDRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Orders'] */
    /* #swagger.summary = 'Remove an item from an order' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.parameters['itemId'] = { in: 'path', required: true, type: 'integer' } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[200] = { description: 'Updated order', schema: { $ref: '#/components/schemas/OrderDetail' } } */
    /* #swagger.responses[404] = { description: 'Order or Item Not Found', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = idItemIdUUIDRequestSchema.parse(req);
    const order = await deleteOrderItem(data.params.id, data.params.itemId);
    if (order != null) {
      res.json(order);
    } else {
      res.status(404).json({message: "Order or Item Not Found"});
    }
  },
);

ordersRouter.post(
  "/:id/items",
  validate(orderItemsDTORequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Orders'] */
    /* #swagger.summary = 'Add items to an order' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.parameters['body'] = { in: 'body', required: true, schema: [{ $ref: '#/components/schemas/OrderItemInput' }] } */
    /* #swagger.responses[201] = { description: 'Updated order detail', schema: { $ref: '#/components/schemas/OrderDetail' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } */
    /* #swagger.responses[500] = { description: 'Addition failed', schema: { $ref: '#/components/schemas/ErrorResponse' } } */
    const data = orderItemsDTORequestSchema.parse(req);
    const promises = data.body.map((item) => {
      return addOrderItem(data.params.id, item.itemId, item.quantity);
    });
    const order = await Promise.all(promises).then(() =>
      getOrderDetail(data.params.id),
    );

    if (order != null) {
      res.status(201).json(order);
    } else {
      res.status(500).json({message: "Addition failed"});
    }
  },
);
