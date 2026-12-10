import { Router } from "express";
import propertyApiRoutes from "./propertyApiRoutes.js";
import propertyTypeApiRoutes from "./propertyTypeApiRoutes.js";
const router = Router();
router.use("/properties", propertyApiRoutes);
router.use("/property-types", propertyTypeApiRoutes);
export default router;