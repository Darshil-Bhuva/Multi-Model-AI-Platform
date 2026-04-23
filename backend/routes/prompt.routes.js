import express from 'express';
import * as promptController from '../controllers/prompt.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/execute', protect, promptController.executePrompt);
router.get('/conversations', protect, promptController.getConversations);
router.put('/conversations/:id', protect, promptController.renameConversation);
router.put('/conversations/:id/pin', protect, promptController.togglePin);
router.delete('/conversations/:id', protect, promptController.deleteConversation);
router.delete('/conversations', protect, promptController.deleteAllConversations);
router.get('/history/:conversationId', protect, promptController.getHistory);
router.post('/evaluate/:id', protect, promptController.evaluateResponse);

export default router;
