import { Router } from "express";
import propertyApiRoutes from "./propertyApiRoutes.js";
import propertyTypeApiRoutes from "./propertyTypeApiRoutes.js";
import authRoutes from "./authRoutes.js";

const router = Router();

router.use("/properties", propertyApiRoutes);
router.use("/property-types", propertyTypeApiRoutes);
router.use("/auth", authRoutes);

export default router;
