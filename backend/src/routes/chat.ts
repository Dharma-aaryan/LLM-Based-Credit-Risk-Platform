import express from 'express';
import * as chatController from '../controllers/chatController';

const router = express.Router();

router.post('/message', chatController.sendChatMessage);
router.get('/health', chatController.checkChatHealth);

export default router;