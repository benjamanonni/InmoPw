import { Router } from "express";
import { mostrarContacto } from "../controllers/contactController.js";
const router = Router();
router.get("/",mostrarContacto)
export default router;