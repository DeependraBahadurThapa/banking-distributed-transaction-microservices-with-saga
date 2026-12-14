import "dotenv/config";
// import "reflect-metadata";

import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { limiter } from './middlewares/rate-limiter.middleware.js';
import { config } from './config/index.js';
import logger from './config/logger.js';
import { proxyServices } from './config/services.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(limiter); //if a  ip in 1.5 min time frame req more 100 times 429 error occurs

// incoming req log global middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.debug(`${req.method} ${req.url}`);
  next();
});

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

proxyServices(app);

// 404 middleware
app.use((req: Request, res: Response) => {
  logger.warn(`Resource not found: ${req.method} ${req.url}`);
  res.status(404).json({ message: 'resource not found' });
});

// 500 internal server error
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

const startServer = () => {
  try {
    app.listen(config.PORT, () => {
      logger.info(`${config.SERVICE_NAME} running on port ${config.PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
