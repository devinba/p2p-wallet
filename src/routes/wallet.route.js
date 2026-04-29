import {Router} from "express";
import { z } from "zod";
import validateInput from "../middleware/validateInput.js";
import * as walletControler from "../controllers/wallet.controller.js";

const router = Router();

const transferSchema = z.object({
    receiverEmail: z.string().email(),
    amount: z.number().min(1),
    note: z.string().optional()
});

router.get("/balance", walletControler.getBalance);
router.get("/transactions", walletControler.getTransactions);
router.post("/transfer", validateInput(transferSchema), walletControler.transfer);

export default router;

