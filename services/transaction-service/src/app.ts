import "dotenv/config";

import express from "express";
import { verifyToken } from "./middlewares/auth.middleware.js";
import { transactionRouter, indexRouter } from "./routes/index.js";
import logger from "./config/logger.js";
import { reqLogger } from "./middlewares/req.middleware.js";
import { AppDataSource } from "./data-source.js";
import { config } from "./config/index.js";
import init from "./init/index.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(reqLogger);
app.use(express.json());
app.use(verifyToken);

app.use("/", indexRouter);
app.use("/api/v1/transactions", transactionRouter);

app.use(errorHandler);

AppDataSource.initialize()
  .then(async () => {
    logger.info("PostgreSQL connected successfully");

    await init();

    app.listen(config.PORT, () => {
      logger.info(
        `${config.SERVICE_NAME} is running on http://localhost:${config.PORT}`,
      );
    });
  })
  .catch((err) => {
    console.error("Error during Data Source initialization", err);
  });
