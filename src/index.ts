import * as dotenv from "dotenv";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { notFoundHandler } from "./middleware/not-found.middleware";
import { errorHandler } from "./middleware/error.middleware";
import { routes } from "./features/routes";
import {
  generateSwaggerDocument,
  swaggerOutputFile,
} from "./config/swagger-autogen";

dotenv.config();

if (!process.env.PORT) {
  throw new Error("Missing required environment variables");
}

const PORT = parseInt(process.env.PORT, 10);
const app = express();

app.use(express.json());

// register routes
app.use("/", routes);
app.get("/api-docs.json", (req, res) => {
  res.sendFile(swaggerOutputFile);
});
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(undefined, {
    swaggerOptions: {
      url: "/api-docs.json",
    },
  }),
);

// register middleware
app.use(express.static("public"));
app.use(errorHandler);
app.use(notFoundHandler);

// start server
async function startServer(): Promise<void> {
  await generateSwaggerDocument();

  app.listen(PORT, () =>
    console.log(`Server ready at: http://localhost:${PORT}`),
  );
}

void startServer().catch((error: unknown) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
