import { Router } from "express";
import { z } from "zod";
import validateInput from "../middleware/validateInput.js";
import * as authController from "../controllers/auth.controller.js";

const router = Router();

const registerSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6)
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
});

router.post("/register", validateInput(registerSchema), authController.register);
router.post("/login", validateInput(loginSchema), authController.login);

export default router;