import express from "express";
import {
  register,
  login,
  logout,
  verifyEmail,
  getCurrentUser
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/verify/:token", verifyEmail);
router.get("/me", getCurrentUser);

export default router;
