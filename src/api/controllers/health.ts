import { Request, Response } from "express";

export const getHealth = (_: Request, res: Response): void => {
  res.status(200).send("OK");
};
