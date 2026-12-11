import { Router } from "express";
import propertyApiRoutes from "./propertyApiRoutes.js";
import propertyTypeApiRoutes from "./propertyTypeApiRoutes.js";
import authRoutes from "./authRoutes.js";
import operationApiRoutes from "./operationApiRoutes.js";
import paymentApiRoutes, {
    installmentPaymentApiRoutes,
} from "./paymentApiRoutes.js";
import clientPortalApiRoutes from "./clientPortalApiRoutes.js";
import statsApiRoutes from "./statsApiRoutes.js";

const router = Router();

router.use("/properties", propertyApiRoutes);
router.use("/property-types", propertyTypeApiRoutes);
router.use("/auth", authRoutes);
router.use("/operations", operationApiRoutes);
router.use("/installments", installmentPaymentApiRoutes);
router.use("/payments", paymentApiRoutes);
router.use("/me", clientPortalApiRoutes);
router.use("/stats", statsApiRoutes);

export default router;