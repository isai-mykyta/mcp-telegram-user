import { Router } from "express";

import { getHealth } from "../controllers/health.ts";

const healthRouter = Router();

healthRouter.get("/", getHealth);

export { healthRouter };
