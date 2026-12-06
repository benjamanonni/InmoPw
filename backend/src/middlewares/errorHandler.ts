import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../utils/httpErrors.js";

const PAGINAS_DE_ERROR: Record<number, { titulo: string; mensaje: string }> = {
  400: {
    titulo: "Solicitud inválida",
    mensaje: "Los datos de la búsqueda o de la dirección no son válidos. Revisalos e intentá de nuevo.",
  },
  404: {
    titulo: "Página no encontrada",
    mensaje: "La página que buscás no existe o la propiedad ya no está publicada.",
  },
  500: {
    titulo: "Algo salió mal",
    mensaje: "Tuvimos un problema al cargar la página. Intentá de nuevo en unos minutos.",
  },
};

export default function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const status = err instanceof HttpError ? err.status : 500;

  if (status >= 500) {
    console.error(`[${status}] ${req.method} ${req.originalUrl}`, err);
  } else {
    console.warn(`[${status}] ${req.method} ${req.originalUrl}: ${err instanceof Error ? err.message : ""}`);
  }

  const pagina = PAGINAS_DE_ERROR[status] ?? PAGINAS_DE_ERROR[500];

  res.status(status).render("pages/error", {
    title: pagina.titulo,
    status,
    mensaje: pagina.mensaje,
    estilos: ["errors"],
  });
}
