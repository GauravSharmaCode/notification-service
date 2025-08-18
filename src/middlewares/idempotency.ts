import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';
import crypto from 'crypto';

export interface IdempotencyRequest extends Request {
  idempotencyKey?: string;
}

export const idempotencyMiddleware = async (
  req: IdempotencyRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const idempotencyKey = req.headers['idempotency-key'] as string;

    if (!idempotencyKey) {
      // Generate a default idempotency key based on request content
      const content = JSON.stringify({
        method: req.method,
        url: req.url,
        body: req.body,
        userId: (req as any).user?.id,
      });
      req.idempotencyKey = crypto
        .createHash('sha256')
        .update(content)
        .digest('hex');
    } else {
      req.idempotencyKey = idempotencyKey;
    }

    // Check if this request has been processed before
    const cacheKey = `idempotency:${req.idempotencyKey}`;
    const cachedResponse = await redis.get(cacheKey);

    if (cachedResponse) {
      logger.info('Returning cached response for idempotent request', {
        idempotencyKey: req.idempotencyKey,
      });

      const parsed = JSON.parse(cachedResponse);
      res.status(parsed.status).json(parsed.data);
      return;
    }

    // Store original res.json method
    const originalJson = res.json.bind(res);

    // Override res.json to cache the response
    res.json = function (body: any) {
      // Cache the response for 24 hours
      const responseData = {
        status: res.statusCode,
        data: body,
      };

      redis
        .setex(cacheKey, 86400, JSON.stringify(responseData))
        .catch(error => {
          logger.error('Failed to cache idempotent response', {
            error,
            idempotencyKey: req.idempotencyKey,
          });
        });

      return originalJson(body);
    };

    next();
  } catch (error) {
    logger.error('Idempotency middleware error', { error });
    next();
  }
};
