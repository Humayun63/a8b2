import { Router } from "express";
import emptyBody from "../../middleware/emptyBody.middleware";
import { authController } from "./auth.controller";

const router = Router();

router.post("/signup", emptyBody(), authController.createUser);
router.post("/login", emptyBody(), authController.loginUser);

export const authRoute = router;
