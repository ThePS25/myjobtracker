import { Router } from "express";
import * as applicationController from "../controllers/application.controller.js";
import * as interviewController from "../controllers/interview.controller.js";
import * as documentController from "../controllers/document.controller.js";
import * as reminderController from "../controllers/reminder.controller.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.get("/", applicationController.list);
router.post("/", applicationController.create);
router.get("/:id", applicationController.getOne);
router.patch("/:id", applicationController.update);
router.delete("/:id", applicationController.remove);

router.post("/:id/notes", applicationController.addNote);
router.patch("/:id/notes/:noteId", applicationController.updateNote);
router.delete("/:id/notes/:noteId", applicationController.deleteNote);

router.get("/:id/interviews", interviewController.list);
router.post("/:id/interviews", interviewController.create);
router.patch("/:id/interviews/:interviewId", interviewController.update);
router.delete("/:id/interviews/:interviewId", interviewController.remove);

router.get("/:id/documents", documentController.list);
router.post(
  "/:id/documents",
  upload.single("file"),
  documentController.upload
);
router.get("/:id/documents/:docId/download", documentController.download);
router.delete("/:id/documents/:docId", documentController.remove);

router.get("/:id/reminder", reminderController.getOne);
router.put("/:id/reminder", reminderController.upsert);

router.get("/:id/activities", reminderController.listActivities);

export default router;
