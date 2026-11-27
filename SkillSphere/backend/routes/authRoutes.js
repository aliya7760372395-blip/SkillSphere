/*import { Router } from "express";
import { register, login, me,} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { resetPasswordWithoutOTP } from "../controllers/authController.js";
const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, me);
router.post("/reset-password-direct",resetPasswordWithoutOTP);
export default router;*/
import { Router } from "express";

import {
  register,
  login,
  me,
  resetPasswordWithoutOTP
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, me);

router.post("/reset-password-direct", resetPasswordWithoutOTP);

export default router;
