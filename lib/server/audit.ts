import type { NextFunction, Request, Response } from "express";
import { logger } from "./logger";

/**
 * Structured audit log for every HTTP response (method, path, status, duration, client).
 */
export function auditMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = Date.now();
  const ip = req.ip ?? req.socket.remoteAddress ?? "unknown";

  res.on("finish", () => {
    logger.info({
      audit: true,
      method: req.method,
      path: req.originalUrl ?? req.url,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
      ip,
      userAgent: req.get("user-agent"),
    });
  });

  next();
}
