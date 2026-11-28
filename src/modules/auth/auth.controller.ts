import type { Request, Response } from "express";
import asyncTry from "../../utils/asyncTry";
import { formatSignupResData } from "../../utils/dataFormat";
import sendResponse from "../../utils/sendResponse";
import type { IUser } from "./auth.interface";
import { authService } from "./auth.service";

const createUser = asyncTry(async (req: Request, res: Response) => {
  const result = await authService.createUserToDB(req.body);
  const user = result?.rows[0] as IUser;

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully",
    data: formatSignupResData(user),
  });
});

const loginUser = asyncTry(async (req: Request, res: Response) => {
  const result = await authService.loginUserToDB(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
});

export const authController = {
  createUser,
  loginUser,
};
