import type { Request, Response, NextFunction } from "express";
import { NotFoundError } from "../utils/httpErrors.js";

export default function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`No existe la ruta ${req.method} ${req.originalUrl}`));
}
