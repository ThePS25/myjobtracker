import { Router } from "express";
import authRoutes from "./auth.routes.js";
import applicationsRoutes from "./applications.routes.js";
import remindersRoutes from "./reminders.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "OK" });
});

router.use("/auth", authRoutes);

router.use(requireAuth);
router.use("/", dashboardRoutes);
router.use("/applications", applicationsRoutes);
router.use("/reminders", remindersRoutes);

export default router;
