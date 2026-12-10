import { Router } from "express";
import propertyApiRoutes from "./propertyApiRoutes.js";
import propertyTypeApiRoutes from "./propertyTypeApiRoutes.js";
import authRoutes from "./authRoutes.js";
import verifyToken from '../../middlewares/verifyToken.js';
import requireRole, {
    requirePasswordChanged
} from '../../middlewares/requireRole.js';
const router = Router();

router.use("/properties", propertyApiRoutes);
router.use("/property-types", propertyTypeApiRoutes);
router.use("/auth", authRoutes);

export default router;
