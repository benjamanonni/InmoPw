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
   413: {
    titulo: "Solicitud demasiado grande",
    mensaje: "El cuerpo de la solicitud supera el tamaño permitido.",
  },
    415: {
    titulo: "Formato no admitido",
    mensaje: "El contenido enviado debe estar en formato JSON.",
  },
  500: {
    titulo: "Algo salió mal",
    mensaje: "Tuvimos un problema al cargar la página. Intentá de nuevo en unos minutos.",
  },
};

function obtenerStatus(err: unknown): number {
  if (err instanceof HttpError) {
    return err.status;
  }

  if (err instanceof Error && "status" in err && typeof err.status === "number" && err.status >= 400 && err.status < 500) {
    return err.status;
  }

  return 500;
}

function cuerpoDeErrorApi(err: unknown, status: number, mensajeGenerico: string): { error: string; code?: string } {
  if (err instanceof HttpError && status < 500) {
    return { error: err.message, code: err.code };
  }
  return { error: mensajeGenerico };
}

export default function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const status = obtenerStatus(err);
  if (status === 401 && !res.get("WWW-Authenticate")) {
    res.set("WWW-Authenticate", "Bearer");
}

  if (status >= 500) {
    console.error(`[${status}] ${req.method} ${req.originalUrl}`, err);
  } else {
    console.warn(`[${status}] ${req.method} ${req.originalUrl}: ${err instanceof Error ? err.message : ""}`);
  }

  const pagina = PAGINAS_DE_ERROR[status] ?? (status < 500 ? PAGINAS_DE_ERROR[400] : PAGINAS_DE_ERROR[500]);

  if (req.path === "/api" || req.path.startsWith("/api/")) {
    res.status(status).json(cuerpoDeErrorApi(err, status, pagina.mensaje));
} else {
    res.status(status).render("pages/error", {
    title: pagina.titulo,
    status,
    mensaje: pagina.mensaje,
    estilos: ["errors"],
  });
}
}
