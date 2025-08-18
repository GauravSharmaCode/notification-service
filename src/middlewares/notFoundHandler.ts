import { Request, Response } from 'express';

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.url} not found`,
    },
    timestamp: new Date().toISOString(),
    path: req.url,
    method: req.method,
  });
};
