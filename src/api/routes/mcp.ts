import { Router, json } from "express";

import { handleMcp } from "../controllers/index.ts";

const mcpRouter = Router();

mcpRouter.all("/", json(), handleMcp);

export { mcpRouter };
