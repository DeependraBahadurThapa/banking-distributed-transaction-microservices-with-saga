import "dotenv/config";

import express from 'express';
import helmet from 'helmet';

import { verifyToken } from './middlewares/auth.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { corsMiddleware } from './middlewares/cors.middleware.js';
import logger from './config/logger.js';
import { reqLogger } from './middlewares/req.middleware.js';
import { AppDataSource } from './data-source.js';
import { config } from './config/index.js';
import { indexRouter,authRouter } from './routes/index.js';

import init from './init/index.js';
import { setupGracefulShutdown } from './utils/shutdown.js';

const app = express();

app.use(helmet());
app.use(corsMiddleware);

app.use(reqLogger);
app.use(express.json());
app.use(verifyToken);

app.use('/', indexRouter);
app.use('/api/v1/auth', authRouter);

app.use(errorHandler);

AppDataSource.initialize()
  .then(async () => {
        logger.info("PostgreSQL connected successfully");

    await init();

    const server = app.listen(config.PORT, () => {
      logger.info(
        `${config.SERVICE_NAME} is running on http://localhost:${config.PORT}`,
      );
    });

    setupGracefulShutdown(server);
  })
  .catch((err) => {
    logger.error('error during Data Source initialization', err);
  });
