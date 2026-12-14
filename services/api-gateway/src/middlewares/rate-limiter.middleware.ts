import {rateLimit} from 'express-rate-limit';
import { config } from '../config/index.js';

export const limiter = rateLimit({
  skip: (req, res) => {
    return config.NODE_ENV !== 'production';
  },
  windowMs: 15 * 60 * 1000, // 90,000 ms = 1.5 min
  max: 100,
});
