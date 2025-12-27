import { Router } from "express";
import { scrapeUrl, chatMessage } from "../controllers/chat.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post('/scrape', auth, scrapeUrl);
router.post('/message', auth, chatMessage);

export default router;