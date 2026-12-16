import express, { type Request, type Response, type NextFunction } from "express";
import { existsSync } from "node:fs";
import path from "node:path";

const CARPETA_DIST = path.resolve("../frontend/dist");
const INDEX_HTML = path.join(CARPETA_DIST, "index.html");

const spa = express.Router();

spa.use((req: Request, res: Response, next: NextFunction) => {
  if (req.originalUrl === "/app" || req.originalUrl.startsWith("/app?")) {
    res.redirect(301, `/app/${req.originalUrl.slice(4)}`);
    return;
  }
  next();
});

spa.use(express.static(CARPETA_DIST, { index: false }));

spa.get("/{*ruta}", (req: Request, res: Response, next: NextFunction) => {
  if (path.extname(req.path) !== "" || !req.accepts("html") || !existsSync(INDEX_HTML)) {
    next();
    return;
  }
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(INDEX_HTML);
});

export default spa;
