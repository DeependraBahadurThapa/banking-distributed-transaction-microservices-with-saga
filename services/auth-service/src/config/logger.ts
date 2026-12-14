import { config } from './index.js';
import { getLogger } from '@vbank/logger';

const logger = getLogger(config.SERVICE_NAME, config.LOG_LEVEL);

export default logger;
