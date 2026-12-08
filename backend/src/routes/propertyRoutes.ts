import { Router } from "express";
import { buscarPropiedadPorId } from "../controllers/propertyDetailController.js";
import { getCatalog } from '../controllers/catalogController.js';
const router = Router();
//router.get("/properties",);
router.get("/:id", buscarPropiedadPorId);


router.get('/', getCatalog);

export default router;