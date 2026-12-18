import { createHash, timingSafeEqual } from "node:crypto";

import { type NextFunction, type Request, type Response } from "express";

import { logger } from "../../logger/index.ts";

const sha256 = (value: string): Buffer => createHash("sha256").update(value).digest();

export const requirePathSecret = (secret: string) => {
  const expected = sha256(secret);

  return (req: Request<{ secret: string }>, _res: Response, next: NextFunction): void => {
    if (timingSafeEqual(sha256(req.params.secret), expected)) return next();
    logger.warn("MCP request with a wrong path secret", { ip: req.ip });
    next("route");
  };
};
