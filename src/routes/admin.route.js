import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js"

const router = Router();

router.get("/users", adminController.getUsers);
router.patch("/users/:id/freeze", adminController.freezeUser);

export default router;