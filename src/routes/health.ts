import { Router } from "express";

import { getHealth } from "../controllers/index.ts";

const healthRouter = Router();

healthRouter.get("/", getHealth);

export { healthRouter };
