import { connectKafka } from '../events/kafka.js';
import { startConsumers } from '../events/consumers/index.js';
import logger from '../config/logger.js';
import { config } from '../config/index.js';

export default async () => {
  try {
    await connectKafka();

    await startConsumers();

    logger.info(`${config.SERVICE_NAME} initialized successfully`);
  } catch (error) {
    logger.error(`Failed to initialize ${config.SERVICE_NAME}`, error);
    throw error;
  }
};
