import { Router } from "express";
import { buscarPropiedadPorId } from "../controllers/propertyDetailController.js";
const router = Router();
//router.get("/properties",);
router.get("/:id", buscarPropiedadPorId);
export default router;