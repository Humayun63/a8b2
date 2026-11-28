import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", authController.createUser);
router.get("/login", authController.loginUser);

export const authRoute = router;
