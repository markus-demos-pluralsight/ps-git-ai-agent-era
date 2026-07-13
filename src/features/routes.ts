import express from "express";
import {itemsRouter} from "./items/items.router";
import {customersRouter} from "./customers/customers.router";
import {ordersRouter} from "./orders/orders.router";
import {categoriesRouter} from "./categories/categories.router";

// register routes
const apiRouter = express.Router();

apiRouter.use("/items", itemsRouter);
apiRouter.use("/categories", categoriesRouter);

apiRouter.use("/customers", customersRouter);

apiRouter.use("/orders", ordersRouter);

export const routes = express.Router();
routes.use("/api", apiRouter);
/* #swagger.tags = ['API'] */
/* #swagger.summary = 'Health check' */
/* #swagger.responses[200] = { description: 'Server ready page' } */
routes.get("/", (req, res) => {
  /* #swagger.tags = ['API'] */
  /* #swagger.summary = 'Health check' */
  /* #swagger.responses[200] = { description: 'Server ready page' } */
  res
    .status(200)
    .send('<h1>Server is ready!</h1><p><a href="/api-docs">API docs</a></p>');
});
