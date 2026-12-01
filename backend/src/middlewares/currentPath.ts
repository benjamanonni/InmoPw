import type { Request, Response, NextFunction } from "express";

export default function currentPath(req: Request, res: Response, next: NextFunction): void {
  res.locals.currentPath = req.path;
  next();
}
