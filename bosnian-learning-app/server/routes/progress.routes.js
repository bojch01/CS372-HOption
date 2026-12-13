import express from 'express';

import { authenticateToken } from '../middleware/auth.middleware.js';
import {
    getProgress,
    saveProgress, recordViewedWord, getViewedWordCount
} from '../controllers/progress.controller.js';

const router = express.Router();

router.get('/', authenticateToken, getProgress);
router.post('/', authenticateToken, saveProgress);
router.post('/viewed-word', authenticateToken, recordViewedWord);
router.get('/viewed-words', authenticateToken, getViewedWordCount);

export default router;
