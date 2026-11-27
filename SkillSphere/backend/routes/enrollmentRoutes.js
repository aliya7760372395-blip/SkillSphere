
import express from "express";

import {
  enrollCourse,
  getMyEnrollments,
  updateProgress,
  completeLesson,
  completeMaterial,
  downloadCertificate
} from "../controllers/enrollmentController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, enrollCourse);

router.get("/my", protect, getMyEnrollments);

router.put("/:id/progress", protect, updateProgress);

router.post(
  "/:courseId/lessons/:lessonId/complete",
  protect,
  completeLesson
);

router.post(
  "/:courseId/materials/:materialType/complete",
  protect,
  completeMaterial
);

router.get(
  "/:courseId/certificate",
  protect,
  downloadCertificate
);

export default router;
