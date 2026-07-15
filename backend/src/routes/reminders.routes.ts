import { Router } from "express";
import * as reminderController from "../controllers/reminder.controller.js";

const router = Router();

router.get("/", reminderController.list);

export default router;
