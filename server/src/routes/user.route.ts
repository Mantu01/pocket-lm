import { Router } from "express";
import {registerUser,loginUser,getProfile,updateProfile,logoutUser,deleteUser} from "../controllers/user.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes (require authentication)
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.post("/logout", auth, logoutUser);
router.delete("/delete", auth, deleteUser);

export default router;

