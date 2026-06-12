import express from "express";
import {
  upsertCustomer,
  deleteCustomer,
  getCustomerDetail,
  getCustomers,
  searchCustomers,
} from "./customers.service";
import {
  idUUIDRequestSchema,
  customerDTORequestSchema,
  queryRequestSchema,
} from "../types";
import { validate } from "../../middleware/validation.middleware";
import { getOrdersForCustomer } from "../orders/orders.service";
export const customersRouter = express.Router();

/* #swagger.tags = ['Customers'] */
/* #swagger.summary = 'List customers' */
/* #swagger.responses[200] = { description: 'Customers', schema: [{ $ref: '#/definitions/Customer' }] } */
customersRouter.get("/", async (req, res) => {
  /* #swagger.tags = ['Customers'] */
  /* #swagger.summary = 'List customers' */
  /* #swagger.responses[200] = { description: 'Customers', schema: [{ $ref: '#/definitions/Customer' }] } */
  const customers = await getCustomers();
  res.json(customers);
});

/* #swagger.tags = ['Customers'] */
/* #swagger.summary = 'Get customer details' */
/* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
/* #swagger.responses[200] = { description: 'Customer', schema: { $ref: '#/definitions/Customer' } } */
/* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
/* #swagger.responses[404] = { description: 'Customer Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
customersRouter.get("/:id", validate(idUUIDRequestSchema), async (req, res) => {
  /* #swagger.tags = ['Customers'] */
  /* #swagger.summary = 'Get customer details' */
  /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
  /* #swagger.responses[200] = { description: 'Customer', schema: { $ref: '#/definitions/Customer' } } */
  /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
  /* #swagger.responses[404] = { description: 'Customer Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
  const data = idUUIDRequestSchema.parse(req);
  const customer = await getCustomerDetail(data.params.id);
  if (customer != null) {
    res.json(customer);
  } else {
    res.status(404).json({ message: "Customer Not Found" });
  }
});

customersRouter.get(
  "/:id/orders",
  validate(idUUIDRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Customers', 'Orders'] */
    /* #swagger.summary = 'List orders for a customer' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.responses[200] = { description: 'Orders', schema: [{ $ref: '#/definitions/BasicOrder' }] } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
    const data = idUUIDRequestSchema.parse(req);
    const orders = await getOrdersForCustomer(data.params.id);
    res.json(orders);
  }
);

customersRouter.get(
  "/search/:query",
  validate(queryRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Customers'] */
    /* #swagger.summary = 'Search customers' */
    /* #swagger.parameters['query'] = { in: 'path', required: true, type: 'string' } */
    /* #swagger.responses[200] = { description: 'Matching customers', schema: [{ $ref: '#/definitions/Customer' }] } */
    const data = queryRequestSchema.parse(req);
    const customers = await searchCustomers(data.params.query);

    res.json(customers);
  }
);

customersRouter.post(
  "/",
  validate(customerDTORequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Customers'] */
    /* #swagger.summary = 'Create a customer' */
    /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/CustomerDTO' } } */
    /* #swagger.responses[201] = { description: 'Created customer', schema: { $ref: '#/definitions/Customer' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
    /* #swagger.responses[500] = { description: 'Creation failed', schema: { $ref: '#/definitions/ErrorResponse' } } */
    const data = customerDTORequestSchema.parse(req);
    const customer = await upsertCustomer(data.body);
    if (customer != null) {
      res.status(201).json(customer);
    } else {
      res.status(500).json({ message: "Creation failed" });
    }
  }
);

customersRouter.delete(
  "/:id",
  validate(idUUIDRequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Customers'] */
    /* #swagger.summary = 'Delete a customer' */
    /* #swagger.parameters['id'] = { in: 'path', required: true, type: 'string', format: 'uuid' } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
    /* #swagger.responses[200] = { description: 'Deleted customer', schema: { $ref: '#/definitions/Customer' } } */
    /* #swagger.responses[404] = { description: 'Customer Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
    const data = idUUIDRequestSchema.parse(req);
    const customer = await deleteCustomer(data.params.id);
    if (customer != null) {
      res.json(customer);
    } else {
      res.status(404).json({ message: "Customer Not Found" });
    }
  }
);

customersRouter.put(
  "/",
  validate(customerDTORequestSchema),
  async (req, res) => {
    /* #swagger.tags = ['Customers'] */
    /* #swagger.summary = 'Update a customer' */
    /* #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/CustomerDTO' } } */
    /* #swagger.responses[400] = { description: 'Validation failed', schema: { $ref: '#/definitions/ValidationErrorResponse' } } */
    /* #swagger.responses[200] = { description: 'Updated customer', schema: { $ref: '#/definitions/Customer' } } */
    /* #swagger.responses[404] = { description: 'Customer Not Found', schema: { $ref: '#/definitions/ErrorResponse' } } */
    const data = customerDTORequestSchema.parse(req);
    const customer = await upsertCustomer(data.body);
    if (customer != null) {
      res.json(customer);
    } else {
      res.status(404).json({ message: "Customer Not Found" });
    }
  }
);
