import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../utils/httpErrors.js";

export default function requireJson(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    const contentType = req.is("application/json");

    if (contentType === null || req.get("content-length") === "0") {
        next(new HttpError(400, "El cuerpo de la solicitud es obligatorio."));
        return;
    }

    if (!contentType) {
        next(new HttpError(415, "El contenido debe estar en formato JSON."));
        return;
    }

    if (
        req.body === undefined ||
        req.body === null ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        next(new HttpError(400, "El cuerpo JSON no es válido."));
        return;
    }

    next();
}