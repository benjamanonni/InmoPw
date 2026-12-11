import { Router } from "express";
import propertyApiRoutes from "./propertyApiRoutes.js";
import propertyTypeApiRoutes from "./propertyTypeApiRoutes.js";
import authRoutes from "./authRoutes.js";
import operationApiRoutes from "./operationApiRoutes.js";

const router = Router();

router.use("/properties", propertyApiRoutes);
router.use("/property-types", propertyTypeApiRoutes);
router.use("/auth", authRoutes);
router.use("/operations", operationApiRoutes);

export default router;