import { Router, json } from "express";

import { appConfig } from "../../config.ts";
import { handleMcp } from "../controllers/index.ts";
import { requirePathSecret } from "../middlewares/mcp.ts";

const mcpRouter = Router();

mcpRouter.all("/:secret", requirePathSecret(appConfig.MCP_PATH_SECRET), json(), handleMcp);

export { mcpRouter };
